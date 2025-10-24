import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const TournamentList = () => {
  const { user } = useAuth()
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTournaments()
  }, [])

  const fetchTournaments = async () => {
    try {
      setLoading(true)
      const response = await api.get('/tournaments')
      if (response.data.success) {
        setTournaments(response.data.data.tournaments)
      }
    } catch (error) {
      setError('Failed to fetch tournaments')
      console.error('Error fetching tournaments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTournament = async (tournamentId, tournamentName) => {
    if (window.confirm(`Are you sure you want to delete "${tournamentName}"? This will also delete all matches in this tournament.`)) {
      try {
        await api.delete(`/tournaments/${tournamentId}`)
        fetchTournaments()
      } catch (error) {
        console.error('Error deleting tournament:', error)
        alert('Failed to delete tournament. Please try again.')
      }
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
          <h1 style={{ margin: '0 0 0.5rem 0' }}>🏆 Tournaments</h1>
          <p style={{ margin: '0', color: '#666' }}>
            Manage your cricket tournaments and competitions
          </p>
        </div>
        <Link 
          to="/tournaments/create"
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
          + Create Tournament
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading tournaments..." />
      ) : error ? (
        <ErrorMessage 
          message={error}
          type="error"
          onRetry={fetchTournaments}
        />
      ) : tournaments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏆</div>
          <h3 style={{ margin: '0 0 1rem 0', color: '#666' }}>No tournaments yet</h3>
          <p style={{ margin: '0 0 2rem 0', color: '#666' }}>
            Create your first tournament to start organizing cricket competitions
          </p>
          <Link 
            to="/tournaments/create"
            style={{
              display: 'inline-block',
              padding: '1rem 2rem',
              backgroundColor: '#28a745',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: 'bold'
            }}
          >
            Create Your First Tournament
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {tournaments.map(tournament => (
            <div 
              key={tournament._id}
              style={{
                padding: '2rem',
                backgroundColor: 'white',
                border: '1px solid #dee2e6',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                position: 'relative'
              }}
            >
              {/* Tournament Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#007bff' }}>
                    {tournament.name}
                  </h3>
                  <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                    {tournament.format} • {tournament.teams?.length || 0} teams
                  </p>
                  <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                    {tournament.schedule?.startDate && new Date(tournament.schedule.startDate).toLocaleDateString()} - 
                    {tournament.schedule?.endDate && new Date(tournament.schedule.endDate).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    backgroundColor: getStatusColor(tournament.status),
                    color: 'white',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}>
                    {getStatusIcon(tournament.status)} {tournament.status.toUpperCase()}
                  </span>
                  <button
                    onClick={() => handleDeleteTournament(tournament._id, tournament.name)}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Tournament Description */}
              {tournament.description && (
                <p style={{ margin: '0 0 1rem 0', color: '#666' }}>
                  {tournament.description}
                </p>
              )}

              {/* Tournament Stats */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                gap: '1rem',
                marginBottom: '1.5rem',
                padding: '1rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '6px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Teams</p>
                  <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold', color: '#007bff' }}>
                    {tournament.teams?.length || 0}
                  </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Matches</p>
                  <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold', color: '#28a745' }}>
                    {tournament.matches?.length || 0}
                  </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Format</p>
                  <p style={{ margin: '0', fontSize: '1.2rem', fontWeight: 'bold', color: '#6c757d' }}>
                    {tournament.format?.replace('_', ' ').toUpperCase()}
                  </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Overs</p>
                  <p style={{ margin: '0', fontSize: '1.2rem', fontWeight: 'bold', color: '#dc3545' }}>
                    {tournament.settings?.oversPerMatch || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link 
                  to={`/tournaments/${tournament._id}`}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#007bff',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}
                >
                  View Details
                </Link>
                <Link 
                  to={`/tournaments/${tournament._id}/leaderboard`}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#28a745',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}
                >
                  Leaderboard
                </Link>
                <Link 
                  to={`/tournaments/${tournament._id}/fixtures`}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#ffc107',
                    color: 'black',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}
                >
                  Fixtures
                </Link>
                <Link 
                  to={`/tournaments/${tournament._id}/edit`}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}
                >
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TournamentList
