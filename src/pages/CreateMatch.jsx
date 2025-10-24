import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const CreateMatch = () => {
  const [currentStep, setCurrentStep] = useState(1)
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Step 1: Team Selection
  const [formData, setFormData] = useState({
    teamA: '',
    teamB: '',
    overs: 20,
    venue: ''
  })
  
  // Step 2: Toss
  const [tossData, setTossData] = useState({
    tossWinner: '',
    tossDecision: ''
  })
  
  // Step 3: Playing 11
  const [playing11, setPlaying11] = useState({
    teamA: [],
    teamB: []
  })
  
  const navigate = useNavigate()

  useEffect(() => {
    fetchTeams()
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

  const handleStep1Change = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleStep2Change = (e) => {
    const { name, value } = e.target
    setTossData({
      ...tossData,
      [name]: value
    })
  }

  const handlePlayerSelection = (teamId, playerId, isSelected) => {
    setPlaying11(prev => ({
      ...prev,
      [teamId]: isSelected 
        ? [...prev[teamId], playerId]
        : prev[teamId].filter(id => id !== playerId)
    }))
  }

  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.teamA || !formData.teamB) {
        setError('Please select both teams')
        return
      }
      if (formData.teamA === formData.teamB) {
        setError('Team A and Team B must be different')
        return
      }
    }
    if (currentStep === 2) {
      if (!tossData.tossWinner || !tossData.tossDecision) {
        setError('Please complete toss information')
        return
      }
    }
    if (currentStep === 3) {
      if (playing11.teamA.length !== 11 || playing11.teamB.length !== 11) {
        setError('Please select exactly 11 players for each team')
        return
      }
    }
    setError('')
    setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    setError('')
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError('')

      const matchData = {
        teamA: formData.teamA,
        teamB: formData.teamB,
        overs: parseInt(formData.overs),
        venue: formData.venue,
        tossWinner: tossData.tossWinner,
        tossDecision: tossData.tossDecision,
        playing11A: playing11.teamA,
        playing11B: playing11.teamB
      }

      const response = await api.post('/matches/create', matchData)
      
      if (response.data.success) {
        const matchId = response.data.data.match._id
        navigate(`/match/${matchId}/score`)
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create match. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getSelectedTeam = (teamId) => {
    return teams.find(team => team._id === teamId)
  }

  const renderStep1 = () => (
    <div>
      <h3 style={{ marginBottom: '1.5rem' }}>Step 1: Select Teams & Match Details</h3>
      
      <div style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Team A:
          </label>
          <select
            name="teamA"
            value={formData.teamA}
            onChange={handleStep1Change}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
          >
            <option value="">Select Team A</option>
            {teams.map(team => (
              <option key={team._id} value={team._id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Team B:
          </label>
          <select
            name="teamB"
            value={formData.teamB}
            onChange={handleStep1Change}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
          >
            <option value="">Select Team B</option>
            {teams.filter(team => team._id !== formData.teamA).map(team => (
              <option key={team._id} value={team._id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Overs:
          </label>
          <input
            type="number"
            name="overs"
            value={formData.overs}
            onChange={handleStep1Change}
            min="1"
            max="50"
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Venue (Optional):
          </label>
          <input
            type="text"
            name="venue"
            value={formData.venue}
            onChange={handleStep1Change}
            placeholder="e.g., Wankhede Stadium, Mumbai"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
          />
        </div>
      </div>
    </div>
  )

  const renderStep2 = () => {
    const selectedTeamA = getSelectedTeam(formData.teamA)
    const selectedTeamB = getSelectedTeam(formData.teamB)
    
    return (
      <div>
        <h3 style={{ marginBottom: '1.5rem' }}>Step 2: Toss Information</h3>
        
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <p style={{ margin: '0', fontWeight: 'bold' }}>Match: {selectedTeamA?.name} vs {selectedTeamB?.name}</p>
          <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>{formData.overs} overs match</p>
        </div>

        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Toss Winner:
            </label>
            <select
              name="tossWinner"
              value={tossData.tossWinner}
              onChange={handleStep2Change}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            >
              <option value="">Select Toss Winner</option>
              <option value={formData.teamA}>{selectedTeamA?.name}</option>
              <option value={formData.teamB}>{selectedTeamB?.name}</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Toss Decision:
            </label>
            <select
              name="tossDecision"
              value={tossData.tossDecision}
              onChange={handleStep2Change}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            >
              <option value="">Select Decision</option>
              <option value="bat">Bat First</option>
              <option value="bowl">Bowl First</option>
            </select>
          </div>
        </div>
      </div>
    )
  }

  const renderStep3 = () => {
    const selectedTeamA = getSelectedTeam(formData.teamA)
    const selectedTeamB = getSelectedTeam(formData.teamB)
    
    return (
      <div>
        <h3 style={{ marginBottom: '1.5rem' }}>Step 3: Select Playing 11</h3>
        
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <p style={{ margin: '0', fontWeight: 'bold' }}>Select exactly 11 players for each team</p>
          <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
            Team A: {playing11.teamA.length}/11 | Team B: {playing11.teamB.length}/11
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Team A Players */}
          <div>
            <h4 style={{ marginBottom: '1rem', color: '#007bff' }}>
              {selectedTeamA?.name} ({playing11.teamA.length}/11)
            </h4>
            <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px' }}>
              {selectedTeamA?.roster?.map(player => (
                <label
                  key={player._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.5rem',
                    borderBottom: '1px solid #eee',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={playing11.teamA.includes(player._id)}
                    onChange={(e) => handlePlayerSelection('teamA', player._id, e.target.checked)}
                    style={{ marginRight: '0.5rem' }}
                  />
                  <span>{player.name}</span>
                </label>
              )) || <p style={{ padding: '1rem', color: '#666' }}>No players in this team</p>}
            </div>
          </div>

          {/* Team B Players */}
          <div>
            <h4 style={{ marginBottom: '1rem', color: '#28a745' }}>
              {selectedTeamB?.name} ({playing11.teamB.length}/11)
            </h4>
            <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px' }}>
              {selectedTeamB?.roster?.map(player => (
                <label
                  key={player._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.5rem',
                    borderBottom: '1px solid #eee',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={playing11.teamB.includes(player._id)}
                    onChange={(e) => handlePlayerSelection('teamB', player._id, e.target.checked)}
                    style={{ marginRight: '0.5rem' }}
                  />
                  <span>{player.name}</span>
                </label>
              )) || <p style={{ padding: '1rem', color: '#666' }}>No players in this team</p>}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: return renderStep1()
      case 2: return renderStep2()
      case 3: return renderStep3()
      default: return null
    }
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'flex-start', 
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: '800px',
        padding: '2rem',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ margin: '0 0 0.5rem 0' }}>Create New Match</h2>
          <p style={{ margin: '0', color: '#666' }}>Set up your cricket match step by step</p>
        </div>

        {/* Progress Indicator */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: '2rem',
          padding: '0 1rem'
        }}>
          {[1, 2, 3].map(step => (
            <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                backgroundColor: step <= currentStep ? '#007bff' : '#ddd',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold'
              }}>
                {step}
              </div>
              {step < 3 && (
                <div style={{
                  width: '50px',
                  height: '2px',
                  backgroundColor: step < currentStep ? '#007bff' : '#ddd',
                  margin: '0 1rem'
                }} />
              )}
            </div>
          ))}
        </div>

        {error && (
          <ErrorMessage 
            message={error}
            type="error"
            onDismiss={() => setError('')}
          />
        )}

        {loading && currentStep === 1 ? (
          <LoadingSpinner text="Loading teams..." />
        ) : (
          <>
            {renderStepContent()}

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginTop: '2rem',
              paddingTop: '1rem',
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
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <div style={{ display: 'flex', gap: '1rem' }}>
                {currentStep > 1 && (
                  <button
                    onClick={prevStep}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Previous
                  </button>
                )}

                {currentStep < 3 ? (
                  <button
                    onClick={nextStep}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: loading ? '#ccc' : '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {loading ? 'Creating Match...' : 'Create Match'}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default CreateMatch
