export interface User {
  id: string;
  username: string;
  email: string;
  online?: boolean;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
}

export interface Message {
  id: string;
  channelId: string;
  userId: string;
  username: string;
  text: string;
  timestamp: string;
}

export interface TypingUser {
  userId: string;
  username: string;
}

