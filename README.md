# ChatClone - A Slack-like Chat Application

A modern, real-time chat application built with React and Node.js, featuring channels, direct messaging, and live updates.

## Features

- 🔐 User authentication (register/login)
- 💬 Real-time messaging with Socket.io
- channel management (create and join channels)
- 👥 Online user presence
- ⌨️ Typing indicators
- 🎨 Modern, Slack-inspired UI
- 📱 Responsive design

## Tech Stack

### Backend
- Node.js
- Express.js
- Socket.io (real-time communication)
- In-memory storage (easily replaceable with a database)

### Frontend
- React 18
- React Router
- Socket.io Client
- Axios
- Modern CSS

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

Install manually:
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Running the Application

```bash
# Terminal 1 - Start the server
npm run start

# Terminal 2 - Start the client
npm run dev
```

2. Open your browser and navigate to:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Join Channels**: Click on any channel in the sidebar to join
3. **Create Channels**: Click the "+" button next to "Channels" to create a new channel
4. **Send Messages**: Type your message and press Enter or click Send
5. **See Online Users**: View all online users in the sidebar

## Project Structure

```
ChatClone/
├── server/
│   ├── index.js          # Express server and Socket.io setup
│   └── package.json
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chat.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── ChannelHeader.tsx
│   │   ├── App.tsx
│   │   └── index.tsx
│   └── package.json
└── package.json
```

## Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Direct messaging between users
- [ ] File uploads and media sharing
- [ ] Message reactions and emojis
- [ ] Message search
- [ ] User profiles and avatars
- [ ] Message editing and deletion
- [ ] Push notifications
- [ ] End-to-end encryption


