import assert from 'node:assert/strict';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {startTestServer} from './support/app-server.js';

function temporaryDatabase(t) {
  const dir = mkdtempSync(join(tmpdir(), 'attendees-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  return join(dir, 'bookings.db');
}

function assertAttendeesColumn(db) {
  const columns = db.prepare('PRAGMA table_info(bookings)').all();
  const matches = columns.filter((column) => column.name === 'attendees');
  assert.equal(matches.length, 1, 'bookings phải có đúng một cột attendees');
  assert.equal(matches[0].type, 'INTEGER');
  assert.equal(matches[0].notnull, 0);
}

test('DB mới có cột attendees và giữ số người đã ghi khi khởi động lại', async (t) => {
  const path = temporaryDatabase(t);
  const app = await startTestServer({DB_PATH: path});
  await app.stop();

  const db = new DatabaseSync(path);
  try {
    assertAttendeesColumn(db);
    db.prepare('UPDATE bookings SET attendees = 5 WHERE id = 1').run();
  } finally {
    db.close();
  }

  const restarted = await startTestServer({DB_PATH: path});
  await restarted.stop();
  const reopened = new DatabaseSync(path);
  try {
    assertAttendeesColumn(reopened);
    assert.equal(reopened.prepare('SELECT attendees FROM bookings WHERE id = 1').get().attendees, 5);
  } finally {
    reopened.close();
  }
});

test('DB cũ giữ lịch và mã chuỗi, số người là NULL, vẫn xem và hủy được', async (t) => {
  const path = temporaryDatabase(t);
  const db = new DatabaseSync(path);
  try {
    db.exec(`
      CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL);
      CREATE TABLE bookings (
        id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms(id), owner TEXT NOT NULL,
        title TEXT NOT NULL, date TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'booked', series_id TEXT
      );
      INSERT INTO rooms VALUES (8, 'Phòng cũ', 10);
      INSERT INTO bookings VALUES (42, 8, 'Nam', 'Lịch cũ', '2099-02-10', '08:00', '09:00', 'booked', 'series-1');
      INSERT INTO bookings VALUES (43, 8, 'Nam', 'Lịch cũ', '2099-02-17', '08:00', '09:00', 'cancelled', 'series-1');
    `);
    const readRows = () => db.prepare('SELECT * FROM bookings ORDER BY id').all().map((row) => ({...row}));
    const expected = readRows().map((row) => ({...row, attendees: null}));
    const app = await startTestServer({DB_PATH: path});
    try {
      assertAttendeesColumn(db);
      assert.deepEqual(readRows(), expected);
      const mine = await app.api('/api/bookings?owner=Nam');
      assert.equal(mine.status, 200);
      assert.deepEqual(mine.body.map((row) => row.id), [42, 43]);
      assert.equal(mine.body[0].title, 'Lịch cũ');
      const cancel = await app.api('/api/bookings/42/cancel', 'PATCH', {scope: 'single'});
      assert.equal(cancel.status, 200);
      expected[0].status = 'cancelled';
      assert.deepEqual(readRows(), expected);
    } finally {
      await app.stop();
    }
  } finally {
    db.close();
  }
});
