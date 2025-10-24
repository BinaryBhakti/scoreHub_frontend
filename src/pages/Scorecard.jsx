import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const Scorecard = () => {
  const { matchID } = useParams()
  const navigate = useNavigate()
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMatch()
  }, [matchID])

  const fetchMatch = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/matches/${matchID}`)
      if (response.data.success) {
        setMatch(response.data.data.match)
      } else {
        setError(response.data.message || 'Failed to fetch match data.')
      }
    } catch (err) {
      setError('Failed to load scorecard. Please check the ID and try again.')
      console.error('Error fetching scorecard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatOvers = (overs, balls) => {
    return `${overs}.${balls}`
  }

  const getMatchResult = () => {
    if (!match || match.status !== 'complete') return null
    
    const firstInning = match.innings1
    const secondInning = match.innings2
    
    if (!firstInning || !secondInning) return null
    
    const firstScore = firstInning.score || 0
    const secondScore = secondInning.score || 0
    
    if (firstScore > secondScore) {
      return `${match.teamA.name} won by ${firstScore - secondScore} runs`
    } else if (secondScore > firstScore) {
      return `${match.teamB.name} won by ${secondScore - firstScore} runs`
    } else {
      return 'Match tied'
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
        <LoadingSpinner size="large" text="Loading scorecard..." />
      </div>
    )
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
    )
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '2px solid #ddd'
      }}>
        <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem' }}>
          {match.teamA.teamName} vs {match.teamB.teamName}
        </h1>
        <p style={{ margin: '0', color: '#666', fontSize: '1.1rem' }}>
          {match.overs} overs match • {match.venue || 'Venue TBD'} • {match.status.toUpperCase()}
        </p>
        {getMatchResult() && (
          <p style={{ margin: '0.5rem 0 0 0', color: '#28a745', fontSize: '1.2rem', fontWeight: 'bold' }}>
            {getMatchResult()}
          </p>
        )}
      </div>

      {/* Match Summary */}
      <div style={{ 
        marginBottom: '2rem',
        padding: '1rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ margin: '0 0 1rem 0' }}>Match Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <strong>Toss Winner:</strong> {match.tossWinner?.teamName || 'Not decided'}
          </div>
          <div>
            <strong>Toss Decision:</strong> {match.tossDecision || 'Not decided'}
          </div>
          <div>
            <strong>Match Status:</strong> {match.status}
          </div>
          <div>
            <strong>Overs:</strong> {match.overs}
          </div>
        </div>
      </div>

      {/* Scorecard Display */}
      {match.scorecard && (
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Live Scorecard</h2>
          
          {/* Team A Score */}
          <div style={{ 
            marginBottom: '1rem',
            padding: '1rem',
            border: '1px solid #007bff',
            borderRadius: '8px',
            backgroundColor: '#f8f9ff'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#007bff' }}>
              {match.teamA.name} - {match.scorecard.teamA?.runs || 0}/{match.scorecard.teamA?.wickets || 0}
            </h3>
            <p style={{ margin: '0', color: '#666' }}>
              Overs: {formatOvers(match.scorecard.teamA?.overs || 0, match.scorecard.teamA?.balls || 0)}
            </p>
          </div>

          {/* Team B Score */}
          <div style={{ 
            marginBottom: '1rem',
            padding: '1rem',
            border: '1px solid #28a745',
            borderRadius: '8px',
            backgroundColor: '#f8fff9'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#28a745' }}>
              {match.teamB.name} - {match.scorecard.teamB?.runs || 0}/{match.scorecard.teamB?.wickets || 0}
            </h3>
            <p style={{ margin: '0', color: '#666' }}>
              Overs: {formatOvers(match.scorecard.teamB?.overs || 0, match.scorecard.teamB?.balls || 0)}
            </p>
          </div>
        </div>
      )}

      {/* Ball by Ball Commentary */}
      {match.ballByBall && match.ballByBall.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Recent Balls</h3>
          <div style={{ 
            maxHeight: '300px', 
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '1rem'
          }}>
            {match.ballByBall.slice(-20).reverse().map((ball, index) => (
              <div key={index} style={{ 
                padding: '0.5rem 0',
                borderBottom: index < match.ballByBall.slice(-20).length - 1 ? '1px solid #eee' : 'none'
              }}>
                <span style={{ fontWeight: 'bold' }}>{ball.over}.{ball.ball}</span> - 
                {ball.event === 'run' && ` ${ball.value} run${ball.value > 1 ? 's' : ''}`}
                {ball.event === 'wicket' && ' WICKET!'}
                {ball.event === 'wide' && ' Wide'}
                {ball.event === 'no_ball' && ' No Ball'}
                {ball.event === 'bye' && ` ${ball.value} bye${ball.value > 1 ? 's' : ''}`}
                {ball.event === 'leg_bye' && ` ${ball.value} leg bye${ball.value > 1 ? 's' : ''}`}
                <span style={{ color: '#666', fontSize: '0.9rem', marginLeft: '1rem' }}>
                  {new Date(ball.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '2rem',
        padding: '1rem',
        borderTop: '1px solid #ddd'
      }}>
        <button 
          onClick={() => navigate('/dashboard')} 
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
          Back to Dashboard
        </button>
        {match.status === 'live' && (
          <button 
            onClick={() => navigate(`/match/${matchID}/score`)} 
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Live Scoring
          </button>
        )}
      </div>
    </div>
  )
}

export default Scorecard