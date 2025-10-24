import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import LiveUpdates from '../components/LiveUpdates';

const UnifiedScoreInterface = () => {
  const { matchID } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Match and state management
  const [match, setMatch] = useState(null);
  const [matchState, setMatchState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updating, setUpdating] = useState(false);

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
      setUpdating(true);
      const response = await api.post(`/matches/${matchID}/ball`, ballData);
      
      if (response.data.success) {
        setSuccess('Ball added successfully!');
        setMatch(response.data.data.match);
        updateLiveScore(response.data.data.match);
        
        // Reset form
        setRunsScored(0);
        setIsExtra(false);
        setExtraType(null);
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
      setUpdating(false);
    }
  };

  // Handle scoring
  const handleScore = (runs) => {
    // Validate player selection
    if (!selectedBatsman1) {
      setError('Please select a batsman first');
      return;
    }
    if (!selectedBowler) {
      setError('Please select a bowler first');
      return;
    }

    if (runs === 0) {
      // Dot ball - no runs
      addBall({
        bowler: selectedBowler._id,
        batsman: selectedBatsman1._id,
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
        bowler: selectedBowler._id,
        batsman: selectedBatsman1._id,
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

  // Handle extras - FIXED VERSION
  const handleExtra = (type) => {
    // Validate player selection
    if (!selectedBatsman1) {
      setError('Please select a batsman first');
      return;
    }
    if (!selectedBowler) {
      setError('Please select a bowler first');
      return;
    }

    setExtraType(type);
    setIsExtra(true);
    setRunsScored(1); // Default extra run
    
    // Add the extra ball immediately
    addBall({
      bowler: selectedBowler._id,
      batsman: selectedBatsman1._id,
      runsScored: 1,
      isExtra: true,
      extraType: type,
      isWicket: false,
      ballType: type,
      commentary: `${type.charAt(0).toUpperCase() + type.slice(1)} ball`
    });
  };

  // Handle wicket
  const handleWicket = (type) => {
    // Validate player selection
    if (!selectedBatsman1) {
      setError('Please select a batsman first');
      return;
    }
    if (!selectedBowler) {
      setError('Please select a bowler first');
      return;
    }

    setWicketType(type);
    setIsWicket(true);
    setShowWicketModal(false);
    
    // Add wicket ball
    addBall({
      bowler: selectedBowler._id,
      batsman: selectedBatsman1._id,
      runsScored: runsScored,
      isExtra: isExtra,
      extraType: extraType || null,
      isWicket: true,
      wicketDetails: {
        type: type,
        fielder: selectedFielder?._id,
        playerOut: selectedBatsman1._id
      },
      ballType: 'wicket',
      commentary: `${type}${selectedFielder ? ` c. ${selectedFielder.name}` : ''} b. ${selectedBowler.name}`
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
        await fetchMatchState();
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to undo action. Please try again.');
      console.error('Error undoing action:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add commentary
  const addCommentary = () => {
    if (commentary.trim()) {
      setLiveCommentary(prev => [...prev, {
        ball: `${currentOver.over}.${currentOver.ball}`,
        commentary: commentary,
        timestamp: new Date().toLocaleTimeString()
      }]);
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
            marginTop: '1rem',
            padding: '0.5rem 1rem',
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
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '1rem',
        padding: '1rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px'
      }}>
        <h1 style={{ margin: 0, color: '#333' }}>
          🏏 Live Scoring - {match?.teamA?.name} vs {match?.teamB?.name}
        </h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleUndo}
            disabled={updating}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6c757d',
              color: 'white',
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
              backgroundColor: '#dc3545',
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

      {/* Live Updates Component */}
      <LiveUpdates matchID={matchID} onUpdate={handleLiveUpdate} />

      {/* Success/Error Messages */}
      {success && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: '#d4edda',
          color: '#155724',
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          {success}
        </div>
      )}

      {error && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: '#f8d7da',
          color: '#721c24',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {/* Live Score Display */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          padding: '1rem',
          backgroundColor: '#007bff',
          color: 'white',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 0.5rem 0' }}>Current Score</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {liveScore.runs}/{liveScore.wickets}
          </div>
          <div>Overs: {liveScore.overs}</div>
        </div>
        
        <div style={{
          padding: '1rem',
          backgroundColor: '#28a745',
          color: 'white',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 0.5rem 0' }}>Current Over</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {currentOver.over}.{currentOver.ball}
          </div>
          <div>Run Rate: {runRate}</div>
        </div>
      </div>

      {/* Player Selection */}
      <div style={{
        marginBottom: '2rem',
        padding: '1.5rem',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #dee2e6',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 1rem 0' }}>Player Selection</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Striker (Batsman 1)
            </label>
            <select
              value={selectedBatsman1?._id || ''}
              onChange={(e) => {
                const player = matchState?.availableBatsmen?.find(p => p._id === e.target.value);
                setSelectedBatsman1(player);
              }}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ced4da',
                borderRadius: '4px'
              }}
            >
              <option value="">Select Striker</option>
              {matchState?.availableBatsmen?.map(player => (
                <option key={player._id} value={player._id}>
                  {player.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Non-Striker (Batsman 2)
            </label>
            <select
              value={selectedBatsman2?._id || ''}
              onChange={(e) => {
                const player = matchState?.availableBatsmen?.find(p => p._id === e.target.value);
                setSelectedBatsman2(player);
              }}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ced4da',
                borderRadius: '4px'
              }}
            >
              <option value="">Select Non-Striker</option>
              {matchState?.availableBatsmen?.map(player => (
                <option key={player._id} value={player._id}>
                  {player.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Current Bowler
            </label>
            <select
              value={selectedBowler?._id || ''}
              onChange={(e) => {
                const player = matchState?.availableBowlers?.find(p => p._id === e.target.value);
                setSelectedBowler(player);
              }}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ced4da',
                borderRadius: '4px'
              }}
            >
              <option value="">Select Bowler</option>
              {matchState?.availableBowlers?.map(player => (
                <option key={player._id} value={player._id}>
                  {player.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Unified Scoring Interface */}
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
                disabled={!selectedBatsman1 || !selectedBowler || updating}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: runs === 4 ? '#ffc107' : runs === 6 ? '#dc3545' : '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  opacity: (!selectedBatsman1 || !selectedBowler || updating) ? 0.5 : 1
                }}
              >
                {runs === 0 ? 'Dot' : runs}
              </button>
            ))}
            <button
              onClick={() => handleScore('wicket')}
              disabled={!selectedBatsman1 || !selectedBowler || updating}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: (!selectedBatsman1 || !selectedBowler || updating) ? 0.5 : 1
              }}
            >
              Wicket
            </button>
          </div>
        </div>

        {/* Extras - FIXED VERSION */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Extras</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['wide', 'no_ball', 'bye', 'leg_bye'].map(extra => (
              <button
                key={extra}
                onClick={() => handleExtra(extra)}
                disabled={!selectedBatsman1 || !selectedBowler || updating}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  opacity: (!selectedBatsman1 || !selectedBowler || updating) ? 0.5 : 1
                }}
              >
                {extra.charAt(0).toUpperCase() + extra.slice(1).replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Commentary */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Add Commentary</h4>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={commentary}
              onChange={(e) => setCommentary(e.target.value)}
              placeholder="Enter commentary..."
              style={{
                flex: 1,
                padding: '0.5rem',
                border: '1px solid #ced4da',
                borderRadius: '4px'
              }}
            />
            <button
              onClick={addCommentary}
              disabled={!commentary.trim()}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                opacity: !commentary.trim() ? 0.5 : 1
              }}
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Live Commentary */}
      {liveCommentary.length > 0 && (
        <div style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #dee2e6',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 1rem 0' }}>Live Commentary</h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {liveCommentary.map((item, index) => (
              <div key={index} style={{
                padding: '0.5rem',
                borderBottom: '1px solid #eee',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <strong>{item.ball}:</strong> {item.commentary}
                </div>
                <span style={{ color: '#6c757d', fontSize: '0.8rem' }}>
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
          justifyContent: 'center',
          alignItems: 'center',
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
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Wicket Type
              </label>
              <select
                value={wicketType}
                onChange={(e) => setWicketType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ced4da',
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
                <option value="obstructing">Obstructing the Field</option>
              </select>
            </div>

            {['caught', 'run out', 'stumped'].includes(wicketType) && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Fielder
                </label>
                <select
                  value={selectedFielder?._id || ''}
                  onChange={(e) => {
                    const player = matchState?.availableBowlers?.find(p => p._id === e.target.value);
                    setSelectedFielder(player);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ced4da',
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
                disabled={!wicketType || (['caught', 'run out', 'stumped'].includes(wicketType) && !selectedFielder)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  opacity: (!wicketType || (['caught', 'run out', 'stumped'].includes(wicketType) && !selectedFielder)) ? 0.5 : 1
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

export default UnifiedScoreInterface;
