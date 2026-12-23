import http from 'node:http';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT) || 8080;
const TICK_HZ = 20;
const MAX_ROOM_PLAYERS = 10;
const BASE_SPEED = 264;
const DASH_MULT = 1.9;
const START_R = 1320;
const MIN_R = 320;

const rooms = new Map();

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}

function getOrCreateRoom(code) {
  let r = rooms.get(code);
  if (!r) {
    r = {
      code,
      players: new Map(),
      arenaR: START_R,
      matchTime: 0,
      started: false,
      cores: [
        { x: 240, y: -120, type: 'solar' },
        { x: -240, y: -140, type: 'volt' },
        { x: 0, y: 260, type: 'cryo' },
        { x: -180, y: 180, type: 'void' }
      ]
    };
    rooms.set(code, r);
  }
  return r;
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, game: 'living-rifts', rooms: rooms.size }));
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  const id = crypto.randomUUID().slice(0, 8);
  let currentRoom = null;

  ws.on('message', (buf) => {
    let msg;
    try { msg = JSON.parse(String(buf)); } catch { return; }
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'join') {
      const code = String(msg.room || genCode()).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || genCode();
      const room = getOrCreateRoom(code);
      if (room.players.size >= MAX_ROOM_PLAYERS) {
        ws.send(JSON.stringify({ t: 'err', msg: 'Room full' }));
        return;
      }
      currentRoom = room;
      const angle = (room.players.size * 2.1) % (Math.PI * 2);
      room.players.set(id, {
        id, ws,
        name: String(msg.name || 'Pilot').slice(0, 14),
        skinId: String(msg.skinId || 'interceptor'),
        x: Math.cos(angle) * 260,
        y: Math.sin(angle) * 260,
        a: angle + Math.PI,
        d: false, f: false,
        energy: 100, shields: 3, score: 0, kills: 0, alive: true,
        trail: []
      });
      ws.send(JSON.stringify({ t: 'joined', id, code: room.code }));
    } else if (msg.type === 'input' && currentRoom) {
      const p = currentRoom.players.get(id);
      if (!p) return;
      if (typeof msg.a === 'number' && Number.isFinite(msg.a)) p.a = msg.a;
      p.d = !!msg.d;
      p.f = !!msg.f;
    } else if (msg.type === 'start' && currentRoom) {
      currentRoom.started = true;
      currentRoom.matchTime = 0;
      currentRoom.arenaR = START_R;
    }
  });

  ws.on('close', () => {
    if (!currentRoom) return;
    currentRoom.players.delete(id);
    if (currentRoom.players.size === 0) rooms.delete(currentRoom.code);
  });
});

setInterval(() => {
  const dt = 1 / TICK_HZ;
  for (const room of rooms.values()) {
    if (room.players.size === 0) continue;
    if (room.started) {
      room.matchTime += dt;
      if (room.matchTime > 42) room.arenaR = Math.max(MIN_R, room.arenaR - 14 * dt);
    }
    const list = [];
    for (const p of room.players.values()) {
      if (!p.alive) continue;
      const spd = BASE_SPEED * (p.d && p.energy > 2 ? DASH_MULT : 1);
      p.x += Math.cos(p.a) * spd * dt;
      p.y += Math.sin(p.a) * spd * dt;
      const dist = Math.hypot(p.x, p.y);
      if (dist > room.arenaR - 14) {
        p.x = (p.x / dist) * (room.arenaR - 14);
        p.y = (p.y / dist) * (room.arenaR - 14);
      }
      if (p.d && p.energy > 2) p.energy = Math.max(0, p.energy - 36 * dt);
      else p.energy = Math.min(100, p.energy + 20 * dt);
      p.trail.push([Math.round(p.x), Math.round(p.y)]);
      if (p.trail.length > 36) p.trail.shift();
      list.push({ id: p.id, n: p.name, sk: p.skinId, x: Math.round(p.x), y: Math.round(p.y), a: Math.round(p.a * 100) / 100, d: p.d ? 1 : 0, e: Math.round(p.energy), sh: p.shields, s: p.score, tr: p.trail });
    }
    const payload = JSON.stringify({ t: 'snap', code: room.code, ar: Math.round(room.arenaR), mt: Math.round(room.matchTime * 10) / 10, rs: list, cs: room.cores });
    for (const p of room.players.values()) {
      if (p.ws.readyState === 1) p.ws.send(payload);
    }
  }
}, 1000 / TICK_HZ);

server.listen(PORT, () => {
  console.log(`Living Rifts authoritative WS server listening on :${PORT}`);
});
