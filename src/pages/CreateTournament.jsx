import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const CreateTournament = () => {
  const [currentStep, setCurrentStep] = useState(1)
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Tournament data
  const [tournamentData, setTournamentData] = useState({
    name: '',
    format: 'round_robin',
    description: '',
    startDate: '',
    endDate: '',
    venues: [],
    settings: {
      pointsForWin: 2,
      pointsForTie: 1,
      pointsForLoss: 0,
      oversPerMatch: 20,
      maxOversPerBowler: 4
    }
  })
  
  const [selectedTeams, setSelectedTeams] = useState([])
  const [newVenue, setNewVenue] = useState({ name: '', location: '' })
  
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

  const handleInputChange = (e) => {
    const { name, value } = e.target
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setTournamentData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }))
    } else {
      setTournamentData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  const handleTeamSelection = (teamId, isSelected) => {
    if (isSelected) {
      setSelectedTeams(prev => [...prev, teamId])
    } else {
      setSelectedTeams(prev => prev.filter(id => id !== teamId))
    }
  }

  const addVenue = () => {
    if (newVenue.name && newVenue.location) {
      setTournamentData(prev => ({
        ...prev,
        venues: [...prev.venues, { ...newVenue }]
      }))
      setNewVenue({ name: '', location: '' })
    }
  }

  const removeVenue = (index) => {
    setTournamentData(prev => ({
      ...prev,
      venues: prev.venues.filter((_, i) => i !== index)
    }))
  }

  const nextStep = () => {
    if (currentStep === 1 && (!tournamentData.name || !tournamentData.startDate || !tournamentData.endDate)) {
      alert('Please fill in all required fields')
      return
    }
    if (currentStep === 2 && selectedTeams.length < 2) {
      alert('Please select at least 2 teams')
      return
    }
    setCurrentStep(prev => prev + 1)
  }

  const prevStep = () => {
    setCurrentStep(prev => prev - 1)
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      
      // Format the data to match the backend schema
      const tournamentPayload = {
        name: tournamentData.name,
        format: tournamentData.format,
        description: tournamentData.description,
        schedule: {
          startDate: tournamentData.startDate,
          endDate: tournamentData.endDate,
          venues: tournamentData.venues
        },
        settings: tournamentData.settings,
        teams: selectedTeams
      }
      
      const response = await api.post('/tournaments', tournamentPayload)
      
      if (response.data.success) {
        alert('Tournament created successfully!')
        navigate('/tournaments')
      }
    } catch (error) {
      console.error('Error creating tournament:', error)
      alert('Failed to create tournament. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Tournament Details'
      case 2: return 'Select Teams'
      case 3: return 'Venues & Settings'
      case 4: return 'Review & Create'
      default: return 'Create Tournament'
    }
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '800px', margin: '0 auto' }}>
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
          <h1 style={{ margin: '0 0 0.5rem 0' }}>🏆 Create Tournament</h1>
          <p style={{ margin: '0', color: '#666' }}>
            Step {currentStep} of 4: {getStepTitle()}
          </p>
        </div>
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
          Cancel
        </button>
      </div>

      {/* Progress Bar */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          marginBottom: '0.5rem'
        }}>
          {[1, 2, 3, 4].map(step => (
            <div 
              key={step}
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: step <= currentStep ? '#28a745' : '#dee2e6',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: 'bold'
              }}
            >
              {step}
            </div>
          ))}
        </div>
        <div style={{ 
          height: '4px', 
          backgroundColor: '#dee2e6', 
          borderRadius: '2px',
          position: 'relative'
        }}>
          <div style={{
            height: '100%',
            backgroundColor: '#28a745',
            borderRadius: '2px',
            width: `${(currentStep / 4) * 100}%`,
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Creating tournament..." />
      ) : error ? (
        <ErrorMessage 
          message={error}
          type="error"
          onRetry={fetchTeams}
        />
      ) : (
        <div style={{
          padding: '2rem',
          backgroundColor: 'white',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          {/* Step 1: Tournament Details */}
          {currentStep === 1 && (
            <div>
              <h3 style={{ margin: '0 0 1.5rem 0' }}>Tournament Information</h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Tournament Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={tournamentData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Summer Cricket League 2024"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Format *
                </label>
                <select
                  name="format"
                  value={tournamentData.format}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                >
                  <option value="round_robin">Round Robin</option>
                  <option value="knockout">Knockout</option>
                  <option value="groups">Group Stage</option>
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={tournamentData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your tournament..."
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={tournamentData.startDate}
                    onChange={handleInputChange}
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
                    End Date *
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={tournamentData.endDate}
                    onChange={handleInputChange}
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
          )}

          {/* Step 2: Select Teams */}
          {currentStep === 2 && (
            <div>
              <h3 style={{ margin: '0 0 1.5rem 0' }}>Select Teams ({selectedTeams.length} selected)</h3>
              
              {teams.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <p style={{ color: '#666', marginBottom: '1rem' }}>No teams available. Create teams first.</p>
                  <button 
                    onClick={() => navigate('/teams/create')}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Create Team
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {teams.map(team => (
                    <div 
                      key={team._id}
                      style={{
                        padding: '1rem',
                        border: selectedTeams.includes(team._id) ? '2px solid #28a745' : '1px solid #ddd',
                        borderRadius: '6px',
                        backgroundColor: selectedTeams.includes(team._id) ? '#f8fff9' : 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                      onClick={() => handleTeamSelection(team._id, !selectedTeams.includes(team._id))}
                    >
                      <div>
                        <h4 style={{ margin: '0 0 0.5rem 0' }}>{team.name}</h4>
                        <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                          {team.roster?.length || 0} players
                        </p>
                      </div>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: selectedTeams.includes(team._id) ? '#28a745' : '#dee2e6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '0.8rem'
                      }}>
                        {selectedTeams.includes(team._id) ? '✓' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Venues & Settings */}
          {currentStep === 3 && (
            <div>
              <h3 style={{ margin: '0 0 1.5rem 0' }}>Venues & Settings</h3>
              
              {/* Venues */}
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ margin: '0 0 1rem 0' }}>Tournament Venues</h4>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    placeholder="Venue name"
                    value={newVenue.name}
                    onChange={(e) => setNewVenue(prev => ({ ...prev, name: e.target.value }))}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={newVenue.location}
                    onChange={(e) => setNewVenue(prev => ({ ...prev, location: e.target.value }))}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                  <button
                    onClick={addVenue}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Add
                  </button>
                </div>

                {tournamentData.venues.map((venue, index) => (
                  <div 
                    key={index}
                    style={{
                      padding: '0.75rem',
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #dee2e6',
                      borderRadius: '4px',
                      marginBottom: '0.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span>{venue.name} - {venue.location}</span>
                    <button
                      onClick={() => removeVenue(index)}
                      style={{
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Settings */}
              <div>
                <h4 style={{ margin: '0 0 1rem 0' }}>Tournament Settings</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                      Points for Win
                    </label>
                    <input
                      type="number"
                      name="settings.pointsForWin"
                      value={tournamentData.settings.pointsForWin}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                      Points for Tie
                    </label>
                    <input
                      type="number"
                      name="settings.pointsForTie"
                      value={tournamentData.settings.pointsForTie}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                      Overs per Match
                    </label>
                    <input
                      type="number"
                      name="settings.oversPerMatch"
                      value={tournamentData.settings.oversPerMatch}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                      Max Overs per Bowler
                    </label>
                    <input
                      type="number"
                      name="settings.maxOversPerBowler"
                      value={tournamentData.settings.maxOversPerBowler}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Create */}
          {currentStep === 4 && (
            <div>
              <h3 style={{ margin: '0 0 1.5rem 0' }}>Review Tournament Details</h3>
              
              <div style={{ 
                padding: '1.5rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '6px',
                marginBottom: '1.5rem'
              }}>
                <h4 style={{ margin: '0 0 1rem 0' }}>Tournament Information</h4>
                <p><strong>Name:</strong> {tournamentData.name}</p>
                <p><strong>Format:</strong> {tournamentData.format.replace('_', ' ').toUpperCase()}</p>
                <p><strong>Description:</strong> {tournamentData.description || 'No description'}</p>
                <p><strong>Duration:</strong> {tournamentData.startDate} to {tournamentData.endDate}</p>
                <p><strong>Teams:</strong> {selectedTeams.length} teams selected</p>
                <p><strong>Venues:</strong> {tournamentData.venues.length} venues</p>
                <p><strong>Overs per Match:</strong> {tournamentData.settings.oversPerMatch}</p>
              </div>

              <div style={{ 
                padding: '1rem',
                backgroundColor: '#d4edda',
                border: '1px solid #c3e6cb',
                borderRadius: '4px',
                marginBottom: '1.5rem'
              }}>
                <p style={{ margin: '0', color: '#155724' }}>
                  <strong>Note:</strong> After creating the tournament, you can generate fixtures and start adding matches.
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            marginTop: '2rem',
            paddingTop: '1rem',
            borderTop: '1px solid #dee2e6'
          }}>
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: currentStep === 1 ? '#6c757d' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
                opacity: currentStep === 1 ? 0.6 : 1
              }}
            >
              Previous
            </button>
            
            {currentStep < 4 ? (
              <button
                onClick={nextStep}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#28a745',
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
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1
                }}
              >
                {loading ? 'Creating...' : 'Create Tournament'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateTournament
