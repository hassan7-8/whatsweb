// server.js

const express = require('express');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// This will store users by their device code
const users = {};

// Serve your index.html file
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

io.on('connection', (socket) => {
  console.log('A user connected');

  // When a user provides their device code, store it
  socket.on('register', (deviceCode) => {
    console.log(`User registered with code: ${deviceCode}`);
    users[deviceCode] = socket.id; // Map device code to the socket connection ID
    socket.deviceCode = deviceCode; // Store the code on the socket for later
  });

  // When a user sends a message
  socket.on('sendMessage', (message) => {
    console.log('Message received:', message);
    const recipientSocketId = users[message.recipient];

    if (recipientSocketId) {
      // If the recipient is online, send the message to them
      io.to(recipientSocketId).emit('receiveMessage', message);
      console.log(`Message forwarded to ${message.recipient}`);
    } else {
      // Handle offline user (optional, for a real app you'd store this in a database)
      console.log(`User ${message.recipient} is offline.`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User ${socket.deviceCode} disconnected`);
    // Remove the user from our list when they disconnect
    if (socket.deviceCode) {
        delete users[socket.deviceCode];
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server is listening on http://localhost:${PORT}`);
});