import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';
import './MessageInput.css';

interface MessageInputProps {
  onSendMessage: (text: string) => void;
  channelId: string;
  socket: Socket | null;
}

function MessageInput({ onSendMessage, channelId, socket }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (socket && isTyping) {
        socket.emit('typing:stop', { channelId });
      }
    };
  }, [channelId, socket, isTyping]);

  const handleChange = (value: string) => {
    setMessage(value);

    if (socket && channelId) {
      if (!isTyping && value.trim()) {
        setIsTyping(true);
        socket.emit('typing:start', { channelId });
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        if (socket) {
          socket.emit('typing:stop', { channelId });
          setIsTyping(false);
        }
      }, 3000);
    }
  };

  const sendMessage = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');

      if (socket && isTyping) {
        socket.emit('typing:stop', { channelId });
        setIsTyping(false);
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="message-input-container">
      <form onSubmit={handleSubmit} className="message-input-form">
        <input
          type="text"
          value={message}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={`Message #${channelId || 'channel'}`}
          className="message-input"
        />
        <button type="submit" disabled={!message.trim()} className="send-button">
          Send
        </button>
      </form>
    </div>
  );
}

export default MessageInput;

