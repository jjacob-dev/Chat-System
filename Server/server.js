// server/server.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const { ExpressPeerServer } = require("peer");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

// Simple health check
app.get("/health", (req, res) => res.json({ ok: true }));

// Create HTTP + Socket.IO server
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });

// PeerJS signalling server mounted at /peerjs
const peerServer = ExpressPeerServer(server, { path: "/" });
app.use("/peerjs", peerServer);

// --- In-memory stores (Phase 1) ---
const users = new Map();
const groups = new Map();
const channels = new Map();
// Seed 'super' user (assignment requirement)
const superId = uuidv4();
users.set(superId, {
  id: superId,
  username: "super",
  email: "super@example.com",
  roles: ["super"],
  groups: [],
});

// A tiny example endpoint (we'll expand later)
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: "Provide username & password" });
  const existing = Array.from(users.values()).find(
    (u) => u.username === username
  );
  if (existing) {
    if (existing.username === "super" && password !== "123")
      return res.status(401).json({ error: "Wrong password" });
    return res.json(existing);
  }
  const id = uuidv4();
  const user = {
    id,
    username,
    email: `${username}@example.com`,
    roles: ["user"],
    groups: [],
  };
  users.set(id, user);
  res.json(user);
});

// Minimal socket handlers (will expand later)
io.on("connection", (socket) => {
  console.log("socket connected", socket.id);
  socket.on("auth:hello", (p) => {
    socket.emit("auth:ack", { ok: true });
  });
  socket.on("disconnect", () => {
    console.log("socket disconnected", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server listening on :${PORT}`));
