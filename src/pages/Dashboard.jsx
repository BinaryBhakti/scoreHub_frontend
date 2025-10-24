import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [matchesLoading, setMatchesLoading] = useState(true)
  const [error, setError] = useState('')
  const [matchesError, setMatchesError] = useState('')

  useEffect(() => {
    fetchTeams()
    fetchMatches()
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

  const handleDeleteTeam = async (teamId, teamName) => {
    if (window.confirm(`Are you sure you want to delete "${teamName}"? This will also delete all players in this team.`)) {
      try {
        await api.delete(`/teams/${teamId}`)
        // Refresh teams list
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
        // Refresh matches list
        fetchMatches()
      } catch (error) {
        console.error('Error deleting match:', error)
        alert('Failed to delete match. Please try again.')
      }
    }
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #ddd'
      }}>
        <h1>ScoreHub Dashboard</h1>
        <div>
          <Link 
            to="/live"
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#28a745',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontSize: '0.9rem',
              marginRight: '1rem'
            }}
          >
            🏏 Live Matches
          </Link>
          <span style={{ marginRight: '1rem' }}>Welcome, {user?.email}</span>
          <button 
            onClick={logout}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '2rem' 
      }}>
        {/* My Teams Section */}
        <div style={{
          padding: '2rem',
          border: '1px solid #ddd',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>My Teams</h2>
            <Link 
              to="/teams/create"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#007bff',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                fontSize: '0.9rem'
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
            <div>
              <p>No teams created yet.</p>
              <Link 
                to="/teams/create"
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '4px',
                  marginTop: '0.5rem'
                }}
              >
                Create Your First Team
              </Link>
            </div>
          ) : (
                  <div>
                    {teams.map(team => (
                      <div 
                        key={team._id}
                        style={{
                          padding: '1rem',
                          marginBottom: '0.5rem',
                          backgroundColor: 'white',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <h3 style={{ margin: '0 0 0.5rem 0' }}>{team.name}</h3>
                          <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                            {team.roster?.length || 0} players
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteTeam(team._id, team.name)}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                          title="Delete team"
                        >
                          ×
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
          backgroundColor: '#f9f9f9'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>My Matches</h2>
            <Link 
              to="/match/create"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#007bff',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                fontSize: '0.9rem'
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
            <div>
              <p>No matches created yet.</p>
              <Link 
                to="/match/create"
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '4px',
                  marginTop: '0.5rem'
                }}
              >
                Create Your First Match
              </Link>
            </div>
          ) : (
                  <div>
                    {matches.map(match => (
                      <div 
                        key={match._id}
                        style={{
                          padding: '1rem',
                          marginBottom: '0.5rem',
                          backgroundColor: 'white',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <h3 style={{ margin: '0 0 0.5rem 0' }}>
                            {match.teamA?.teamName} vs {match.teamB?.teamName}
                          </h3>
                          <p style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>
                            {match.overs} overs • {match.venue || 'No venue'} • {match.status}
                          </p>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {match.status === 'pending' && (
                              <Link 
                                to={`/match/${match._id}/edit`}
                                style={{
                                  padding: '0.25rem 0.5rem',
                                  backgroundColor: '#ffc107',
                                  color: 'black',
                                  textDecoration: 'none',
                                  borderRadius: '3px',
                                  fontSize: '0.8rem'
                                }}
                              >
                                Edit
                              </Link>
                            )}
                            <Link 
                              to={`/match/${match._id}/score`}
                              style={{
                                padding: '0.25rem 0.5rem',
                                backgroundColor: '#28a745',
                                color: 'white',
                                textDecoration: 'none',
                                borderRadius: '3px',
                                fontSize: '0.8rem'
                              }}
                            >
                              Score
                            </Link>
                            <Link 
                              to={`/match/${match._id}/scorecard`}
                              style={{
                                padding: '0.25rem 0.5rem',
                                backgroundColor: '#17a2b8',
                                color: 'white',
                                textDecoration: 'none',
                                borderRadius: '3px',
                                fontSize: '0.8rem'
                              }}
                            >
                              Scorecard
                            </Link>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteMatch(match._id, `${match.teamA?.teamName} vs ${match.teamB?.teamName}`)}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            marginLeft: '1rem'
                          }}
                          title="Delete match"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
          )}
        </div>

        {/* Quick Actions Section */}
        <div style={{
          padding: '2rem',
          border: '1px solid #ddd',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9'
        }}>
          <h2>Quick Actions</h2>
          <p>Start a new team or match</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <Link 
              to="/teams/create"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#17a2b8',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                textAlign: 'center'
              }}
            >
              Create New Team
            </Link>
            <Link 
              to="/match/create"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#ffc107',
                color: 'black',
                textDecoration: 'none',
                borderRadius: '4px',
                textAlign: 'center'
              }}
            >
              Create New Match
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
