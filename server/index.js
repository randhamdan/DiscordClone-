const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const authRoutes = require("./routes/authRoutes");
const Message = require("./models/Message");
dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5175"],
    methods: ["GET", "POST"],
  },
});

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5175"]
}));app.use(express.json());

app.use("/api/auth", authRoutes);

io.on("connection", (socket) => {
  console.log("User connected");

  socket.on("send_message", async (data) => {
  try {
    const savedMessage = await Message.create(data);

    io.emit("receive_message", savedMessage);
  } catch (error) {
    console.log("Message save error:", error);
  }
});

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log("MongoDB connected");
server.listen(process.env.PORT, () => {
          console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection error:", error);
  });