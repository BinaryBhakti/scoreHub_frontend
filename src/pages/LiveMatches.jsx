import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'

const LiveMatches = () => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchLiveMatches()
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchLiveMatches, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchLiveMatches = async () => {
    try {
      const response = await api.get('/matches/live')
      if (response.data.success) {
        setMatches(response.data.data.matches)
      }
    } catch (error) {
      setError('Failed to fetch live matches')
      console.error('Error fetching live matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatScore = (scorecard, team) => {
    if (!scorecard || !scorecard[team]) return '0/0'
    const teamData = scorecard[team]
    return `${teamData.runs || 0}/${teamData.wickets || 0}`
  }

  const formatOvers = (scorecard, team) => {
    if (!scorecard || !scorecard[team]) return '0.0'
    const teamData = scorecard[team]
    return `${teamData.overs || 0}.${teamData.balls || 0}`
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading live matches..." />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#007bff', 
        color: 'white', 
        padding: '2rem',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem' }}>
          🏏 Live Cricket Matches
        </h1>
        <p style={{ margin: '0', fontSize: '1.2rem', opacity: 0.9 }}>
          Follow live scores and updates from ongoing matches
        </p>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>

      {error && (
        <div style={{ 
          padding: '1rem', 
          backgroundColor: '#f8d7da', 
          color: '#721c24',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {matches.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏏</div>
          <h3 style={{ margin: '0 0 1rem 0', color: '#666' }}>No live matches at the moment</h3>
          <p style={{ margin: '0', color: '#999' }}>Check back later for live cricket action!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {matches.map(match => (
            <div 
              key={match._id}
              style={{
                padding: '2rem',
                backgroundColor: 'white',
                border: '2px solid #28a745',
                borderRadius: '12px',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Live indicator */}
              <div className="live-pulse" style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                backgroundColor: '#dc3545',
                color: 'white',
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 'bold'
              }}>
                🔴 LIVE
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#28a745' }}>
                    🔴 LIVE: {match.teamA?.name} vs {match.teamB?.name}
                  </h3>
                  <p style={{ margin: '0 0 1rem 0', color: '#666' }}>
                    {match.overs} overs • {match.venue || 'Venue TBD'}
                  </p>
                  
                  {match.scorecard && (
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                      <div>
                        <strong>{match.teamA?.name}:</strong> {formatScore(match.scorecard, 'teamA')} 
                        <span style={{ color: '#666' }}> ({formatOvers(match.scorecard, 'teamA')} ov)</span>
                      </div>
                      <div>
                        <strong>{match.teamB?.name}:</strong> {formatScore(match.scorecard, 'teamB')} 
                        <span style={{ color: '#666' }}> ({formatOvers(match.scorecard, 'teamB')} ov)</span>
                      </div>
                    </div>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <Link 
                    to={`/match/${match._id}/live`}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#28a745',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '4px',
                      fontWeight: 'bold'
                    }}
                  >
                    Watch Live
                  </Link>
                  <Link 
                    to={`/match/${match._id}/scorecard`}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#007bff',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '4px'
                    }}
                  >
                    Scorecard
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}

export default LiveMatches
