// server.js

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ✅ Serve static files (like index.html, CSS, JS)
app.use(express.static(__dirname));

// Store users by their device code
const users = {};

// Serve your main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle Socket.io connections
io.on('connection', (socket) => {
  console.log('✅ A user connected');

  // Register user with their device code
  socket.on('register', (deviceCode) => {
    console.log(`📱 User registered with code: ${deviceCode}`);
    users[deviceCode] = socket.id;
    socket.deviceCode = deviceCode;
  });

  // Handle sending messages
  socket.on('sendMessage', (message) => {
    console.log('💬 Message received:', message);
    const recipientSocketId = users[message.recipient];

    if (recipientSocketId) {
      io.to(recipientSocketId).emit('receiveMessage', message);
      console.log(`📤 Message sent to ${message.recipient}`);
    } else {
      console.log(`⚠️ User ${message.recipient} is offline`);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`❌ User ${socket.deviceCode || 'unknown'} disconnected`);
    if (socket.deviceCode) {
      delete users[socket.deviceCode];
    }
  });
});

// ✅ Use Railway’s provided PORT or 3000 locally
const PORT = process.env.PORT || 3000;

// ✅ Bind to 0.0.0.0 (required for Railway)
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
