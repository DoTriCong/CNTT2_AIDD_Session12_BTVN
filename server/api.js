import {generateWeeklyDates, vietnamDateTime} from '../src/date.js';
import {isTime, reschedule} from './reschedule.js';

const invalid = [400, {error: 'Thông tin chưa hợp lệ'}];
const conflict = [409, {error: 'Phòng đã có người đặt trong giờ này'}];
const notFound = [404, {error: 'Không tìm thấy lịch đặt'}];

async function rooms(db, date) {
  const rows = await db.all('SELECT * FROM rooms ORDER BY id');
  if (!date) return [200, rows];
  const slots = await db.all(
    `SELECT room_id AS roomId, start_time AS startTime, end_time AS endTime
     FROM bookings WHERE date = ? AND status = 'booked' ORDER BY start_time`, date,
  );
  return [200, rows.map(room => ({
    ...room,
    bookedSlots: slots.filter(slot => slot.roomId === room.id)
      .map(({startTime, endTime}) => ({startTime, endTime})),
  }))];
}

async function bookings(db, owner) {
  const rows = await db.all(
    `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
            b.start_time AS startTime, b.end_time AS endTime, b.status, b.series_id AS seriesId
     FROM bookings b JOIN rooms r ON r.id = b.room_id
     ${owner ? 'WHERE b.owner = ?' : ''}
     ORDER BY b.date, b.start_time, b.id`, ...(owner ? [owner] : []),
  );
  return [200, rows];
}

async function createBooking(db, input) {
  const {roomId, owner, title, date, startTime, endTime, repeatWeekly, weeks, skipConflicts} = input;
  if (!Number.isSafeInteger(Number(roomId)) || !Number(roomId) ||
      typeof owner !== 'string' || !owner.trim() || typeof title !== 'string' || !title.trim() ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !isTime(startTime) || !isTime(endTime) || endTime <= startTime) return invalid;

  if (repeatWeekly && (!Number.isInteger(weeks) || weeks < 2 || weeks > 12)) {
    return [400, {error: 'Số tuần lặp phải là số nguyên từ 2 đến 12'}];
  }
  if (!await db.get('SELECT id FROM rooms WHERE id = ?', Number(roomId))) return invalid;

  const dates = repeatWeekly ? generateWeeklyDates(date, weeks) : [date];
  const overlap = `room_id = ? AND status = 'booked' AND start_time < ? AND end_time > ?`;
  const roomHours = [Number(roomId), endTime, startTime];
  const clashes = await db.all(
    `SELECT DISTINCT date FROM bookings WHERE ${overlap} AND date IN (${dates.map(() => '?').join(',')})`,
    ...roomHours, ...dates,
  );
  const taken = new Set(clashes.map(row => row.date));
  const availableDates = dates.filter(day => !taken.has(day));
  if (!availableDates.length) {
    return repeatWeekly ? [409, {error: 'Tất cả các tuần được chọn đều đã có lịch đặt'}] : conflict;
  }
  if (taken.size && !skipConflicts) {
    return [409, {
      error: 'Một số tuần đã có lịch đặt', partialConflict: true,
      conflictDates: dates.filter(day => taken.has(day)), availableDates,
    }];
  }

  // One conditional INSERT keeps a weekly series atomic on both SQLite and D1.
  const seriesId = repeatWeekly ? crypto.randomUUID() : null;
  const changes = await db.run(
    `WITH requested(day) AS (VALUES ${availableDates.map(() => '(?)').join(',')})
     INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status, series_id)
     SELECT ?, ?, ?, day, ?, ?, 'booked', ? FROM requested
     WHERE NOT EXISTS (
       SELECT 1 FROM bookings WHERE ${overlap} AND date IN (SELECT day FROM requested)
     )`,
    ...availableDates, Number(roomId), owner, title, startTime, endTime, seriesId, ...roomHours,
  );
  if (!changes) return conflict;
  return [201, repeatWeekly ? {ok: true, createdCount: changes, seriesId, dates: availableDates} : {ok: true}];
}

async function cancel(db, id, scope) {
  const existing = await db.get('SELECT series_id, date, status FROM bookings WHERE id = ?', id);
  if (!existing) return notFound;
  const current = vietnamDateTime();
  const following = scope === 'following' && existing.series_id;
  const target = following ? 'series_id = ? AND date >= ?' : 'id = ?';
  const args = following ? [existing.series_id, existing.date] : [id];
  const rows = await db.all(
    `UPDATE bookings SET status = 'cancelled' WHERE ${target} AND status = 'booked'
       AND (date > ? OR (date = ? AND start_time > ?)) RETURNING id`,
    ...args, current.date, current.date, current.time,
  );
  if (!rows.length && existing.status === 'booked') {
    return [409, {error: 'Không thể hủy lịch đã bắt đầu hoặc đã qua'}];
  }
  return [200, {ok: true, id, status: 'cancelled', cancelledIds: rows.map(row => row.id)}];
}

export async function handleApi(db, method, url, raw) {
  const {pathname, searchParams} = url;
  if (method === 'GET') {
    if (pathname === '/api/health') return [200, {ok: true}];
    if (pathname === '/api/rooms') return rooms(db, searchParams.get('date'));
    if (pathname === '/api/bookings') return bookings(db, searchParams.get('owner'));
  }
  let input;
  try {
    input = raw?.trim() ? JSON.parse(raw) : {};
  } catch {
    return invalid;
  }
  if (!input || typeof input !== 'object') return invalid;
  if (method === 'POST' && pathname === '/api/bookings') return createBooking(db, input);
  const match = pathname.match(/^\/api\/bookings\/(\d+)\/(reschedule|cancel)$/);
  if (match) {
    const id = Number(match[1]);
    if (method === 'PATCH' && match[2] === 'reschedule') return reschedule(db, id, input, vietnamDateTime());
    if (['POST', 'PATCH'].includes(method) && match[2] === 'cancel') return cancel(db, id, input.scope);
  }
  return [404, {error: 'Không tìm thấy'}];
}
