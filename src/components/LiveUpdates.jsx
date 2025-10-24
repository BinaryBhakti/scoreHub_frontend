import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/api';

const LiveUpdates = ({ matchID, onUpdate }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [error, setError] = useState(null);
  const eventSourceRef = useRef(null);

  useEffect(() => {
    if (!matchID) return;

    // Create EventSource for live updates
    const eventSource = new EventSource(`/api/matches/${matchID}/live-updates`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('Live updates connected');
      setIsConnected(true);
      setError(null);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Live update received:', data);
        
        setLastUpdate({
          ...data,
          timestamp: new Date().toISOString()
        });

        // Call parent update handler
        if (onUpdate) {
          onUpdate(data);
        }
      } catch (error) {
        console.error('Error parsing live update:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('Live updates error:', error);
      setError('Connection lost. Attempting to reconnect...');
      setIsConnected(false);
    };

    // Cleanup on unmount
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [matchID, onUpdate]);

  // Manual reconnection
  const reconnect = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    setIsConnected(false);
    setError(null);
    // Trigger reconnection by updating matchID
    window.location.reload();
  };

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      zIndex: 1000,
      padding: '0.5rem',
      backgroundColor: isConnected ? '#28a745' : '#dc3545',
      color: 'white',
      borderRadius: '4px',
      fontSize: '0.8rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: isConnected ? '#fff' : '#ff6b6b',
          animation: isConnected ? 'pulse 2s infinite' : 'none'
        }} />
        <span>
          {isConnected ? '🔴 Live' : '⚫ Offline'}
        </span>
        {error && (
          <button
            onClick={reconnect}
            style={{
              padding: '0.25rem 0.5rem',
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              borderRadius: '2px',
              cursor: 'pointer',
              fontSize: '0.7rem'
            }}
          >
            Reconnect
          </button>
        )}
      </div>
      {lastUpdate && (
        <div style={{ fontSize: '0.7rem', marginTop: '0.25rem', opacity: 0.8 }}>
          Last update: {new Date(lastUpdate.timestamp).toLocaleTimeString()}
        </div>
      )}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default LiveUpdates;
