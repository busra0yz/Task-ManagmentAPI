import { io, Socket } from 'socket.io-client';
import { API_URL } from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

let socket: Socket | null = null;

export const connectSocket = async () => {
  if (socket?.connected) return socket;

  const token = await AsyncStorage.getItem('auth_token');
  if (!token) return null;

  // Assuming Socket.IO is served on the same port as the API, 
  // but we extract the base URL from API_URL
  const baseUrl = API_URL.replace('/api', '');

  socket = io(baseUrl, {
    auth: { token },
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
