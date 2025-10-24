import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const EnhancedScorecard = () => {
  const { matchID } = useParams()
  const navigate = useNavigate()
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('summary')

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
    
    const teamAScore = match.scorecard?.teamA?.runs || 0
    const teamBScore = match.scorecard?.teamB?.runs || 0
    
    if (teamAScore > teamBScore) {
      return `${match.teamA?.name} won by ${teamAScore - teamBScore} runs`
    } else if (teamBScore > teamAScore) {
      return `${match.teamB?.name} won by ${teamBScore - teamAScore} runs`
    } else {
      return 'Match tied'
    }
  }

  const getCurrentBattingTeam = () => {
    if (!match?.scorecard) return null
    const battingTeam = match.scorecard.currentBattingTeam || 'teamA'
    return battingTeam === 'teamA' ? match.teamA : match.teamB
  }

  const getCurrentBowlingTeam = () => {
    if (!match?.scorecard) return null
    const bowlingTeam = match.scorecard.currentBowlingTeam || 'teamB'
    return bowlingTeam === 'teamA' ? match.teamA : match.teamB
  }

  const getBattingScorecard = (team) => {
    if (!match?.innings1 || !match?.innings2) return []
    
    const inning = team === 'teamA' ? 
      (match.toss?.decision === 'bat' ? match.innings1 : match.innings2) :
      (match.toss?.decision === 'bat' ? match.innings2 : match.innings1)
    
    return inning?.battingSheet || []
  }

  const getBowlingScorecard = (team) => {
    if (!match?.innings1 || !match?.innings2) return []
    
    const inning = team === 'teamA' ? 
      (match.toss?.decision === 'bat' ? match.innings2 : match.innings1) :
      (match.toss?.decision === 'bat' ? match.innings1 : match.innings2)
    
    return inning?.bowlingSheet || []
  }

  const getPartnerships = (team) => {
    if (!match?.innings1 || !match?.innings2) return []
    
    const inning = team === 'teamA' ? 
      (match.toss?.decision === 'bat' ? match.innings1 : match.innings2) :
      (match.toss?.decision === 'bat' ? match.innings2 : match.innings1)
    
    return inning?.partnerships || []
  }

  const getFallOfWickets = (team) => {
    if (!match?.innings1 || !match?.innings2) return []
    
    const inning = team === 'teamA' ? 
      (match.toss?.decision === 'bat' ? match.innings1 : match.innings2) :
      (match.toss?.decision === 'bat' ? match.innings2 : match.innings1)
    
    return inning?.fallOfWickets || []
  }

  const getBallByBall = (team) => {
    if (!match?.innings1 || !match?.innings2) return []
    
    const inning = team === 'teamA' ? 
      (match.toss?.decision === 'bat' ? match.innings1 : match.innings2) :
      (match.toss?.decision === 'bat' ? match.innings2 : match.innings1)
    
    return inning?.ballByBall || []
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading enhanced scorecard..." />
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
    <div style={{ padding: '1rem', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '2px solid #ddd'
      }}>
        <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem' }}>
          {match.teamA?.name} vs {match.teamB?.name}
        </h1>
        <p style={{ margin: '0', color: '#666', fontSize: '1.2rem' }}>
          {match.overs} overs match • {match.venue || 'Venue TBD'} • {match.status.toUpperCase()}
        </p>
        {getMatchResult() && (
          <p style={{ margin: '0.5rem 0 0 0', color: '#28a745', fontSize: '1.5rem', fontWeight: 'bold' }}>
            {getMatchResult()}
          </p>
        )}
      </div>

      {/* Match Summary */}
      <div style={{ 
        marginBottom: '2rem',
        padding: '1.5rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ margin: '0 0 1rem 0' }}>Match Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <strong>Toss Winner:</strong> {match.toss?.winner?.name || 'Not decided'}
          </div>
          <div>
            <strong>Toss Decision:</strong> {match.toss?.decision || 'Not decided'}
          </div>
          <div>
            <strong>Match Status:</strong> {match.status}
          </div>
          <div>
            <strong>Overs:</strong> {match.overs}
          </div>
          <div>
            <strong>Current Batting:</strong> {getCurrentBattingTeam()?.name || 'N/A'}
          </div>
          <div>
            <strong>Current Bowling:</strong> {getCurrentBowlingTeam()?.name || 'N/A'}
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
          { id: 'summary', label: 'Match Summary' },
          { id: 'batting', label: 'Batting Scorecard' },
          { id: 'bowling', label: 'Bowling Scorecard' },
          { id: 'partnerships', label: 'Partnerships' },
          { id: 'fallofwickets', label: 'Fall of Wickets' },
          { id: 'commentary', label: 'Ball by Ball' }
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

      {/* Match Summary Tab */}
      {activeTab === 'summary' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Team A Score */}
          <div style={{ 
            padding: '1.5rem',
            border: '2px solid #007bff',
            borderRadius: '8px',
            backgroundColor: '#f8f9ff'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>
              {match.teamA?.name}
            </h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              {match.scorecard?.teamA?.runs || 0}/{match.scorecard?.teamA?.wickets || 0}
            </div>
            <div style={{ color: '#666', marginBottom: '1rem' }}>
              Overs: {formatOvers(match.scorecard?.teamA?.overs || 0, match.scorecard?.teamA?.balls || 0)}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              <p style={{ margin: '0' }}>Run Rate: {((match.scorecard?.teamA?.runs || 0) / Math.max(match.scorecard?.teamA?.overs || 1, 1)).toFixed(2)}</p>
            </div>
          </div>

          {/* Team B Score */}
          <div style={{ 
            padding: '1.5rem',
            border: '2px solid #28a745',
            borderRadius: '8px',
            backgroundColor: '#f8fff9'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>
              {match.teamB?.name}
            </h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              {match.scorecard?.teamB?.runs || 0}/{match.scorecard?.teamB?.wickets || 0}
            </div>
            <div style={{ color: '#666', marginBottom: '1rem' }}>
              Overs: {formatOvers(match.scorecard?.teamB?.overs || 0, match.scorecard?.teamB?.balls || 0)}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              <p style={{ margin: '0' }}>Run Rate: {((match.scorecard?.teamB?.runs || 0) / Math.max(match.scorecard?.teamB?.overs || 1, 1)).toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Batting Scorecard Tab */}
      {activeTab === 'batting' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Batting Scorecard</h3>
          
          {/* Team A Batting */}
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>{match.teamA?.name} Batting</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Batsman</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Runs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Balls</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>4s</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>6s</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>SR</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {getBattingScorecard('teamA').map((batsman, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {batsman.player?.name || `Player ${index + 1}`}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.runs || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.balls || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.fours || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.sixes || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(1) : '0.0'}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.status === 'not_out' ? 'Not Out' : batsman.howOut || 'Out'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Team B Batting */}
          <div>
            <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>{match.teamB?.name} Batting</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Batsman</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Runs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Balls</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>4s</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>6s</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>SR</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {getBattingScorecard('teamB').map((batsman, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {batsman.player?.name || `Player ${index + 1}`}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.runs || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.balls || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.fours || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.sixes || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(1) : '0.0'}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {batsman.status === 'not_out' ? 'Not Out' : batsman.howOut || 'Out'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bowling Scorecard Tab */}
      {activeTab === 'bowling' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Bowling Scorecard</h3>
          
          {/* Team A Bowling */}
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>{match.teamA?.name} Bowling</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Bowler</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Overs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Maidens</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Runs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Wickets</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Economy</th>
                  </tr>
                </thead>
                <tbody>
                  {getBowlingScorecard('teamA').map((bowler, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {bowler.player?.name || `Bowler ${index + 1}`}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {formatOvers(bowler.overs || 0, 0)}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.maidens || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.runsConceded || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.wickets || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.overs > 0 ? (bowler.runsConceded / bowler.overs).toFixed(2) : '0.00'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Team B Bowling */}
          <div>
            <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>{match.teamB?.name} Bowling</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Bowler</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Overs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Maidens</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Runs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Wickets</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Economy</th>
                  </tr>
                </thead>
                <tbody>
                  {getBowlingScorecard('teamB').map((bowler, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {bowler.player?.name || `Bowler ${index + 1}`}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {formatOvers(bowler.overs || 0, 0)}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.maidens || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.runsConceded || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.wickets || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {bowler.overs > 0 ? (bowler.runsConceded / bowler.overs).toFixed(2) : '0.00'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Partnerships Tab */}
      {activeTab === 'partnerships' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Batting Partnerships</h3>
          
          {/* Team A Partnerships */}
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>{match.teamA?.name} Partnerships</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Partnership</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Runs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Balls</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Run Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {getPartnerships('teamA').map((partnership, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {partnership.batsman1?.name || 'Batsman 1'} & {partnership.batsman2?.name || 'Batsman 2'}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {partnership.runs || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {partnership.balls || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {partnership.balls > 0 ? ((partnership.runs / partnership.balls) * 100).toFixed(1) : '0.0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Team B Partnerships */}
          <div>
            <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>{match.teamB?.name} Partnerships</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Partnership</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Runs</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Balls</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Run Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {getPartnerships('teamB').map((partnership, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {partnership.batsman1?.name || 'Batsman 1'} & {partnership.batsman2?.name || 'Batsman 2'}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {partnership.runs || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {partnership.balls || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {partnership.balls > 0 ? ((partnership.runs / partnership.balls) * 100).toFixed(1) : '0.0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Fall of Wickets Tab */}
      {activeTab === 'fallofwickets' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Fall of Wickets</h3>
          
          {/* Team A Fall of Wickets */}
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>{match.teamA?.name} Fall of Wickets</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Wicket</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Score</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Over</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Batsman</th>
                  </tr>
                </thead>
                <tbody>
                  {getFallOfWickets('teamA').map((wicket, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {index + 1}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {wicket.score || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {wicket.over || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {wicket.playerOut?.name || `Player ${index + 1}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Team B Fall of Wickets */}
          <div>
            <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>{match.teamB?.name} Fall of Wickets</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', border: '1px solid #ddd' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Wicket</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Score</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>Over</th>
                    <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>Batsman</th>
                  </tr>
                </thead>
                <tbody>
                  {getFallOfWickets('teamB').map((wicket, index) => (
                    <tr key={index}>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {index + 1}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {wicket.score || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                        {wicket.over || 0}
                      </td>
                      <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                        {wicket.playerOut?.name || `Player ${index + 1}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Ball by Ball Commentary Tab */}
      {activeTab === 'commentary' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Ball by Ball Commentary</h3>
          
          <div style={{ 
            maxHeight: '500px', 
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '6px',
            backgroundColor: 'white'
          }}>
            {getBallByBall('teamA').length > 0 || getBallByBall('teamB').length > 0 ? (
              <div style={{ padding: '1rem' }}>
                {[...getBallByBall('teamA'), ...getBallByBall('teamB')]
                  .sort((a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0))
                  .map((ball, index) => (
                    <div 
                      key={index} 
                      style={{ 
                        padding: '0.75rem 0',
                        borderBottom: index < [...getBallByBall('teamA'), ...getBallByBall('teamB')].length - 1 ? '1px solid #eee' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <span style={{ fontWeight: 'bold', color: '#007bff' }}>
                          {ball.over}.{ball.ball}
                        </span>
                        <span style={{ marginLeft: '1rem' }}>
                          {ball.runsScored > 0 && `${ball.runsScored} run${ball.runsScored > 1 ? 's' : ''}`}
                          {ball.isWicket && ' WICKET!'}
                          {ball.isExtra && ball.extraType && ` ${ball.extraType.toUpperCase()}`}
                          {ball.wicketDetails && ` (${ball.wicketDetails.type})`}
                        </span>
                      </div>
                      <span style={{ color: '#666', fontSize: '0.9rem' }}>
                        {ball.timestamp && new Date(ball.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                <p>No ball-by-ball commentary available yet.</p>
                <p>Start scoring the match to see live commentary!</p>
              </div>
            )}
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

export default EnhancedScorecard
