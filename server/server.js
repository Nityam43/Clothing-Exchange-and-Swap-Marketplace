const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const app = require('./app');
const connectDB = require('./config/db');
const { isOriginAllowed } = require('./config/corsConfig');

// Connect to MongoDB & ensure admin
connectDB().then(async () => {
  try {
    const User = require('./models/User');
    const existingAdmin = await User.findOne({ email: 'admin@swapgrid.com' });
    if (!existingAdmin) {
      await User.create({
        name: 'Aether Grid Admin',
        email: 'admin@swapgrid.com',
        password: 'Admin@123',
        role: 'ADMIN',
        city: 'All India',
        state: 'HQ',
        bio: 'Chief Grid Moderator & Platform Controller'
      });
      console.log('✓ Default Admin ready: admin@swapgrid.com / Admin@123');
    }
  } catch (err) {
    console.error('Admin init check:', err.message);
  }
});

const server = http.createServer(app);

// Helper to extract cookie from handshake header
const parseCookieToken = (cookieHeader) => {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};

// Setup Socket.IO for real-time chat
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Socket.IO CORS blocked'));
    },
    credentials: true,
  },
});

// Socket Authentication Middleware
io.use((socket, next) => {
  try {
    // Get token from handshake auth, query, or httpOnly cookie header
    let token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token && socket.handshake.headers?.cookie) {
      token = parseCookieToken(socket.handshake.headers.cookie);
    }
    
    if (!token) return next(new Error('Authentication error: No token provided'));
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch (error) {
    next(new Error('Authentication error: Invalid token'));
  }
});

io.on('connection', (socket) => {
  console.log(`User connected to Socket.IO: ${socket.userId}`);

  // Join a swap-specific room for chat
  socket.on('join_swap_room', (swapId) => {
    const room = `swap_${swapId}`;
    socket.join(room);
    console.log(`User ${socket.userId} joined room ${room}`);
  });

  // Handle typing events
  socket.on('typing', ({ swapId, isTyping }) => {
    socket.to(`swap_${swapId}`).emit('user_typing', {
      userId: socket.userId,
      isTyping,
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userId}`);
  });
});

// Make io accessible to controllers (e.g. to emit events after REST API calls)
app.set('io', io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
