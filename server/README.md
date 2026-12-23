# Living Rifts — Dedicated WebSocket Server (App Store Scale)

The live site already ships with **zero-setup peer-to-peer Friend Rooms** (`Friends` button → 4-letter room code / invite link), so you and friends can play right away with zero hosting.

Use this `server/` folder when you're ready for **App Store scale** (100% cellular NAT reliability, server-verified leaderboards/anti-cheat, persistent accounts, and 20–30 Hz authoritative matches):

## Quick Run Locally
```bash
cd server
npm install
npm start
# Health check: http://localhost:8080/
```

## 1-Click Cloud Deploy (Render / Railway / Fly.io)
- Connect this GitHub repo to [Render](https://render.com) — it detects `server/render.yaml` automatically and deploys a free `wss://` endpoint.
