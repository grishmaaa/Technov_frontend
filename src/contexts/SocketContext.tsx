import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { eventBus, EVENTS } from '@/lib/events';

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

// Use environment variable or fallback to localhost/production URL
const WS_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;

        if (!user || !token) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
            }
            return;
        }

        const newSocket = io(WS_URL, {
            auth: { token },
            transports: ['websocket'], // Force WebSocket
        });

        newSocket.on('connect', () => {
            console.log('Socket connected:', newSocket.id);
            setIsConnected(true);
            // Join user room
            newSocket.emit('join', user.id);
        });

        newSocket.on('disconnect', () => {
            console.log('Socket disconnected');
            setIsConnected(false);
        });

        newSocket.on('credits-updated', () => {
            console.log('Real-time credit update received from server');
            eventBus.publish(EVENTS.CREDITS_UPDATED);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []); // Connect on mount only

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};
