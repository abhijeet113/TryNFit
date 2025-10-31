// Required dependencies
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import notificationRoutes from './routes/notification.routes.js'
import chatRoutes from './routes/chat.routes.js'
import http from 'http';
import { Server } from 'socket.io';



// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',  // Allow your React app's URL (adjust accordingly)
    methods: ['GET', 'POST'],
  }
});



// Middleware
app.use(cors());  // Enable CORS for all routes
app.use(express.json());  // Parse JSON bodies
app.use(express.urlencoded({ extended: true }));  // Parse URL-encoded bodies

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/notifications',notificationRoutes);
app.use('/api/chat',chatRoutes)


// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Basic error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// Start server
const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

server.listen(PORT,()=>{
  console.log(`Server AND SOCKET is running on port ${PORT}`);
});


io.on('connection', (socket) => {
  console.log('a user connected');
  const data={
    "type": "TRIP_UPDATE",
    "from": "system",
    "to": ["67c1fa9c6a9ba3d7014d65bb"],
    "tripId": "trip456",
    "message": "Your trip to Paris has been updated. Check the new itinerary."
  }
  io.emit('notification', JSON.stringify(data));

  // Listen for custom events
  socket.on('message', (message) => {
      console.log('Received message: ', message);
      // Emit the message to all connected clients
      

  });

  // Handle disconnection
  socket.on('disconnect', () => {
      console.log('user disconnected');
  });
}); 

export {io};