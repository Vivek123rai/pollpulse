require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const pollRoutesFactory = require("./routes/pollRoutes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());

// Connect DB
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/polls", pollRoutesFactory(io));

app.get("/", (req, res) => {
  res.json({ message: "PollPulse API is running" });
});

// Socket.io — join a room per poll so votes broadcast only to viewers of that poll
io.on("connection", (socket) => {
  socket.on("joinPoll", (pollId) => {
    socket.join(pollId);
  });

  socket.on("leavePoll", (pollId) => {
    socket.leave(pollId);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`PollPulse server running on port ${PORT}`);
});
