import assert from 'node:assert/strict';
import {test} from 'node:test';
import {startTestServer} from './support/app-server.js';

const newHours = {startTime: '10:00', endTime: '11:00'};

async function setup(t, overrides = {}) {
  const app = await startTestServer();
  t.after(app.stop);
  assert.equal((await app.book({title: 'Giao ban', ...overrides})).status, 201);
  const booking = (await app.listBookings()).find(item => item.title === 'Giao ban');
  const change = (hours = newHours) =>
    app.api(`/api/bookings/${booking.id}/reschedule`, 'PATCH', hours);
  return {...app, booking, change};
}

test('đổi đúng một buổi, giữ mã chuỗi, mở lại giờ cũ và chặn đặt vào giờ mới', async t => {
  const app = await setup(t, {repeatWeekly: true, weeks: 2});
  const before = await app.listBookings();
  const result = await app.change();
  assert.equal(result.status, 200);
  assert.deepEqual(await app.listBookings(), before.map(item =>
    item.id === app.booking.id ? {...item, ...newHours} : item));
  const rooms = await app.api('/api/rooms?date=2099-03-02');
  assert.deepEqual(rooms.body.find(room => room.id === 1).bookedSlots, [newHours]);
  assert.equal((await app.book()).status, 201);
  assert.equal((await app.book(newHours)).status, 409);
});

test('từ chối giờ thiếu, sai định dạng hoặc kết thúc không sau bắt đầu', async t => {
  const app = await setup(t);
  const before = await app.listBookings();
  for (const hours of [
    {}, {startTime: '09:00'}, {...newHours, startTime: '9:00'},
    {...newHours, endTime: '24:00'}, {...newHours, endTime: '11:60'},
    {...newHours, startTime: ['09:00']}, {...newHours, endTime: '10:00'},
    {...newHours, endTime: '09:00'},
  ]) {
    assert.equal((await app.change(hours)).status, 400);
    assert.deepEqual(await app.listBookings(), before);
  }
});

test('từ chối đổi giờ khi lịch đã bị hủy ở tab khác', async t => {
  const app = await setup(t);
  assert.equal((await app.api(`/api/bookings/${app.booking.id}/cancel`, 'PATCH')).status, 200);
  const before = await app.listBookings();
  const result = await app.change();
  assert.equal(result.status, 409);
  assert.match(result.body.error, /đã hủy/);
  assert.deepEqual(await app.listBookings(), before);
});

test('từ chối đổi giờ lịch đã bắt đầu hoặc đã qua', async t => {
  const app = await setup(t, {date: '2020-03-02'});
  const before = await app.listBookings();
  const result = await app.change();
  assert.equal(result.status, 409);
  assert.match(result.body.error, /đã bắt đầu/);
  assert.deepEqual(await app.listBookings(), before);
});

test('không sửa lịch của người khác từ Lịch của tôi', async t => {
  const app = await setup(t, {owner: 'Hà'});
  const before = await app.listBookings();
  assert.equal((await app.change()).status, 403);
  assert.deepEqual(await app.listBookings(), before);
});
