import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const PlayerStats = () => {
  const { playerId } = useParams()
  const [player, setPlayer] = useState(null)
  const [stats, setStats] = useState(null)
  const [recentMatches, setRecentMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchPlayerStats()
  }, [playerId])

  const fetchPlayerStats = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/player-stats/${playerId}`)
      
      if (response.data.success) {
        setPlayer(response.data.data.player)
        setStats(response.data.data.stats)
        setRecentMatches(response.data.data.recentMatches)
      }
    } catch (error) {
      setError('Failed to fetch player statistics')
      console.error('Error fetching player stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatStat = (value, type = 'number') => {
    if (type === 'average') {
      return value ? value.toFixed(2) : '0.00'
    }
    if (type === 'strikeRate') {
      return value ? value.toFixed(1) : '0.0'
    }
    return value || 0
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading player statistics..." />
      </div>
    )
  }

  if (error || !player) {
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
          message={error || 'Player not found'}
          type="error"
          onRetry={fetchPlayerStats}
        />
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
          <h1 style={{ margin: '0 0 0.5rem 0' }}>{player.name}</h1>
          <p style={{ margin: '0', color: '#666' }}>
            {player.role} • {stats.matches} matches
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: '0', color: '#666' }}>
            {player.owner?.profile.firstName} {player.owner?.profile.lastName}
          </p>
          <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
            {player.owner?.email}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        marginBottom: '2rem',
        borderBottom: '1px solid #ddd'
      }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: activeTab === 'overview' ? '#007bff' : 'transparent',
            color: activeTab === 'overview' ? 'white' : '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('batting')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: activeTab === 'batting' ? '#007bff' : 'transparent',
            color: activeTab === 'batting' ? 'white' : '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          Batting Stats
        </button>
        <button
          onClick={() => setActiveTab('bowling')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: activeTab === 'bowling' ? '#007bff' : 'transparent',
            color: activeTab === 'bowling' ? 'white' : '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          Bowling Stats
        </button>
        <button
          onClick={() => setActiveTab('matches')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: activeTab === 'matches' ? '#007bff' : 'transparent',
            color: activeTab === 'matches' ? 'white' : '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          Recent Matches
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {/* Batting Summary */}
          <div style={{
            padding: '1.5rem',
            backgroundColor: '#f8f9fa',
            border: '1px solid #dee2e6',
            borderRadius: '8px'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>Batting Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Runs</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.batting.runs)}
                </p>
              </div>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Average</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.batting.average, 'average')}
                </p>
              </div>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Strike Rate</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.batting.strikeRate, 'strikeRate')}
                </p>
              </div>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Highest Score</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.batting.highestScore)}
                </p>
              </div>
            </div>
          </div>

          {/* Bowling Summary */}
          <div style={{
            padding: '1.5rem',
            backgroundColor: '#f8f9fa',
            border: '1px solid #dee2e6',
            borderRadius: '8px'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#dc3545' }}>Bowling Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Wickets</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.bowling.wickets)}
                </p>
              </div>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Average</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.bowling.average, 'average')}
                </p>
              </div>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Economy</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.bowling.economy, 'strikeRate')}
                </p>
              </div>
              <div>
                <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>5-Wicket Hauls</p>
                <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {formatStat(stats.bowling.fiveWicketHauls)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Batting Stats Tab */}
      {activeTab === 'batting' && (
        <div style={{
          padding: '1.5rem',
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '8px'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>Detailed Batting Statistics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Total Runs</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {formatStat(stats.batting.runs)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Balls Faced</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {formatStat(stats.batting.balls)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Fours</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {formatStat(stats.batting.fours)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Sixes</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {formatStat(stats.batting.sixes)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Fifties</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {formatStat(stats.batting.fifties)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Hundreds</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {formatStat(stats.batting.hundreds)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bowling Stats Tab */}
      {activeTab === 'bowling' && (
        <div style={{
          padding: '1.5rem',
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '8px'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#dc3545' }}>Detailed Bowling Statistics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Total Wickets</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#dc3545' }}>
                {formatStat(stats.bowling.wickets)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Runs Conceded</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#dc3545' }}>
                {formatStat(stats.bowling.runsConceded)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Balls Bowled</p>
              <p style={{ margin: '0', fontSize: '2rem', fontWeight: 'bold', color: '#dc3545' }}>
                {formatStat(stats.bowling.ballsBowled)}
              </p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>Best Bowling</p>
              <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold', color: '#dc3545' }}>
                {stats.bowling.bestBowling.wickets}/{stats.bowling.bestBowling.runs}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Matches Tab */}
      {activeTab === 'matches' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Recent Matches</h3>
          {recentMatches.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
              No recent matches found.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {recentMatches.map((match, index) => (
                <div 
                  key={index}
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
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>{match.teams}</h4>
                    <p style={{ margin: '0', color: '#666' }}>
                      {new Date(match.date).toLocaleDateString()} • {match.status}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: match.status === 'complete' ? '#28a745' : '#ffc107',
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '0.9rem'
                    }}>
                      {match.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PlayerStats
