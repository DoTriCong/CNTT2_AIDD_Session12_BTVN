import {useEffect, useRef, useState} from 'react';
import {formatDateVN} from './date.js';

export default function RescheduleDialog({booking, onClose, onSaved}) {
  const dialog = useRef(null);
  const [startTime, setStartTime] = useState(booking.startTime);
  const [endTime, setEndTime] = useState(booking.endTime);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${booking.id}/reschedule`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({startTime, endTime}),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Không thể đổi giờ');
        return;
      }
      onSaved(result);
    } catch {
      setError('Không kết nối được với máy chủ. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialog} className="modal reschedule" aria-labelledby="reschedule-title"
      onCancel={event => saving ? event.preventDefault() : onClose()}>
      <form onSubmit={save}>
        <h2 id="reschedule-title" className="modal-title">Đổi giờ cuộc họp</h2>
        <p className="modal-body">
          <strong>{booking.title}</strong><br />
          {booking.roomName} · {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
          {booking.seriesId && <span className="series-note">Chỉ thay đổi buổi này trong chuỗi.</span>}
        </p>
        <div className="time-row">
          <label className="form-label">
            Từ
            <input type="time" className="form-control" required disabled={saving}
              value={startTime} onChange={event => setStartTime(event.target.value)} />
          </label>
          <label className="form-label">
            Đến
            <input type="time" className="form-control" required disabled={saving}
              value={endTime} onChange={event => setEndTime(event.target.value)} />
          </label>
        </div>
        {error && <p className="feedback error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn-secondary" disabled={saving} onClick={onClose}>Quay lại</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu giờ'}</button>
        </div>
      </form>
    </dialog>
  );
}
