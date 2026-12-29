// Offline smoke check for the built Worker. Real D1 is checked separately on the public URL.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/server/index.js';

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync('drizzle/0000_booking.sql', 'utf8'));
const DB = {
  prepare(sql) {
    const stmt = sqlite.prepare(sql);
    let values = [];
    return {
      bind(...args) { values = args; return this; },
      first: () => stmt.get(...values),
      all: () => ({results: stmt.all(...values)}),
      run: () => ({meta: stmt.run(...values)}),
    };
  },
  batch: statements => statements.map(stmt => stmt.run()),
};

async function call(path, method = 'GET', payload) {
  const request = new Request('https://example.test' + path, {method, body: JSON.stringify(payload)});
  return worker.fetch(request, {DB});
}

try {
  const html = await (await call('/')).text();
  assert.match(html, /<title>Đặt phòng họp<\/title>/);
  for (const [, asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assert.equal((await call(asset)).status, 200);
  }
  const meeting = {
    title: 'Giao ban', roomId: '1', owner: 'Nam', date: '2099-03-02',
    startTime: '09:00', endTime: '10:00', repeatWeekly: true, weeks: 2,
  };
  const created = await call('/api/bookings', 'POST', meeting);
  assert.equal(created.status, 201);
  assert.equal((await created.json()).createdCount, 2);
  const rows = await (await call('/api/bookings?owner=Nam')).json();
  const id = rows.find(row => row.title === meeting.title).id;
  const move = hours => call(`/api/bookings/${id}/reschedule`, 'PATCH', hours);
  const hours = {startTime: '10:00', endTime: '11:00'};
  assert.equal((await move(hours)).status, 200);
  assert.equal((await call('/api/bookings', 'POST', {...meeting, repeatWeekly: false})).status, 201);
  assert.equal((await move(meeting)).status, 409);
  assert.equal((await call(`/api/bookings/${id}/cancel`, 'PATCH', {scope: 'following'})).status, 200);
  assert.equal((await move(hours)).status, 409);
  const rooms = await (await call('/api/rooms?date=2099-03-02')).json();
  assert.deepEqual(rooms[0].bookedSlots, [{startTime: '09:00', endTime: '10:00'}]);
  console.log('PASS · Worker build, assets, schema, weekly booking, reschedule, conflict, cancellation (in-memory SQLite).');
} finally {
  sqlite.close();
}
