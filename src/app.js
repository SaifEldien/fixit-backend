require('dotenv').config();
const express = require('express');
const http = require('http'); 
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);

connectDB();

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: { origin: "*" }
});

io.on('connection', (socket) => {
  console.log('⚡ User Connected:', socket.id);

  socket.onAny((event, ...args) => {
    console.log(`📡 DEBUG RADAR -> Event: ${event} | Data:`, args);
  });

  socket.on('go-online', async (data) => {
    const userId = (data && typeof data === 'object') ? data.userId : data;
    console.log(`📩 Processing go-online for: ${userId}`);

    try {
      if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        return console.log("❌ Invalid UserID:", userId);
      }

      const user = await User.findByIdAndUpdate(userId, { isOnline: true }, { new: true });
      if (user) {
        socket.userId = userId;
        console.log(`✅ ${user.fullName} is now Online 🟢`);
      }
    } catch (err) {
      console.error('❌ DB Error:', err.message);
    }
  });

  socket.on('disconnect', async () => {
    console.log('🔌 Client Disconnected:', socket.id);
    if (socket.userId) {
      await User.findByIdAndUpdate(socket.userId, { isOnline: false });
      console.log(`🔴 User ${socket.userId} is now Offline`);
    }
  });

  socket.on('join-booking', (bookingId) => {
    socket.join(bookingId);
    console.log(`🏠 Joined Room: ${bookingId}`);
  });

socket.on('update-my-location', async (data) => {
  try {
    const { userId, lat, lng } = data;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return;
    if (!lat || !lng) return;

    await User.findByIdAndUpdate(userId, {
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)] 
      }
    });

    console.log(`🌍 Live Track -> User: ${userId} | Position: [${lat}, ${lng}]`);

  } catch (err) {
    console.error("❌ Global Tracking Error:", err.message);
  }
});

});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes')); 
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));


if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`🚀 FixIt Server started on port ${PORT}`);
  });
}

module.exports = { app, server };

