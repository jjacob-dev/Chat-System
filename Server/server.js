const express = require("express");
const http = require("http");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const { ExpressPeerServer } = require("peer");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });

const peerServer = ExpressPeerServer(server, { path: "/" });
app.use("/peerjs", peerServer);

// --- In-memory stores ---
const users = new Map();
const groups = new Map();
const channels = new Map();

// --- Seed super user ---
const superId = uuidv4();
users.set(superId, {
  id: superId,
  username: "super",
  email: "super@example.com",
  roles: ["super"],
  groups: [],
});

// --- Seed example groups & channels ---
const group1Id = uuidv4();
const group2Id = uuidv4();

groups.set(group1Id, {
  id: group1Id,
  name: "Group 1",
  adminId: superId,
  members: [superId],
  channels: [],
});
groups.set(group2Id, {
  id: group2Id,
  name: "Group 2",
  adminId: superId,
  members: [superId],
  channels: [],
});

const channel1Id = uuidv4();
const channel2Id = uuidv4();
const channel3Id = uuidv4();
const channel4Id = uuidv4();

channels.set(channel1Id, {
  id: channel1Id,
  name: "Channel 1-1",
  groupId: group1Id,
  messages: [],
});
channels.set(channel2Id, {
  id: channel2Id,
  name: "Channel 1-2",
  groupId: group1Id,
  messages: [],
});
channels.set(channel3Id, {
  id: channel3Id,
  name: "Channel 2-1",
  groupId: group2Id,
  messages: [],
});
channels.set(channel4Id, {
  id: channel4Id,
  name: "Channel 2-2",
  groupId: group2Id,
  messages: [],
});

groups.get(group1Id).channels.push(channel1Id, channel2Id);
groups.get(group2Id).channels.push(channel3Id, channel4Id);

// --- Auth endpoint ---
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: "Provide username & password" });

  if (username === "super" && password === "123") {
    return res.json({
      id: superId,
      username: "super",
      email: "super@example.com",
      roles: ["super"],
      groups: Array.from(groups.values()).map((g) => g.id),
    });
  }

  return res.status(401).json({ error: "Invalid username or password" });
});

// --- Groups & Channels endpoints ---
app.get("/api/groups", (req, res) => {
  const userGroups = Array.from(groups.values()).filter((g) =>
    g.members.includes(superId)
  );
  res.json(userGroups);
});

app.get("/api/groups/:groupId/channels", (req, res) => {
  const { groupId } = req.params;
  if (!groups.has(groupId))
    return res.status(404).json({ error: "Group not found" });

  const groupChannels = groups
    .get(groupId)
    .channels.map((id) => channels.get(id));
  res.json(groupChannels);
});

// --- Socket.IO ---
io.on("connection", (socket) => {
  console.log("socket connected", socket.id);

  socket.on("auth:hello", () => {
    socket.emit("auth:ack", { ok: true });
  });

  socket.on("chat:join", ({ channelId }) => {
    socket.join(channelId);
  });

  socket.on("chat:message", ({ channelId, message, username }) => {
    io.to(channelId).emit("chat:message", { username, message });
  });

  socket.on("disconnect", () => {
    console.log("socket disconnected", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server listening on :${PORT}`));
