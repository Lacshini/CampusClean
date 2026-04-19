import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const SocketContext = createContext({ pendingCount: 0 });

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const socketRef = useRef(null);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!user || !token) return;

    socketRef.current = io('http://localhost:5000', {
      query: { role: user.role, userId: user.id },
    });

    const socket = socketRef.current;

    if (user.role === 'mgs_worker') {
      socket.on('new_task', (data) => {
        setPendingCount((c) => c + 1);
        toast(`New task: ${data.locationName}, ${data.block}`, {
          icon: null,
          style: { borderLeft: '3px solid var(--warn)' },
          duration: 6000,
        });
      });
    }

    if (user.role === 'admin') {
      socket.on('poor_rating', (data) => {
        toast(`Poor rating at ${data.locationName}`, {
          icon: null,
          style: { borderLeft: '3px solid var(--danger)' },
          duration: 5000,
        });
      });

      socket.on('task_completed', (data) => {
        toast(`Task completed by ${data.workerName}`, {
          icon: null,
          style: { borderLeft: '3px solid var(--good)' },
          duration: 5000,
        });
      });
    }

    return () => socket.disconnect();
  }, [user, token]);

  return (
    <SocketContext.Provider value={{ pendingCount, setPendingCount }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
