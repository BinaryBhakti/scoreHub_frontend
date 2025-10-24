import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const TournamentDetails = () => {
  const { tournamentId } = useParams()
  const navigate = useNavigate()
  
  const [tournament, setTournament] = useState(null)
  const [matches, setMatches] = useState([])
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchTournamentData()
  }, [tournamentId])

  const fetchTournamentData = async () => {
    try {
      setLoading(true)
      const [tournamentResponse, matchesResponse, teamsResponse] = await Promise.all([
        api.get(`/tournaments/${tournamentId}`),
        api.get(`/tournaments/${tournamentId}/matches`),
        api.get(`/tournaments/${tournamentId}/teams`)
      ])

      if (tournamentResponse.data.success) {
        setTournament(tournamentResponse.data.data.tournament)
      }
      if (matchesResponse.data.success) {
        setMatches(matchesResponse.data.data.matches)
      }
      if (teamsResponse.data.success) {
        setTeams(teamsResponse.data.data.teams)
      }
    } catch (error) {
      setError('Failed to fetch tournament data')
      console.error('Error fetching tournament data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return '#ffc107'
      case 'live': return '#28a745'
      case 'completed': return '#6c757d'
      default: return '#007bff'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'upcoming': return '⏳'
      case 'live': return '🔴'
      case 'completed': return '✅'
      default: return '📋'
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
        <LoadingSpinner size="large" text="Loading tournament details..." />
      </div>
    )
  }

  if (error || !tournament) {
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
          message={error || 'Tournament not found'}
          type="error"
          onRetry={fetchTournamentData}
        />
        <button 
          onClick={() => navigate('/tournaments')}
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
          Back to Tournaments
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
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
          <h1 style={{ margin: '0 0 0.5rem 0' }}>🏆 {tournament.name}</h1>
          <p style={{ margin: '0', color: '#666' }}>
            {tournament.format.replace('_', ' ').toUpperCase()} • {teams.length} teams • {matches.length} matches
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={() => navigate('/tournaments')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Back to Tournaments
          </button>
          <button 
            onClick={() => navigate(`/tournaments/${tournamentId}/edit`)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Edit Tournament
          </button>
        </div>
      </div>

      {/* Tournament Status */}
      <div style={{ 
        marginBottom: '2rem',
        padding: '1rem',
        backgroundColor: getStatusColor(tournament.status) === '#28a745' ? '#d4edda' : 
                     getStatusColor(tournament.status) === '#ffc107' ? '#fff3cd' : '#f8f9fa',
        border: `1px solid ${getStatusColor(tournament.status) === '#28a745' ? '#c3e6cb' : 
                              getStatusColor(tournament.status) === '#ffc107' ? '#ffeaa7' : '#dee2e6'}`,
        borderRadius: '6px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>
              {getStatusIcon(tournament.status)} {tournament.status.toUpperCase()}
            </h3>
            <p style={{ margin: '0', color: '#666' }}>
              {tournament.schedule?.startDate && new Date(tournament.schedule.startDate).toLocaleDateString()} - 
              {tournament.schedule?.endDate && new Date(tournament.schedule.endDate).toLocaleDateString()}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0', fontSize: '1.2rem', fontWeight: 'bold' }}>
              {matches.filter(m => m.status === 'completed').length} / {matches.length}
            </p>
            <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Matches Completed</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        marginBottom: '2rem',
        borderBottom: '1px solid #ddd'
      }}>
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'matches', label: 'Matches' },
          { id: 'teams', label: 'Teams' },
          { id: 'leaderboard', label: 'Leaderboard' },
          { id: 'fixtures', label: 'Fixtures' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: activeTab === tab.id ? '#007bff' : 'transparent',
              color: activeTab === tab.id ? 'white' : '#007bff',
              border: '1px solid #007bff',
              borderRadius: '4px 4px 0 0',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {/* Tournament Info */}
            <div style={{
              padding: '1.5rem',
              backgroundColor: '#f8f9fa',
              border: '1px solid #dee2e6',
              borderRadius: '8px'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>Tournament Information</h3>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <p><strong>Format:</strong> {tournament.format.replace('_', ' ').toUpperCase()}</p>
                <p><strong>Teams:</strong> {teams.length}</p>
                <p><strong>Matches:</strong> {matches.length}</p>
                <p><strong>Overs per Match:</strong> {tournament.settings?.oversPerMatch || 'N/A'}</p>
                <p><strong>Points for Win:</strong> {tournament.settings?.pointsForWin || 'N/A'}</p>
                <p><strong>Venues:</strong> {tournament.venues?.length || 0}</p>
              </div>
            </div>

            {/* Recent Matches */}
            <div style={{
              padding: '1.5rem',
              backgroundColor: '#f8f9fa',
              border: '1px solid #dee2e6',
              borderRadius: '8px'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>Recent Matches</h3>
              {matches.slice(0, 3).map(match => (
                <div 
                  key={match._id}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'white',
                    border: '1px solid #dee2e6',
                    borderRadius: '4px',
                    marginBottom: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ margin: '0', fontWeight: 'bold' }}>
                        {match.teamA?.name} vs {match.teamB?.name}
                      </p>
                      <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                        {match.venue} • {match.overs} overs
                      </p>
                    </div>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      backgroundColor: getStatusColor(match.status),
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '0.8rem'
                    }}>
                      {getStatusIcon(match.status)} {match.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          {tournament.description && (
            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ margin: '0 0 1rem 0' }}>Description</h3>
              <div style={{
                padding: '1.5rem',
                backgroundColor: '#f8f9fa',
                border: '1px solid #dee2e6',
                borderRadius: '8px'
              }}>
                <p style={{ margin: '0', lineHeight: '1.6' }}>{tournament.description}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Matches Tab */}
      {activeTab === 'matches' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: '0' }}>Tournament Matches</h3>
            <button 
              onClick={() => navigate(`/tournaments/${tournamentId}/matches/create`)}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              + Add Match
            </button>
          </div>
          
          {matches.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏏</div>
              <h3 style={{ margin: '0 0 1rem 0', color: '#666' }}>No matches yet</h3>
              <p style={{ margin: '0 0 2rem 0', color: '#666' }}>
                Add matches to this tournament to start tracking results
              </p>
              <button 
                onClick={() => navigate(`/tournaments/${tournamentId}/matches/create`)}
                style={{
                  padding: '1rem 2rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Add First Match
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {matches.map(match => (
                <div 
                  key={match._id}
                  style={{
                    padding: '1.5rem',
                    backgroundColor: 'white',
                    border: '1px solid #dee2e6',
                    borderRadius: '6px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 0.5rem 0' }}>
                        {match.teamA?.name} vs {match.teamB?.name}
                      </h4>
                      <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                        {match.venue} • {match.overs} overs • {new Date(match.createdAt).toLocaleDateString()}
                      </p>
                      {match.scorecard && (
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem' }}>
                          <span><strong>{match.teamA?.name}:</strong> {match.scorecard.teamA?.runs || 0}/{match.scorecard.teamA?.wickets || 0}</span>
                          <span><strong>{match.teamB?.name}:</strong> {match.scorecard.teamB?.runs || 0}/{match.scorecard.teamB?.wickets || 0}</span>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: getStatusColor(match.status),
                        color: 'white',
                        borderRadius: '4px',
                        fontSize: '0.9rem',
                        fontWeight: 'bold'
                      }}>
                        {getStatusIcon(match.status)} {match.status}
                      </span>
                      <button
                        onClick={() => navigate(`/match/${match._id}/score`)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: match.status === 'live' ? '#28a745' : '#007bff',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.9rem'
                        }}
                      >
                        {match.status === 'live' ? 'Score Live' : 'View'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Teams Tab */}
      {activeTab === 'teams' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Participating Teams</h3>
          {teams.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
              <h3 style={{ margin: '0 0 1rem 0', color: '#666' }}>No teams added</h3>
              <p style={{ margin: '0', color: '#666' }}>
                Add teams to this tournament to start organizing matches
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              {teams.map(team => (
                <div 
                  key={team._id}
                  style={{
                    padding: '1.5rem',
                    backgroundColor: 'white',
                    border: '1px solid #dee2e6',
                    borderRadius: '6px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  <h4 style={{ margin: '0 0 0.5rem 0', color: '#007bff' }}>{team.name}</h4>
                  <p style={{ margin: '0 0 1rem 0', color: '#666' }}>
                    {team.roster?.length || 0} players
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => navigate(`/team/${team._id}/management`)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      Manage
                    </button>
                    <button
                      onClick={() => navigate(`/team/${team._id}/stats`)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      Stats
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Tournament Leaderboard</h3>
          <div style={{ 
            padding: '1rem',
            backgroundColor: '#f8f9fa',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <p style={{ margin: '0', color: '#666' }}>
              Leaderboard feature coming soon! This will show team standings, points, and NRR.
            </p>
          </div>
        </div>
      )}

      {/* Fixtures Tab */}
      {activeTab === 'fixtures' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: '0' }}>Tournament Fixtures</h3>
            <button 
              onClick={() => navigate(`/tournaments/${tournamentId}/generate-fixtures`)}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Generate Fixtures
            </button>
          </div>
          <div style={{ 
            padding: '1rem',
            backgroundColor: '#f8f9fa',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <p style={{ margin: '0', color: '#666' }}>
              Fixtures feature coming soon! This will show the tournament schedule and match fixtures.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default TournamentDetails
