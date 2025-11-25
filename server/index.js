const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());


const users = new Map();
const channels = new Map();
const messages = new Map();
const userSockets = new Map();


channels.set('general', {
  id: 'general',
  name: 'general',
  description: 'General discussion',
  createdAt: new Date().toISOString()
});
channels.set('random', {
  id: 'random',
  name: 'random',
  description: 'Random chat',
  createdAt: new Date().toISOString()
});


app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  
  for (let user of users.values()) {
    if (user.email === email || user.username === username) {
      return res.status(400).json({ error: 'User already exists' });
    }
  }

  const userId = uuidv4();
  const user = {
    id: userId,
    username,
    email,
    password, 
    createdAt: new Date().toISOString()
  };

  users.set(userId, user);
  res.json({ user: { id: user.id, username: user.username, email: user.email } });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  for (let user of users.values()) {
    if (user.email === email && user.password === password) {
      return res.json({ user: { id: user.id, username: user.username, email: user.email } });
    }
  }

  res.status(401).json({ error: 'Invalid credentials' });
});

app.get('/api/channels', (req, res) => {
  res.json(Array.from(channels.values()));
});

app.get('/api/channels/:channelId/messages', (req, res) => {
  const { channelId } = req.params;
  const channelMessages = Array.from(messages.values())
    .filter(msg => msg.channelId === channelId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  res.json(channelMessages);
});

app.post('/api/channels', (req, res) => {
  const { name, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Channel name is required' });
  }

  if (channels.has(name.toLowerCase())) {
    return res.status(400).json({ error: 'Channel already exists' });
  }

  const channel = {
    id: name.toLowerCase(),
    name: name.toLowerCase(),
    description: description || '',
    createdAt: new Date().toISOString()
  };

  channels.set(channel.id, channel);
  io.emit('channel:created', channel);
  res.json(channel);
});


io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('user:join', (userData) => {
    userSockets.set(socket.id, userData);
    users.set(userData.id, { ...users.get(userData.id), online: true });
    

    socket.broadcast.emit('user:online', userData);
    
    
    const onlineUsers = Array.from(userSockets.values());
    socket.emit('users:list', onlineUsers);
  });

  socket.on('message:send', (messageData) => {
    const user = userSockets.get(socket.id);
    if (!user) return;

    const message = {
      id: uuidv4(),
      channelId: messageData.channelId,
      userId: user.id,
      username: user.username,
      text: messageData.text,
      timestamp: new Date().toISOString()
    };

    messages.set(message.id, message);
    io.to(messageData.channelId).emit('message:new', message);
  });

  socket.on('channel:join', (channelId) => {
    socket.join(channelId);
    const user = userSockets.get(socket.id);
    if (user) {
      socket.to(channelId).emit('user:joined-channel', { user, channelId });
    }
  });

  socket.on('channel:leave', (channelId) => {
    socket.leave(channelId);
  });

  socket.on('typing:start', (data) => {
    const user = userSockets.get(socket.id);
    if (user) {
      socket.to(data.channelId).emit('typing:start', {
        userId: user.id,
        username: user.username,
        channelId: data.channelId
      });
    }
  });

  socket.on('typing:stop', (data) => {
    const user = userSockets.get(socket.id);
    if (user) {
      socket.to(data.channelId).emit('typing:stop', {
        userId: user.id,
        channelId: data.channelId
      });
    }
  });

  socket.on('disconnect', () => {
    const user = userSockets.get(socket.id);
    if (user) {
      users.set(user.id, { ...users.get(user.id), online: false });
      socket.broadcast.emit('user:offline', user);
    }
    userSockets.delete(socket.id);
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

