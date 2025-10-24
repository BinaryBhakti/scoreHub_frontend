import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const PublicLiveScore = () => {
  const { matchID } = useParams()
  const navigate = useNavigate()
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Use Server-Sent Events for real-time updates
    const eventSource = new EventSource(`/api/matches/${matchID}/live`)
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.success) {
          setMatch(data.data.match)
          setLoading(false)
        }
      } catch (err) {
        console.error('SSE parsing error:', err)
      }
    }

    eventSource.onerror = (err) => {
      console.error('SSE error:', err)
      setError('Connection lost. Trying to reconnect...')
      // Fallback to regular API calls
      fetchMatch()
    }

    return () => eventSource.close()
  }, [matchID])

  const fetchMatch = async () => {
    try {
      const response = await fetch(`/api/matches/${matchID}`)
      const data = await response.json()
      if (data.success) {
        setMatch(data.data.match)
      } else {
        setError('Match not found')
      }
    } catch (err) {
      setError('Failed to load match')
    } finally {
      setLoading(false)
    }
  }

  const formatScore = (scorecard, team) => {
    if (!scorecard || !scorecard[team]) return { runs: 0, wickets: 0, overs: 0, balls: 0 }
    return scorecard[team]
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading live match..." />
      </div>
    )
  }

  if (error || !match) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        flexDirection: 'column'
      }}>
        <ErrorMessage 
          message={error || 'Match not found'}
          type="error"
        />
        <button 
          onClick={() => navigate('/live')}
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
          Back to Live Matches
        </button>
      </div>
    )
  }

  const currentScorecard = match.scorecard || {
    teamA: { runs: 0, wickets: 0, overs: 0, balls: 0 },
    teamB: { runs: 0, wickets: 0, overs: 0, balls: 0 },
    currentBattingTeam: 'teamA'
  }

  const battingTeam = currentScorecard.currentBattingTeam || 'teamA'
  const bowlingTeam = battingTeam === 'teamA' ? 'teamB' : 'teamA'
  const battingScore = formatScore(currentScorecard, battingTeam)
  const bowlingScore = formatScore(currentScorecard, bowlingTeam)

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '2rem',
        padding: '1rem',
        backgroundColor: '#28a745',
        color: 'white',
        borderRadius: '8px'
      }}>
        <h1 style={{ margin: '0 0 0.5rem 0' }}>
          🔴 LIVE: {match.teamA?.name} vs {match.teamB?.name}
        </h1>
        <p style={{ margin: '0' }}>
          {match.overs} overs match • {match.venue || 'Venue TBD'}
        </p>
      </div>

      {/* Live Score Display */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        {/* Batting Team */}
        <div style={{ 
          padding: '1.5rem',
          backgroundColor: '#f8fff9',
          border: '2px solid #28a745',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>
            {battingTeam === 'teamA' ? match.teamA?.name : match.teamB?.name}
          </h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {battingScore.runs}/{battingScore.wickets}
          </div>
          <div style={{ color: '#666' }}>
            Overs: {battingScore.overs}.{battingScore.balls}
          </div>
        </div>

        {/* Bowling Team */}
        <div style={{ 
          padding: '1.5rem',
          backgroundColor: '#f8f9ff',
          border: '2px solid #007bff',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>
            {bowlingTeam === 'teamA' ? match.teamA?.name : match.teamB?.name}
          </h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {bowlingScore.runs}/{bowlingScore.wickets}
          </div>
          <div style={{ color: '#666' }}>
            Overs: {bowlingScore.overs}.{bowlingScore.balls}
          </div>
        </div>
      </div>

      {/* Match Status */}
      <div style={{ 
        textAlign: 'center',
        padding: '1rem',
        backgroundColor: '#e9ecef',
        borderRadius: '4px',
        marginBottom: '2rem'
      }}>
        <strong>Status:</strong> {match.status.toUpperCase()} • 
        <strong> Current Inning:</strong> {battingTeam === 'teamA' ? '1st' : '2nd'}
      </div>

      {/* Auto-refresh indicator */}
      <div style={{ 
        textAlign: 'center',
        color: '#28a745',
        fontSize: '0.9rem',
        marginBottom: '1rem'
      }}>
        🔄 Live updates enabled
      </div>

      {/* Navigation */}
      <div style={{ textAlign: 'center' }}>
        <button 
          onClick={() => navigate('/live')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '1rem'
          }}
        >
          Back to Live Matches
        </button>
        <button 
          onClick={() => navigate(`/match/${matchID}/scorecard`)}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          View Scorecard
        </button>
      </div>
    </div>
  )
}

export default PublicLiveScore

