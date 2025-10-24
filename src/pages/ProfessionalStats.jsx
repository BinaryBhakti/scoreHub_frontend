import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const ProfessionalStats = () => {
  const { matchID } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMatch();
  }, [matchID]);

  const fetchMatch = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/matches/${matchID}`);
      if (response.data.success) {
        setMatch(response.data.data.match);
      } else {
        setError(response.data.message || 'Failed to fetch match data.');
      }
    } catch (err) {
      setError('Failed to load professional stats. Please check the ID and try again.');
      console.error('Error fetching professional stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading professional stats..." />
      </div>
    );
  }

  if (error || !match) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        padding: '2rem'
      }}>
        <ErrorMessage 
          message={error || 'Match not found'}
          type="error"
          onRetry={fetchMatch}
        />
        <button 
          onClick={() => navigate('/dashboard')} 
          style={{
            marginTop: '1rem',
            padding: '0.75rem 1.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '2rem' 
      }}>
        <h1 style={{ margin: 0, color: '#333' }}>
          📊 Professional Stats - {match.teamA?.name} vs {match.teamB?.name}
        </h1>
        <button 
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Dashboard
        </button>
      </div>

      <div style={{ 
        padding: '2rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h2 style={{ color: '#666', marginBottom: '1rem' }}>
          Professional Statistics
        </h2>
        <p style={{ color: '#888', fontSize: '1.1rem' }}>
          Advanced analytics and professional statistics will be displayed here.
        </p>
        <p style={{ color: '#aaa', fontSize: '0.9rem', marginTop: '1rem' }}>
          This feature is under development and will include detailed player performance metrics,
          team analytics, and match insights.
        </p>
      </div>
    </div>
  );
};

export default ProfessionalStats;