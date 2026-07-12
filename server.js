require('dotenv').config();

const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const authRoutes = require('./routes/auth');
const rideRoutes = require('./routes/rides');
const Ride = require('./models/Ride');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/health', (_req, res) => res.json({ ok: true, message: 'move API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET || 'development-only-secret');
    next();
  } catch { next(new Error('Invalid or expired token')); }
});

io.on('connection', (socket) => {
  socket.emit('session:ready', { message: 'Real-time connection ready' });
  socket.on('ride:request', async (payload) => {
    try {
      const ride = await Ride.create({
        rider: socket.user.userId,
        pickup: { label: payload.pickup || 'Current location' },
        destination: { label: payload.destination },
        serviceType: ['MoveX', 'Premium', 'Bike'].includes(payload.type) ? payload.type : 'MoveX',
        fare: Number(payload.fare) || 0
      });
      socket.emit('ride:status', { rideId: ride._id, status: 'searching', message: `Finding a ${ride.serviceType} driver…` });
      setTimeout(async () => {
        const driver = { name: 'Rahim Khan', rating: '4.96', vehicle: 'Toyota Axio', plate: 'DHAKA METRO GA 22-4821' };
        const updatedRide = await Ride.findByIdAndUpdate(ride._id, { status: 'driver_assigned', driver }, { new: true });
        if (updatedRide) socket.emit('ride:status', { rideId: updatedRide._id, status: 'driver_assigned', message: 'Rahim accepted your ride and is 4 minutes away.', driver });
      }, 1800);
    } catch {
      socket.emit('ride:error', { message: 'Could not submit this ride request. Please try again.' });
    }
  });
});

function startServer(port) {
  return new Promise((resolve, reject) => {
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        const fallbackPort = port + 1;
        console.warn(`Port ${port} is already in use. Trying ${fallbackPort} instead.`);
        resolve(startServer(fallbackPort));
        return;
      }
      reject(error);
    });

    server.listen(port, '0.0.0.0', () => {
      console.log(`move is running at http://localhost:${port}`);
      resolve(port);
    });
  });
}

async function start() {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is not set. Add it to a .env file before using authentication.');
  } else {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
  }

  await startServer(PORT);
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exit(1);
});
