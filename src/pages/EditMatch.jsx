import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const EditMatch = () => {
  const { matchID } = useParams()
  const navigate = useNavigate()
  
  const [match, setMatch] = useState(null)
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    overs: '',
    venue: '',
    tossWinner: '',
    tossDecision: ''
  })

  useEffect(() => {
    fetchMatchData()
    fetchTeams()
  }, [matchID])

  const fetchMatchData = async () => {
    try {
      const response = await api.get(`/matches/${matchID}`)
      if (response.data.success) {
        const matchData = response.data.data.match
        setMatch(matchData)
        setFormData({
          overs: matchData.overs || '',
          venue: matchData.venue || '',
          tossWinner: matchData.tossWinner?._id || '',
          tossDecision: matchData.tossDecision || ''
        })
      } else {
        setError('Failed to fetch match data')
      }
    } catch (err) {
      setError('Failed to load match. Please try again.')
      console.error('Error fetching match:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams')
      if (response.data.success) {
        setTeams(response.data.data.teams || [])
      }
    } catch (err) {
      console.error('Error fetching teams:', err)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const response = await api.put(`/matches/${matchID}`, formData)
      
      if (response.data.success) {
        navigate('/dashboard')
      } else {
        setError(response.data.message || 'Failed to update match')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update match. Please try again.')
      console.error('Error updating match:', err)
    } finally {
      setSaving(false)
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
        <LoadingSpinner size="large" text="Loading match data..." />
      </div>
    )
  }

  if (error && !match) {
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
          message={error}
          type="error"
          onRetry={fetchMatchData}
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

  if (match && match.status !== 'pending') {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        padding: '2rem'
      }}>
        <div style={{ 
          padding: '2rem',
          border: '1px solid #dc3545',
          borderRadius: '8px',
          backgroundColor: '#f8d7da',
          color: '#721c24',
          textAlign: 'center'
        }}>
          <h2 style={{ margin: '0 0 1rem 0' }}>Cannot Edit Match</h2>
          <p style={{ margin: '0 0 1rem 0' }}>
            This match is already {match.status} and cannot be edited.
          </p>
          <button 
            onClick={() => navigate('/dashboard')} 
            style={{
              padding: '0.75rem 1.5rem',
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
    )
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: '600px',
        padding: '2rem',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ margin: '0 0 0.5rem 0' }}>Edit Match Details</h2>
          <p style={{ margin: '0', color: '#666' }}>
            {match?.teamA?.teamName} vs {match?.teamB?.teamName}
          </p>
        </div>
        
        {error && (
          <div style={{ 
            color: 'red', 
            marginBottom: '1rem',
            padding: '0.5rem',
            backgroundColor: '#ffe6e6',
            border: '1px solid #ff9999',
            borderRadius: '4px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="overs" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Overs:
            </label>
            <input
              type="number"
              id="overs"
              name="overs"
              value={formData.overs}
              onChange={handleChange}
              required
              min="1"
              max="50"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="venue" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Venue:
            </label>
            <input
              type="text"
              id="venue"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              placeholder="Enter venue name"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="tossWinner" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Toss Winner:
            </label>
            <select
              id="tossWinner"
              name="tossWinner"
              value={formData.tossWinner}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
            >
              <option value="">Select toss winner</option>
              <option value={match?.teamA?._id}>{match?.teamA?.teamName}</option>
              <option value={match?.teamB?._id}>{match?.teamB?.teamName}</option>
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="tossDecision" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Toss Decision:
            </label>
            <select
              id="tossDecision"
              name="tossDecision"
              value={formData.tossDecision}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }}
            >
              <option value="">Select decision</option>
              <option value="bat">Bat</option>
              <option value="bowl">Bowl</option>
            </select>
          </div>

          <div style={{ 
            display: 'flex', 
            gap: '1rem',
            justifyContent: 'flex-end'
          }}>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: saving ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: saving ? 'not-allowed' : 'pointer'
              }}
            >
              {saving ? 'Updating...' : 'Update Match'}
            </button>
          </div>
        </form>

        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem', 
          backgroundColor: '#e9ecef', 
          borderRadius: '4px',
          fontSize: '0.9rem',
          color: '#666'
        }}>
          <strong>Note:</strong> You can only edit pending matches. Once a match is live or completed, it cannot be modified.
        </div>
      </div>
    </div>
  )
}

export default EditMatch



