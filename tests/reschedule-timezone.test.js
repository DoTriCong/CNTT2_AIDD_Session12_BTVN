import assert from 'node:assert/strict';
import {test} from 'node:test';
import {startTestServer} from './support/app-server.js';

async function withUtcClock(t, startTime) {
  // Freeze only the child server's Date. 03:00 UTC = 10:00 in Ho Chi Minh City.
  const preload = `import {mock} from 'node:test';
    mock.timers.enable({apis: ['Date'], now: Date.parse('2030-05-02T03:00:00Z')});`;
  const app = await startTestServer({
    TZ: 'UTC',
    NODE_OPTIONS: '--import=data:text/javascript;base64,' + Buffer.from(preload).toString('base64'),
  });
  t.after(app.stop);
  const date = '2030-05-02';
  assert.equal((await app.book({date, startTime, endTime: '12:00'})).status, 201);
  const before = await app.listBookings();
  const booking = before.find(row => row.date === date);
  const move = time => app.api(`/api/bookings/${booking.id}/reschedule`, 'PATCH', {
    startTime: time, endTime: '13:00',
  });
  return {...app, before, move};
}

test('máy chủ UTC từ chối đúng phút bắt đầu cũ theo giờ Việt Nam', async t => {
  const app = await withUtcClock(t, '10:00');
  const result = await app.move('11:00');
  assert.equal(result.status, 409);
  assert.match(result.body.error, /đã bắt đầu/);
  assert.deepEqual(await app.listBookings(), app.before);
});

test('giờ mới phải sau phút hiện tại ở Việt Nam, chấp nhận muộn hơn một phút', async t => {
  const app = await withUtcClock(t, '11:00');
  for (const time of ['10:00', '09:59']) {
    const result = await app.move(time);
    assert.equal(result.status, 409);
    assert.match(result.body.error, /sau giờ hiện tại/);
    assert.deepEqual(await app.listBookings(), app.before);
  }
  assert.equal((await app.move('10:01')).status, 200);
});
