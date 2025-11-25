import { FormEvent, useState } from 'react';
import './Sidebar.css';
import type { Channel, User } from '../types';

interface SidebarProps {
  channels: Channel[];
  currentChannel: Channel | null;
  onSelectChannel: (channel: Channel) => void;
  onCreateChannel: (name: string, description: string) => void | Promise<void>;
  onlineUsers: User[];
  user: User;
  onLogout: () => void;
}

function Sidebar({
  channels,
  currentChannel,
  onSelectChannel,
  onCreateChannel,
  onlineUsers,
  user,
  onLogout
}: SidebarProps) {
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');

  const handleCreateChannel = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newChannelName.trim()) {
      onCreateChannel(newChannelName.trim(), newChannelDesc.trim());
      setNewChannelName('');
      setNewChannelDesc('');
      setShowCreateChannel(false);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>ChatClone</h2>
        <div className="user-info">
          <span className="username">{user.username}</span>
          <button onClick={onLogout} className="logout-button">
            Logout
          </button>
        </div>
      </div>

      <div className="sidebar-content">
        <div className="channels-section">
          <div className="section-header">
            <h3>Channels</h3>
            <button
              onClick={() => setShowCreateChannel(!showCreateChannel)}
              className="add-button"
              title="Create channel"
              type="button"
            >
              +
            </button>
          </div>

          {showCreateChannel && (
            <form onSubmit={handleCreateChannel} className="create-channel-form">
              <input
                type="text"
                placeholder="Channel name"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                autoFocus
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={newChannelDesc}
                onChange={(e) => setNewChannelDesc(e.target.value)}
              />
              <div className="form-actions">
                <button type="submit" className="create-button">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateChannel(false);
                    setNewChannelName('');
                    setNewChannelDesc('');
                  }}
                  className="cancel-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="channel-list">
            {channels.map((channel) => (
              <div
                key={channel.id}
                className={`channel-item ${currentChannel?.id === channel.id ? 'active' : ''}`}
                onClick={() => onSelectChannel(channel)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    onSelectChannel(channel);
                  }
                }}
              >
                <span className="channel-hash">#</span>
                <span className="channel-name">{channel.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="users-section">
          <h3>Online Users ({onlineUsers.length})</h3>
          <div className="user-list">
            {onlineUsers.map((onlineUser) => (
              <div key={onlineUser.id} className="user-item">
                <span className="user-status online"></span>
                <span className="user-name">{onlineUser.username}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;

