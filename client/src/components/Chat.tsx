import { useState, useEffect, useRef } from 'react';
import io, { Socket } from 'socket.io-client';
import axios from 'axios';
import './Chat.css';
import Sidebar from './Sidebar';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import ChannelHeader from './ChannelHeader';
import type { Channel, Message, TypingUser, User } from '../types';

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

interface ChatProps {
  user: User;
  onLogout: () => void;
}

function Chat({ user, onLogout }: ChatProps) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [currentChannel, setCurrentChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const currentChannelRef = useRef<Channel | null>(null);

  useEffect(() => {
    currentChannelRef.current = currentChannel;
  }, [currentChannel]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.emit('user:join', user);

    axios.get<Channel[]>(`${API_URL}/channels`).then((res) => {
      setChannels(res.data);
      if (res.data.length > 0) {
        setCurrentChannel(res.data[0]);
      }
    });

    newSocket.on('message:new', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on('users:list', (users: User[]) => {
      setOnlineUsers(users);
    });

    newSocket.on('user:online', (userData: User) => {
      setOnlineUsers((prev) => {
        if (!prev.find((u) => u.id === userData.id)) {
          return [...prev, userData];
        }
        return prev;
      });
    });

    newSocket.on('user:offline', (userData: User) => {
      setOnlineUsers((prev) => prev.filter((u) => u.id !== userData.id));
    });

    newSocket.on('channel:created', (channel: Channel) => {
      setChannels((prev) => [...prev, channel]);
    });

    newSocket.on('typing:start', (data: TypingUser & { channelId: string }) => {
      if (data.channelId === currentChannelRef.current?.id) {
        setTypingUsers((prev) => {
          if (!prev.find((u) => u.userId === data.userId)) {
            return [...prev, { userId: data.userId, username: data.username }];
          }
          return prev;
        });
      }
    });

    newSocket.on('typing:stop', (data: { userId: string; channelId: string }) => {
      if (data.channelId === currentChannelRef.current?.id) {
        setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
      }
    });

    return () => {
      newSocket.close();
    };
  }, [user]);

  useEffect(() => {
    if (currentChannel && socket) {
      socket.emit('channel:join', currentChannel.id);

      axios.get<Message[]>(`${API_URL}/channels/${currentChannel.id}/messages`).then((res) => {
        setMessages(res.data);
      });

      setTypingUsers([]);
    }
  }, [currentChannel, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (text: string) => {
    if (socket && currentChannel && text.trim()) {
      socket.emit('message:send', {
        channelId: currentChannel.id,
        text: text.trim()
      });
    }
  };

  const handleCreateChannel = async (name: string, description: string) => {
    try {
      await axios.post(`${API_URL}/channels`, { name, description });
    } catch (err) {
      console.error('Error creating channel:', err);
    }
  };

  return (
    <div className="chat-container">
      <Sidebar
        channels={channels}
        currentChannel={currentChannel}
        onSelectChannel={setCurrentChannel}
        onCreateChannel={handleCreateChannel}
        onlineUsers={onlineUsers}
        user={user}
        onLogout={onLogout}
      />
      <div className="chat-main">
        {currentChannel ? (
          <>
            <ChannelHeader channel={currentChannel} />
            <MessageList messages={messages} currentUser={user} typingUsers={typingUsers} />
            <div ref={messagesEndRef} />
            <MessageInput
              onSendMessage={handleSendMessage}
              channelId={currentChannel.id}
              socket={socket}
            />
          </>
        ) : (
          <div className="no-channel-selected">
            <h2>Select a channel to start chatting</h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;

