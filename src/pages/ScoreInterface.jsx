import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const ScoreInterface = () => {
  const { matchID } = useParams()
  const navigate = useNavigate()
  
  const [match, setMatch] = useState(null)
  const [matchState, setMatchState] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  
  // Player selection states
  const [selectedBatsman1, setSelectedBatsman1] = useState(null)
  const [selectedBatsman2, setSelectedBatsman2] = useState(null)
  const [selectedBowler, setSelectedBowler] = useState(null)
  const [selectedFielder, setSelectedFielder] = useState(null)
  
  // Wicket details
  const [wicketType, setWicketType] = useState('bowled')
  const [showWicketModal, setShowWicketModal] = useState(false)
  const [pendingWicket, setPendingWicket] = useState(null)

  useEffect(() => {
    fetchMatchState()
  }, [matchID])

  const fetchMatchState = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/matches/${matchID}/state`)
      if (response.data.success) {
        setMatch(response.data.data.match)
        setMatchState(response.data.data)
        
        // Check for NO_PLAYERS error
        if (response.data.data.error === 'NO_PLAYERS') {
          setError('This match was created without playing 11 players. Please create a new match with proper player selection.')
          return
        }
        
        // Debug logging
        console.log('Match state fetched:', {
          matchId: matchID,
          availableBatsmen: response.data.data.availableBatsmen?.length || 0,
          availableBowlers: response.data.data.availableBowlers?.length || 0,
          currentBatsmen: response.data.data.currentBatsmen?.length || 0,
          currentBowler: response.data.data.currentBowler ? 'Yes' : 'No'
        });
        
        // Set default players if not already set
        if (response.data.data.currentBatsmen && response.data.data.currentBatsmen.length >= 2) {
          setSelectedBatsman1(response.data.data.currentBatsmen[0])
          setSelectedBatsman2(response.data.data.currentBatsmen[1])
        }
        if (response.data.data.currentBowler) {
          setSelectedBowler(response.data.data.currentBowler)
        }
      }
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.data?.error === 'NO_PLAYERS') {
        setError('This match was created without playing 11 players. Please create a new match with proper player selection.')
      } else {
        setError('Failed to fetch match state')
        console.error('Error fetching match state:', error)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleBallEvent = async (event, value = 0, type = null, wicketDetails = null) => {
    if (!selectedBatsman1 || !selectedBowler) {
      alert('Please select current batsman and bowler first')
      return
    }

    try {
      setUpdating(true)
      
      const ballData = {
        bowler: selectedBowler._id,
        batsman: selectedBatsman1._id,
        runsScored: value,
        isExtra: ['wide', 'no_ball', 'bye', 'leg_bye'].includes(event),
        extraType: ['wide', 'no_ball', 'bye', 'leg_bye'].includes(event) ? event : null,
        isWicket: event === 'wicket',
        wicketDetails: wicketDetails
      }

      const response = await api.post(`/matches/${matchID}/ball`, ballData)
      
      if (response.data.success) {
        // Refresh match state
        await fetchMatchState()
        
        // Handle striker rotation for odd runs
        if (value % 2 === 1 && event === 'run') {
          const temp = selectedBatsman1
          setSelectedBatsman1(selectedBatsman2)
          setSelectedBatsman2(temp)
        }
      }
    } catch (error) {
      console.error('Error adding ball:', error)
      alert('Failed to add ball. Please try again.')
    } finally {
      setUpdating(false)
    }
  }

  const handleWicketClick = (type) => {
    setWicketType(type)
    setShowWicketModal(true)
    setPendingWicket({ type, value: 0 })
  }

  const confirmWicket = () => {
    if (!selectedFielder && ['caught', 'run out', 'stumped'].includes(wicketType)) {
      alert('Please select a fielder for this wicket type')
      return
    }

    const wicketDetails = {
      type: wicketType,
      playerOut: selectedBatsman1._id,
      fielder: selectedFielder ? selectedFielder._id : null
    }

    handleBallEvent('wicket', pendingWicket.value, wicketType, wicketDetails)
    setShowWicketModal(false)
    setSelectedFielder(null)
  }

  const getCurrentScore = () => {
    if (!matchState) return { runs: 0, wickets: 0, overs: 0, balls: 0 }
    
    const currentInning = matchState.currentInning
    const inningData = currentInning === 1 ? match.innings1 : match.innings2
    
    if (!inningData) return { runs: 0, wickets: 0, overs: 0, balls: 0 }
    
    return {
      runs: inningData.score || 0,
      wickets: inningData.wickets || 0,
      overs: Math.floor(inningData.oversBatted || 0),
      balls: Math.round(((inningData.oversBatted || 0) % 1) * 6)
    }
  }

  const getTargetInfo = () => {
    if (!matchState || matchState.currentInning !== 2) return null
    
    const firstInningScore = match.innings1?.score || 0
    const currentScore = getCurrentScore()
    const remainingRuns = firstInningScore + 1 - currentScore.runs
    const remainingOvers = match.overs - (currentScore.overs + currentScore.balls / 6)
    
    return {
      target: firstInningScore + 1,
      remainingRuns,
      remainingOvers: remainingOvers.toFixed(1),
      requiredRR: remainingOvers > 0 ? (remainingRuns / remainingOvers).toFixed(2) : 0
    }
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading scoring interface..." />
      </div>
    )
  }

  if (error || !match || !matchState) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        flexDirection: 'column',
        padding: '2rem'
      }}>
        <ErrorMessage 
          message={error || 'Match not found'}
          type="error"
          onRetry={fetchMatchState}
        />
        <button 
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '1rem'
          }}
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  const currentScore = getCurrentScore()
  const targetInfo = getTargetInfo()

  return (
    <div style={{ padding: '1rem', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '2px solid #ddd'
      }}>
        <div>
          <h1 style={{ margin: '0 0 0.5rem 0' }}>
            🏏 {match.teamA?.name} vs {match.teamB?.name}
          </h1>
          <p style={{ margin: '0', color: '#666' }}>
            {match.overs} overs match • {match.venue || 'Venue TBD'} • Inning {matchState.currentInning}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => navigate(`/match/${matchID}/comprehensive-scorecard`)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6f42c1',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            📊 Detailed Scorecard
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

      {/* Match Status */}
      <div style={{ 
        marginBottom: '2rem',
        padding: '1rem',
        backgroundColor: match.status === 'live' ? '#d4edda' : '#f8f9fa',
        border: `1px solid ${match.status === 'live' ? '#c3e6cb' : '#dee2e6'}`,
        borderRadius: '4px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>
              {match.status === 'live' ? '🔴 LIVE' : match.status === 'complete' ? '✅ COMPLETE' : '⏳ PENDING'}
            </h3>
            <p style={{ margin: '0', color: '#666' }}>
              {match.toss?.winner?.name} won the toss and chose to {match.toss?.decision}
            </p>
          </div>
          {updating && (
            <div style={{ color: '#007bff' }}>Updating...</div>
          )}
        </div>
      </div>

      {/* Current Score Display */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '2rem',
        marginBottom: '2rem'
      }}>
        {/* Batting Team Score */}
        <div style={{
          padding: '1.5rem',
          border: '2px solid #007bff',
          borderRadius: '8px',
          backgroundColor: '#f8f9ff'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>
            {matchState.currentBattingTeam?.name} (Batting)
          </h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {currentScore.runs}/{currentScore.wickets}
          </div>
          <div style={{ color: '#666', marginBottom: '1rem' }}>
            {currentScore.overs}.{currentScore.balls} overs
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#28a745' }}>
            Run Rate: {currentScore.overs > 0 ? (currentScore.runs / currentScore.overs).toFixed(2) : '0.00'}
          </div>
        </div>

        {/* Target Info (for second inning) */}
        {targetInfo && (
          <div style={{
            padding: '1.5rem',
            border: '2px solid #dc3545',
            borderRadius: '8px',
            backgroundColor: '#fff5f5'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#dc3545' }}>
              Target: {targetInfo.target}
            </h3>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              Need {targetInfo.remainingRuns} runs
            </div>
            <div style={{ color: '#666', marginBottom: '1rem' }}>
              {targetInfo.remainingOvers} overs remaining
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#dc3545' }}>
              Required RR: {targetInfo.requiredRR}
            </div>
          </div>
        )}
      </div>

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
        {(!matchState.availableBatsmen || matchState.availableBatsmen.length === 0) && (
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
                  const batsman = matchState.availableBatsmen?.find(p => p._id === e.target.value)
                  setSelectedBatsman1(batsman)
                }}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  flex: 1
                }}
              >
                <option value="">Select Striker</option>
                {matchState.availableBatsmen?.map(player => (
                  <option key={player._id} value={player._id}>
                    {player.name} ({player.role})
                  </option>
                )) || <option disabled>No players available - Check if match has playing 11</option>}
              </select>
              <select
                value={selectedBatsman2?._id || ''}
                onChange={(e) => {
                  const batsman = matchState.availableBatsmen?.find(p => p._id === e.target.value)
                  setSelectedBatsman2(batsman)
                }}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  flex: 1
                }}
              >
                <option value="">Select Non-Striker</option>
                {matchState.availableBatsmen?.map(player => (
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
                const bowler = matchState.availableBowlers?.find(p => p._id === e.target.value)
                setSelectedBowler(bowler)
              }}
              style={{
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                width: '100%'
              }}
            >
              <option value="">Select Bowler</option>
              {matchState.availableBowlers?.map(player => (
                <option key={player._id} value={player._id}>
                  {player.name} ({player.role})
                </option>
              )) || <option disabled>No players available</option>}
            </select>
          </div>
        </div>
      </div>

      {/* Scoring Interface */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Live Scoring</h3>
        
        {/* Runs */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Runs</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[0, 1, 2, 3, 4, 6].map(runs => (
              <button
                key={runs}
                onClick={() => handleBallEvent('run', runs)}
                disabled={updating || !selectedBatsman1 || !selectedBowler}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
                }}
              >
                {runs}
              </button>
            ))}
          </div>
        </div>

        {/* Extras */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Extras</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleBallEvent('wide')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#ffc107',
                color: 'black',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Wide
            </button>
            <button
              onClick={() => handleBallEvent('no_ball')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              No Ball
            </button>
            <button
              onClick={() => handleBallEvent('bye', 1)}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Bye
            </button>
            <button
              onClick={() => handleBallEvent('leg_bye', 1)}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#6f42c1',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Leg Bye
            </button>
          </div>
        </div>

        {/* Wickets */}
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0' }}>Wickets</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleWicketClick('bowled')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Bowled
            </button>
            <button
              onClick={() => handleWicketClick('caught')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Caught
            </button>
            <button
              onClick={() => handleWicketClick('lbw')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              LBW
            </button>
            <button
              onClick={() => handleWicketClick('run out')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Run Out
            </button>
            <button
              onClick={() => handleWicketClick('stumped')}
              disabled={updating || !selectedBatsman1 || !selectedBowler}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: updating || !selectedBatsman1 || !selectedBowler ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                opacity: updating || !selectedBatsman1 || !selectedBowler ? 0.6 : 1
              }}
            >
              Stumped
            </button>
          </div>
        </div>
      </div>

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
                Wicket Type: {wicketType}
              </label>
            </div>

            {['caught', 'run out', 'stumped'].includes(wicketType) && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Fielder
                </label>
                <select
                  value={selectedFielder?._id || ''}
                  onChange={(e) => {
                    const fielder = matchState.availableBowlers?.find(p => p._id === e.target.value)
                    setSelectedFielder(fielder)
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                >
                  <option value="">Select Fielder</option>
                  {matchState.availableBowlers?.map(player => (
                    <option key={player._id} value={player._id}>
                      {player.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={confirmWicket}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Confirm Wicket
              </button>
              <button
                onClick={() => setShowWicketModal(false)}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ScoreInterface