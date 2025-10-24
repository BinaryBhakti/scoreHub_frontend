import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import LiveUpdates from '../components/LiveUpdates';

const EnhancedScoreInterface = () => {
  const { matchID } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Match and state management
  const [match, setMatch] = useState(null);
  const [matchState, setMatchState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Player selection
  const [selectedBatsman1, setSelectedBatsman1] = useState(null);
  const [selectedBatsman2, setSelectedBatsman2] = useState(null);
  const [selectedBowler, setSelectedBowler] = useState(null);
  const [selectedFielder, setSelectedFielder] = useState(null);

  // Scoring states
  const [runsScored, setRunsScored] = useState(0);
  const [isExtra, setIsExtra] = useState(false);
  const [extraType, setExtraType] = useState(null);
  const [isWicket, setIsWicket] = useState(false);
  const [wicketType, setWicketType] = useState('');
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [pendingWicket, setPendingWicket] = useState(null);

  // Commentary and notes
  const [commentary, setCommentary] = useState('');
  const [matchNotes, setMatchNotes] = useState('');

  // Live updates
  const [liveScore, setLiveScore] = useState({ runs: 0, wickets: 0, overs: 0 });
  const [currentOver, setCurrentOver] = useState({ over: 0, ball: 0 });
  const [runRate, setRunRate] = useState(0);
  const [requiredRunRate, setRequiredRunRate] = useState(0);
  const [liveCommentary, setLiveCommentary] = useState([]);
  const [isLive, setIsLive] = useState(false);

  // Fetch match state
  const fetchMatchState = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/matches/${matchID}/state`);
      if (response.data.success) {
        setMatch(response.data.data.match);
        setMatchState(response.data.data);
        
        // Check for NO_PLAYERS error
        if (response.data.data.error === 'NO_PLAYERS') {
          setError('This match was created without playing 11 players. Please create a new match with proper player selection.');
          return;
        }
        
        // Set default players if not already set
        if (response.data.data.currentBatsmen && response.data.data.currentBatsmen.length >= 2) {
          setSelectedBatsman1(response.data.data.currentBatsmen[0]);
          setSelectedBatsman2(response.data.data.currentBatsmen[1]);
        }
        if (response.data.data.currentBowler) {
          setSelectedBowler(response.data.data.currentBowler);
        }

        // Update live score
        updateLiveScore(response.data.data.match);
      }
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.data?.error === 'NO_PLAYERS') {
        setError('This match was created without playing 11 players. Please create a new match with proper player selection.');
      } else {
        setError('Failed to fetch match state');
        console.error('Error fetching match state:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  // Update live score display
  const updateLiveScore = (matchData) => {
    const currentInning = matchData.innings1 ? 1 : 2;
    const inning = currentInning === 1 ? matchData.innings1 : matchData.innings2;
    
    if (inning) {
      setLiveScore({
        runs: inning.score || 0,
        wickets: inning.wickets || 0,
        overs: inning.oversBatted || 0
      });
      
      // Calculate current over
      const totalBalls = inning.ballByBall?.length || 0;
      const over = Math.floor(totalBalls / 6) + 1;
      const ball = (totalBalls % 6) + 1;
      setCurrentOver({ over, ball });
      
      // Calculate run rate
      const overs = inning.oversBatted || 0;
      if (overs > 0) {
        setRunRate(((inning.score || 0) / overs).toFixed(2));
      }
    }
  };

  // Add ball to match
  const addBall = async (ballData) => {
    try {
      setLoading(true);
      const response = await api.post(`/matches/${matchID}/ball`, ballData);
      
      if (response.data.success) {
        setSuccess('Ball added successfully!');
        setMatch(response.data.data.match);
        updateLiveScore(response.data.data.match);
        
        // Reset form
        setRunsScored(0);
        setIsExtra(false);
        setExtraType('');
        setIsWicket(false);
        setWicketType('');
        setCommentary('');
        
        // Check if inning/match is complete
        if (response.data.data.isMatchComplete) {
          setSuccess('Match completed!');
          setTimeout(() => navigate('/dashboard'), 3000);
        } else if (response.data.data.isInningComplete) {
          setSuccess('Inning completed! Starting next inning...');
        }
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add ball. Please try again.');
      console.error('Error adding ball:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle scoring
  const handleScore = (runs) => {
    if (runs === 0) {
      // Dot ball - no runs
      addBall({
        bowler: selectedBowler?._id,
        batsman: selectedBatsman1?._id,
        runsScored: 0,
        isExtra: false,
        extraType: null,
        isWicket: false,
        ballType: 'normal',
        commentary: 'Dot ball'
      });
    } else if (runs === 'wicket') {
      // Show wicket modal
      setShowWicketModal(true);
    } else {
      // Normal runs
      addBall({
        bowler: selectedBowler?._id,
        batsman: selectedBatsman1?._id,
        runsScored: runs,
        isExtra: false,
        extraType: null,
        isWicket: false,
        ballType: 'normal',
        commentary: runs === 4 ? 'Four!' : runs === 6 ? 'Six!' : `${runs} run${runs > 1 ? 's' : ''}`,
        isBoundary: runs === 4 || runs === 6,
        isFour: runs === 4,
        isSix: runs === 6
      });
    }
  };

  // Handle extras
  const handleExtra = (type) => {
    setExtraType(type);
    setIsExtra(true);
    setRunsScored(1); // Default extra run
  };

  // Handle wicket
  const handleWicket = (type) => {
    setWicketType(type);
    setIsWicket(true);
    setShowWicketModal(false);
    
    // Add wicket ball
    addBall({
      bowler: selectedBowler?._id,
      batsman: selectedBatsman1?._id,
      runsScored: runsScored,
      isExtra: isExtra,
      extraType: extraType || null,
      isWicket: true,
      wicketDetails: {
        type: type,
        fielder: selectedFielder?._id,
        playerOut: selectedBatsman1?._id
      },
      ballType: 'wicket',
      commentary: `${type}${selectedFielder ? ` c. ${selectedFielder.name}` : ''} b. ${selectedBowler?.name}`
    });
  };

  // Handle undo
  const handleUndo = async () => {
    try {
      setLoading(true);
      const response = await api.post(`/matches/${matchID}/undo`);
      
      if (response.data.success) {
        setSuccess('Action undone successfully!');
        setMatch(response.data.data.match);
        updateLiveScore(response.data.data.match);
        
        // Refresh match state
        await fetchMatchState();
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to undo action. Please try again.');
      console.error('Error undoing action:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle commentary
  const handleCommentary = () => {
    if (commentary.trim()) {
      // TODO: Add commentary to match
      setSuccess('Commentary added!');
      setCommentary('');
    }
  };

  // Handle live updates
  const handleLiveUpdate = (data) => {
    console.log('Live update received:', data);
    
    if (data.type === 'ball_update') {
      // Update live score
      if (data.data.currentScore) {
        setLiveScore(data.data.currentScore);
      }
      
      // Add to commentary
      if (data.data.ball && data.data.ball.commentary) {
        setLiveCommentary(prev => [...prev, {
          ball: `${data.data.ball.over}.${data.data.ball.ballInOver}`,
          commentary: data.data.ball.commentary,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }
      
      setIsLive(true);
    } else if (data.type === 'score_update') {
      // Update score display
      if (data.data.currentInning === 1) {
        setLiveScore({
          runs: data.data.teamA?.runs || 0,
          wickets: data.data.teamA?.wickets || 0,
          overs: data.data.teamA?.overs || 0
        });
      } else {
        setLiveScore({
          runs: data.data.teamB?.runs || 0,
          wickets: data.data.teamB?.wickets || 0,
          overs: data.data.teamB?.overs || 0
        });
      }
    } else if (data.type === 'commentary') {
      setLiveCommentary(prev => [...prev, {
        ball: 'Live',
        commentary: data.data.commentary,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } else if (data.type === 'match_complete') {
      setSuccess(`Match completed! ${data.data.result}`);
      setTimeout(() => navigate('/dashboard'), 3000);
    }
  };

  useEffect(() => {
    if (matchID) {
      fetchMatchState();
    }
  }, [matchID]);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <ErrorMessage message={error} />
        <button 
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '1rem 2rem',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '1rem'
          }}
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Live Updates Component */}
      <LiveUpdates matchID={matchID} onUpdate={handleLiveUpdate} />
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '2rem',
        padding: '1rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px'
      }}>
        <div>
          <h1 style={{ margin: 0, color: '#333' }}>🏏 Enhanced Scoring</h1>
          <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
            {match?.teamA?.name} vs {match?.teamB?.name} | {match?.overs} overs
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#28a745' }}>
            {liveScore.runs}/{liveScore.wickets} ({liveScore.overs} overs)
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>
            Run Rate: {runRate} | Over: {currentOver.over}.{currentOver.ball}
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div style={{ 
          padding: '1rem', 
          backgroundColor: '#d4edda', 
          border: '1px solid #c3e6cb', 
          borderRadius: '4px', 
          marginBottom: '1rem',
          color: '#155724'
        }}>
          ✅ {success}
        </div>
      )}

      {/* Player Selection */}
      <div style={{ 
        marginBottom: '2rem',
        padding: '1.5rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ margin: '0 0 1rem 0' }}>Current Players</h3>
        
        {/* Debug info for players */}
        {(!matchState?.availableBatsmen || matchState.availableBatsmen.length === 0) && (
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8d7da', 
            border: '1px solid #f5c6cb', 
            borderRadius: '4px', 
            marginBottom: '1rem',
            color: '#721c24'
          }}>
            <strong>❌ No players available!</strong><br/>
            This match was created without selecting playing 11 players.<br/>
            <strong>Solution:</strong> Go back to dashboard and create a new match with proper player selection.
            <br/><br/>
            <button 
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                marginTop: '0.5rem'
              }}
            >
              Go to Dashboard
            </button>
          </div>
        )}
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          {/* Current Batsmen */}
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0' }}>Current Batsmen</h4>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <select
                value={selectedBatsman1?._id || ''}
                onChange={(e) => {
                  const batsman = matchState?.availableBatsmen?.find(p => p._id === e.target.value);
                  setSelectedBatsman1(batsman);
                }}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  flex: 1
                }}
              >
                <option value="">Select Striker</option>
                {matchState?.availableBatsmen?.map(player => (
                  <option key={player._id} value={player._id}>
                    {player.name} ({player.role})
                  </option>
                )) || <option disabled>No players available - Check if match has playing 11</option>}
              </select>
              <select
                value={selectedBatsman2?._id || ''}
                onChange={(e) => {
                  const batsman = matchState?.availableBatsmen?.find(p => p._id === e.target.value);
                  setSelectedBatsman2(batsman);
                }}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  flex: 1
                }}
              >
                <option value="">Select Non-Striker</option>
                {matchState?.availableBatsmen?.map(player => (
                  <option key={player._id} value={player._id}>
                    {player.name} ({player.role})
                  </option>
                )) || <option disabled>No players available - Check if match has playing 11</option>}
              </select>
            </div>
          </div>

          {/* Current Bowler */}
          <div>
            <h4 style={{ margin: '0 0 0.5rem 0' }}>Current Bowler</h4>
            <select
              value={selectedBowler?._id || ''}
              onChange={(e) => {
                const bowler = matchState?.availableBowlers?.find(p => p._id === e.target.value);
                setSelectedBowler(bowler);
              }}
              style={{
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                width: '100%'
              }}
            >
              <option value="">Select Bowler</option>
              {matchState?.availableBowlers?.map(player => (
                <option key={player._id} value={player._id}>
                  {player.name} ({player.role})
                </option>
              )) || <option disabled>No players available - Check if match has playing 11</option>}
            </select>
          </div>
        </div>
      </div>

      {/* Enhanced Scoring Interface */}
      <div style={{ 
        marginBottom: '2rem',
        padding: '1.5rem',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 1rem 0' }}>Scoring</h3>
        
        {/* Quick Score Buttons */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Runs</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[0, 1, 2, 3, 4, 6].map(runs => (
              <button
                key={runs}
                onClick={() => handleScore(runs)}
                disabled={!selectedBatsman1 || !selectedBowler}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: runs === 4 ? '#ffc107' : runs === 6 ? '#dc3545' : '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  opacity: (!selectedBatsman1 || !selectedBowler) ? 0.5 : 1
                }}
              >
                {runs === 0 ? 'Dot' : runs}
              </button>
            ))}
            <button
              onClick={() => handleScore('wicket')}
              disabled={!selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: (!selectedBatsman1 || !selectedBowler) ? 0.5 : 1
              }}
            >
              Wicket
            </button>
          </div>
        </div>

        {/* Extras */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Extras</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['wide', 'no_ball', 'bye', 'leg_bye'].map(type => (
              <button
                key={type}
                onClick={() => handleExtra(type)}
                disabled={!selectedBatsman1 || !selectedBowler}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  opacity: (!selectedBatsman1 || !selectedBowler) ? 0.5 : 1
                }}
              >
                {type.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Commentary */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Commentary</h4>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={commentary}
              onChange={(e) => setCommentary(e.target.value)}
              placeholder="Add commentary..."
              style={{
                flex: 1,
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            />
            <button
              onClick={handleCommentary}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Add
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleUndo}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#ffc107',
              color: 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ↶ Undo
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Live Commentary */}
      {liveCommentary.length > 0 && (
        <div style={{ 
          marginBottom: '2rem',
          padding: '1.5rem',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #dee2e6'
        }}>
          <h3 style={{ margin: '0 0 1rem 0' }}>Live Commentary</h3>
          <div style={{ 
            maxHeight: '200px', 
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '1rem',
            backgroundColor: 'white'
          }}>
            {liveCommentary.map((item, index) => (
              <div key={index} style={{ 
                marginBottom: '0.5rem',
                padding: '0.5rem',
                backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                borderRadius: '4px'
              }}>
                <strong>{item.ball}:</strong> {item.commentary}
                <span style={{ 
                  float: 'right', 
                  fontSize: '0.8rem', 
                  color: '#666' 
                }}>
                  {item.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wicket Modal */}
      {showWicketModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3 style={{ margin: '0 0 1rem 0' }}>Wicket Details</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Wicket Type:</label>
              <select
                value={wicketType}
                onChange={(e) => setWicketType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              >
                <option value="">Select wicket type</option>
                <option value="bowled">Bowled</option>
                <option value="caught">Caught</option>
                <option value="lbw">LBW</option>
                <option value="run out">Run Out</option>
                <option value="stumped">Stumped</option>
                <option value="hit wicket">Hit Wicket</option>
                <option value="retired hurt">Retired Hurt</option>
              </select>
            </div>

            {(wicketType === 'caught' || wicketType === 'run out') && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Fielder:</label>
                <select
                  value={selectedFielder?._id || ''}
                  onChange={(e) => {
                    const fielder = matchState?.availableBowlers?.find(p => p._id === e.target.value);
                    setSelectedFielder(fielder);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                >
                  <option value="">Select fielder</option>
                  {matchState?.availableBowlers?.map(player => (
                    <option key={player._id} value={player._id}>
                      {player.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowWicketModal(false)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleWicket(wicketType)}
                disabled={!wicketType}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  opacity: !wicketType ? 0.5 : 1
                }}
              >
                Add Wicket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedScoreInterface;
