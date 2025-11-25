import './MessageList.css';
import type { Message, TypingUser, User } from '../types';

interface MessageListProps {
  messages: Message[];
  currentUser: User;
  typingUsers: TypingUser[];
}

function MessageList({ messages, currentUser, typingUsers }: MessageListProps) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const shouldShowAvatar = (message: Message, index: number) => {
    if (index === 0) return true;
    const prevMessage = messages[index - 1];
    const sameUser = prevMessage.userId === message.userId;
    const timeDiff =
      new Date(message.timestamp).getTime() - new Date(prevMessage.timestamp).getTime();
    return !(sameUser && timeDiff <= 300000);
  };

  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <div className="empty-messages">
          <p>No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((message, index) => (
          <div
            key={message.id}
            className={`message ${message.userId === currentUser.id ? 'own-message' : ''}`}
          >
            {shouldShowAvatar(message, index) && (
              <div className="message-avatar">{message.username.charAt(0).toUpperCase()}</div>
            )}
            <div className="message-content">
              {shouldShowAvatar(message, index) && (
                <div className="message-header">
                  <span className="message-username">{message.username}</span>
                  <span className="message-time">{formatTime(message.timestamp)}</span>
                </div>
              )}
              <div className="message-text">{message.text}</div>
            </div>
          </div>
        ))
      )}
      {typingUsers.length > 0 && (
        <div className="typing-indicator">
          <div className="typing-dots">
            {typingUsers.map((user) => (
              <span key={user.userId} className="typing-user">
                {user.username} is typing
              </span>
            ))}
            <span className="dots">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessageList;

