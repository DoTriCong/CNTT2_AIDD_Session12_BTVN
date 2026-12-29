export const isTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export async function reschedule(db, id, hours, current) {
  const {startTime, endTime} = hours ?? {};
  if (!isTime(startTime) || !isTime(endTime)) {
    return [400, {error: 'Vui lòng nhập giờ theo định dạng HH:MM'}];
  }
  if (endTime <= startTime) {
    return [400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'}];
  }

  const booking = await db.get(
    'SELECT owner, status, date, start_time AS startTime, end_time AS endTime FROM bookings WHERE id = ?', id,
  );
  if (!booking) return [404, {error: 'Không tìm thấy lịch đặt'}];
  if (booking.owner !== 'Nam') return [403, {error: 'Bạn chỉ được đổi giờ lịch của mình'}];
  if (booking.status !== 'booked') return [409, {error: 'Không thể đổi giờ lịch đã hủy'}];
  if (booking.date < current.date || (booking.date === current.date && booking.startTime <= current.time)) {
    return [409, {error: 'Không thể đổi giờ lịch đã bắt đầu hoặc đã qua'}];
  }
  if (booking.date === current.date && startTime <= current.time) {
    return [409, {error: 'Giờ bắt đầu mới phải sau giờ hiện tại'}];
  }

  // Check availability in the write itself so competing requests cannot both reserve the slot.
  const changes = await db.run(
    `UPDATE bookings SET start_time = ?, end_time = ?
     WHERE id = ? AND status = 'booked' AND start_time = ? AND end_time = ?
       AND NOT EXISTS (
         SELECT 1 FROM bookings AS other
         WHERE other.id <> bookings.id AND other.room_id = bookings.room_id
           AND other.date = bookings.date AND other.status = 'booked'
           AND other.start_time < ? AND other.end_time > ?
       )`,
    startTime, endTime, id, booking.startTime, booking.endTime, endTime, startTime,
  );
  if (!changes) {
    const saved = await db.get('SELECT status, start_time, end_time FROM bookings WHERE id = ?', id);
    if (saved?.status !== 'booked' || saved.start_time !== booking.startTime || saved.end_time !== booking.endTime) {
      return [409, {error: 'Lịch đã thay đổi, vui lòng tải lại'}];
    }
    return [409, {error: 'Phòng đã có người đặt trong giờ này'}];
  }
  return [200, {id, startTime, endTime}];
}
