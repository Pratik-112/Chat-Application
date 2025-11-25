import './ChannelHeader.css';
import type { Channel } from '../types';

interface ChannelHeaderProps {
  channel: Channel;
}

function ChannelHeader({ channel }: ChannelHeaderProps) {
  return (
    <div className="channel-header">
      <div className="channel-info">
        <span className="channel-hash">#</span>
        <span className="channel-name">{channel.name}</span>
        {channel.description && <span className="channel-description">{channel.description}</span>}
      </div>
    </div>
  );
}

export default ChannelHeader;

