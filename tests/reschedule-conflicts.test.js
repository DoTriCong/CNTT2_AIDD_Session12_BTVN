import assert from 'node:assert/strict';
import {test} from 'node:test';
import {startTestServer} from './support/app-server.js';

async function pair(t) {
  const app = await startTestServer();
  t.after(app.stop);
  assert.equal((await app.book({title: 'Giao ban'})).status, 201);
  assert.equal((await app.book({
    title: 'Phỏng vấn nội bộ', startTime: '11:00', endTime: '12:00',
  })).status, 201);
  const rows = await app.listBookings();
  const first = rows.find(row => row.title === 'Giao ban').id;
  const second = rows.find(row => row.title === 'Phỏng vấn nội bộ').id;
  const change = (id, startTime, endTime) =>
    app.api(`/api/bookings/${id}/reschedule`, 'PATCH', {startTime, endTime});
  return {...app, first, second, change};
}

test('chặn mọi kiểu chồng giờ, cho phép sát giờ và giao với chính lịch đang đổi', async t => {
  const app = await pair(t);
  const before = await app.listBookings();
  for (const [start, end] of [
    ['10:30', '11:30'], ['11:30', '12:30'], ['10:00', '13:00'],
    ['11:15', '11:45'], ['11:00', '12:00'],
  ]) {
    const result = await app.change(app.first, start, end);
    assert.equal(result.status, 409);
    assert.match(result.body.error, /đã có người đặt/);
    assert.deepEqual(await app.listBookings(), before);
  }
  assert.equal((await app.change(app.first, '09:30', '11:00')).status, 200);
  assert.equal((await app.change(app.first, '12:00', '13:00')).status, 200);
});

test('chỉ chặn lịch đang đặt cùng ngày và phòng, cho đổi sau khi lịch chặn bị hủy', async t => {
  const app = await pair(t);
  const slot = {startTime: '11:00', endTime: '12:00'};
  assert.equal((await app.book({...slot, roomId: 2})).status, 201);
  assert.equal((await app.book({...slot, date: '2099-03-03'})).status, 201);
  const move = () => app.change(app.first, slot.startTime, slot.endTime);
  assert.equal((await move()).status, 409);
  assert.equal((await app.api(`/api/bookings/${app.second}/cancel`, 'PATCH')).status, 200);
  assert.equal((await move()).status, 200);
  const rows = await app.listBookings();
  assert.equal(rows.find(row => row.id === app.first).startTime, '11:00');
  assert.equal(rows.find(row => row.id === app.second).status, 'cancelled');
});

test('hai yêu cầu đổi vào cùng giờ trống chỉ một yêu cầu được nhận', async t => {
  const app = await pair(t);
  const results = await Promise.all([app.first, app.second].map(id => app.change(id, '15:00', '16:00')));
  assert.deepEqual(results.map(result => result.status).sort(), [200, 409]);
  const rows = await app.listBookings();
  assert.equal(rows.filter(row => row.date === '2099-03-02' && row.startTime === '15:00').length, 1);
});
