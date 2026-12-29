import {handleApi} from './api.js';

const assets = __CLIENT_ASSETS__;

function d1Store(db) {
  const statement = (sql, args) => args.length ? db.prepare(sql).bind(...args) : db.prepare(sql);
  return {
    get: (sql, ...args) => statement(sql, args).first(),
    all: async (sql, ...args) => (await statement(sql, args).all()).results,
    run: async (sql, ...args) => (await statement(sql, args).run()).meta.changes,
  };
}

async function seedEmptyDatabase(db) {
  if (await db.prepare('SELECT id FROM rooms LIMIT 1').first()) return;
  await db.batch([
    db.prepare(`INSERT OR IGNORE INTO rooms (id, name, capacity)
      VALUES (1, 'Phòng Sen', 6), (2, 'Phòng Trúc', 10), (3, 'Phòng Mai', 20)`),
    db.prepare(`INSERT OR IGNORE INTO bookings (id, room_id, owner, title, date, start_time, end_time)
      VALUES (1, 1, 'Nam', 'Họp nhóm tuần', '2026-12-14', '09:00', '10:00'),
             (2, 3, 'Nam', 'Demo cho khách', '2026-12-15', '14:00', '15:30'),
             (3, 2, 'Hà', 'Phỏng vấn', '2026-12-14', '13:30', '14:30')`),
  ]);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      const path = url.pathname === '/' ? '/index.html' : url.pathname;
      if (!Object.hasOwn(assets, path)) return new Response('Not found', {status: 404});
      const mime = path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html';
      return new Response(request.method === 'HEAD' ? null : assets[path], {
        headers: {'content-type': mime + '; charset=utf-8'},
      });
    }
    try {
      const raw = await request.text();
      if (raw.length > 16384) return Response.json({error: 'Dữ liệu quá dài'}, {status: 413});
      await seedEmptyDatabase(env.DB);
      const [status, data] = await handleApi(d1Store(env.DB), request.method, url, raw);
      return Response.json(data, {status, headers: {'cache-control': 'no-store'}});
    } catch {
      return Response.json({error: 'Không thể xử lý yêu cầu'}, {status: 500});
    }
  },
};
