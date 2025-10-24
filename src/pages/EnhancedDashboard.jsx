import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const EnhancedDashboard = () => {
  const { user, logout } = useAuth()
  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])
  const [liveMatches, setLiveMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [matchesLoading, setMatchesLoading] = useState(true)
  const [liveMatchesLoading, setLiveMatchesLoading] = useState(true)
  const [error, setError] = useState('')
  const [matchesError, setMatchesError] = useState('')

  useEffect(() => {
    fetchTeams()
    fetchMatches()
    fetchLiveMatches()
    
    // Auto-refresh live matches every 30 seconds
    const interval = setInterval(fetchLiveMatches, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchTeams = async () => {
    try {
      setLoading(true)
      const response = await api.get('/teams')
      if (response.data.success) {
        setTeams(response.data.data.teams)
      }
    } catch (error) {
      setError('Failed to fetch teams')
      console.error('Error fetching teams:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMatches = async () => {
    try {
      setMatchesLoading(true)
      const response = await api.get('/matches')
      if (response.data.success) {
        setMatches(response.data.data.matches || [])
      }
    } catch (error) {
      setMatchesError('Failed to fetch matches')
      console.error('Error fetching matches:', error)
    } finally {
      setMatchesLoading(false)
    }
  }

  const fetchLiveMatches = async () => {
    try {
      const response = await api.get('/matches/live')
      if (response.data.success) {
        setLiveMatches(response.data.data.matches || [])
      }
    } catch (error) {
      console.error('Error fetching live matches:', error)
    } finally {
      setLiveMatchesLoading(false)
    }
  }

  const handleDeleteTeam = async (teamId, teamName) => {
    if (window.confirm(`Are you sure you want to delete "${teamName}"? This will also delete all players in this team.`)) {
      try {
        await api.delete(`/teams/${teamId}`)
        fetchTeams()
      } catch (error) {
        console.error('Error deleting team:', error)
        alert('Failed to delete team. Please try again.')
      }
    }
  }

  const handleDeleteMatch = async (matchId, matchName) => {
    if (window.confirm(`Are you sure you want to delete "${matchName}"?`)) {
      try {
        await api.delete(`/matches/${matchId}`)
        fetchMatches()
      } catch (error) {
        console.error('Error deleting match:', error)
        alert('Failed to delete match. Please try again.')
      }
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

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#007bff', 
        color: 'white', 
        padding: '1rem 2rem',
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <div>
            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem' }}>🏏 ScoreHub</h1>
            <p style={{ margin: '0', opacity: 0.9 }}>Your Cricket Management Platform</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link 
              to="/live"
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#28a745',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🔴 Live Matches
            </Link>
            <span style={{ marginRight: '1rem' }}>Welcome, {user?.email}</span>
            <button 
              onClick={logout}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
        {/* Live Matches Section */}
        {liveMatches.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '1rem' 
            }}>
              <h2 style={{ margin: '0', color: '#28a745' }}>🔴 Live Matches</h2>
              <Link 
                to="/live"
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}
              >
                View All Live
              </Link>
            </div>
            
            <div style={{ display: 'grid', gap: '1rem' }}>
              {liveMatches.slice(0, 3).map(match => (
                <div 
                  key={match._id}
                  style={{
                    padding: '1.5rem',
                    backgroundColor: 'white',
                    border: '2px solid #28a745',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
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
                        to={`/match/${match._id}/score`}
                        style={{
                          padding: '0.75rem 1.5rem',
                          backgroundColor: '#007bff',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '4px'
                        }}
                      >
                        Score
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
          gap: '2rem' 
        }}>
          {/* My Teams Section */}
          <div style={{
            padding: '2rem',
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: 'white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: '0', color: '#007bff' }}>My Teams</h2>
              <Link 
                to="/teams/create"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#007bff',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  fontWeight: 'bold'
                }}
              >
                + New Team
              </Link>
            </div>
            
            {loading ? (
              <LoadingSpinner text="Loading teams..." />
            ) : error ? (
              <ErrorMessage 
                message={error}
                type="error"
                onRetry={fetchTeams}
              />
            ) : teams.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <p style={{ margin: '0 0 1rem 0', color: '#666' }}>No teams created yet.</p>
                <Link 
                  to="/teams/create"
                  style={{
                    display: 'inline-block',
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#28a745',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '6px',
                    fontWeight: 'bold'
                  }}
                >
                  Create Your First Team
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {teams.map(team => (
                  <div 
                    key={team._id}
                    style={{
                      padding: '1.5rem',
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #dee2e6',
                      borderRadius: '6px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#007bff' }}>{team.name}</h3>
                      <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                        {team.roster?.length || 0} players • {team.teamStats?.matchesPlayed || 0} matches
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteTeam(team._id, team.name)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Matches Section */}
          <div style={{
            padding: '2rem',
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: 'white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: '0', color: '#007bff' }}>My Matches</h2>
              <Link 
                to="/match/create"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  fontWeight: 'bold'
                }}
              >
                + New Match
              </Link>
            </div>
            
            {matchesLoading ? (
              <LoadingSpinner text="Loading matches..." />
            ) : matchesError ? (
              <ErrorMessage 
                message={matchesError}
                type="error"
                onRetry={fetchMatches}
              />
            ) : matches.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <p style={{ margin: '0 0 1rem 0', color: '#666' }}>No matches created yet.</p>
                <Link 
                  to="/match/create"
                  style={{
                    display: 'inline-block',
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#28a745',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '6px',
                    fontWeight: 'bold'
                  }}
                >
                  Create Your First Match
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {matches.slice(0, 5).map(match => (
                  <div 
                    key={match._id}
                    style={{
                      padding: '1.5rem',
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #dee2e6',
                      borderRadius: '6px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 0.5rem 0' }}>
                          {match.teamA?.name} vs {match.teamB?.name}
                        </h3>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>
                          {match.overs} overs • {match.venue || 'No venue'} • {match.status}
                        </p>
                        {match.scorecard && (
                          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.9rem' }}>
                            <span><strong>{match.teamA?.name}:</strong> {formatScore(match.scorecard, 'teamA')}</span>
                            <span><strong>{match.teamB?.name}:</strong> {formatScore(match.scorecard, 'teamB')}</span>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteMatch(match._id, `${match.teamA?.name} vs ${match.teamB?.name}`)}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.8rem'
                        }}
                      >
                        ×
                      </button>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Link 
                        to={`/match/${match._id}/score`}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: match.status === 'live' ? '#28a745' : '#007bff',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      >
                        {match.status === 'live' ? '🔴 Score Live' : 'View Scorecard'}
                      </Link>
                {match.status === 'live' && (
                  <Link 
                    to={`/match/${match._id}/score`}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#fd7e14',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '4px',
                      fontSize: '0.9rem'
                    }}
                  >
                    🏏 Live Scoring
                  </Link>
                )}
                      <Link 
                        to={`/match/${match._id}/comprehensive-scorecard`}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#6f42c1',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      >
                        📊 Detailed Scorecard
                      </Link>
                      {match.status === 'live' && (
                        <Link 
                          to={`/match/${match._id}/professional-stats`}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#17a2b8',
                            color: 'white',
                            textDecoration: 'none',
                            borderRadius: '4px',
                            fontSize: '0.9rem'
                          }}
                        >
                          📈 Professional Stats
                        </Link>
                      )}
                      <Link 
                        to={`/match/${match._id}/edit`}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#6c757d',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
                
                {matches.length > 5 && (
                  <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                      And {matches.length - 5} more matches...
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>Quick Actions</h3>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link 
              to="/match/create"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#28a745',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🏏 Create Match
            </Link>
            <Link 
              to="/teams/create"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#007bff',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              👥 Create Team
            </Link>
            <Link 
              to="/tournaments"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#6f42c1',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🏆 Tournaments
            </Link>
            <Link 
              to="/analytics"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#17a2b8',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              📊 Analytics
            </Link>
            <Link 
              to="/user-management"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#fd7e14',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              👥 User Management
            </Link>
            <Link 
              to="/team-analytics"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#20c997',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              📈 Team Analytics
            </Link>
            <Link 
              to="/match-analytics"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#e83e8c',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🏏 Match Analytics
            </Link>
            <Link
              to="/live"
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#dc3545',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🔴 Live Matches
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnhancedDashboard

