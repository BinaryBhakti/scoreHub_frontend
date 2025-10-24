import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const ComprehensiveScorecard = () => {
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
    
    if (match.result) {
      return match.result
    }
    
    const firstInningScore = match.innings1?.score || 0
    const secondInningScore = match.innings2?.score || 0
    
    if (firstInningScore > secondInningScore) {
      return `${match.teamA?.name} won by ${firstInningScore - secondInningScore} runs`
    } else if (secondInningScore > firstInningScore) {
      return `${match.teamB?.name} won by ${secondInningScore - firstInningScore} runs`
    } else {
      return 'Match tied'
    }
  }

  const getInningData = (inningNumber) => {
    if (inningNumber === 1) return match?.innings1
    if (inningNumber === 2) return match?.innings2
    return null
  }

  const getBattingTeam = (inningNumber) => {
    if (inningNumber === 1) {
      return match.toss?.decision === 'bat' ? match.teamA : match.teamB
    } else {
      return match.toss?.decision === 'bat' ? match.teamB : match.teamA
    }
  }

  const getBowlingTeam = (inningNumber) => {
    if (inningNumber === 1) {
      return match.toss?.decision === 'bat' ? match.teamB : match.teamA
    } else {
      return match.toss?.decision === 'bat' ? match.teamA : match.teamB
    }
  }

  const calculateStrikeRate = (runs, balls) => {
    if (balls === 0) return '0.00'
    return ((runs / balls) * 100).toFixed(2)
  }

  const calculateEconomy = (runs, overs) => {
    if (overs === 0) return '0.00'
    return (runs / overs).toFixed(2)
  }

  const getPartnerships = (inningData) => {
    if (!inningData?.partnerships) return []
    return inningData.partnerships
  }

  const getFallOfWickets = (inningData) => {
    if (!inningData?.fallOfWickets) return []
    return inningData.fallOfWickets
  }

  const getBallByBall = (inningData) => {
    if (!inningData?.ballByBall) return []
    return inningData.ballByBall
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        <LoadingSpinner size="large" text="Loading comprehensive scorecard..." />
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
          🏏 {match.teamA?.name} vs {match.teamB?.name}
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
            <strong>Venue:</strong> {match.venue || 'TBD'}
          </div>
          <div>
            <strong>Date:</strong> {new Date(match.createdAt).toLocaleDateString()}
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
          { id: 'innings1', label: '1st Innings' },
          { id: 'innings2', label: '2nd Innings' },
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
          {/* First Inning Summary */}
          <div style={{ 
            padding: '1.5rem',
            border: '2px solid #007bff',
            borderRadius: '8px',
            backgroundColor: '#f8f9ff'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>
              {getBattingTeam(1)?.name} - 1st Innings
            </h3>
            {getInningData(1) ? (
              <>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {getInningData(1).score}/{getInningData(1).wickets}
                </div>
                <div style={{ color: '#666', marginBottom: '1rem' }}>
                  Overs: {formatOvers(Math.floor(getInningData(1).oversBatted), Math.round((getInningData(1).oversBatted % 1) * 6))}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  <p style={{ margin: '0' }}>Run Rate: {getInningData(1).oversBatted > 0 ? (getInningData(1).score / getInningData(1).oversBatted).toFixed(2) : '0.00'}</p>
                </div>
              </>
            ) : (
              <p style={{ color: '#666' }}>Inning not started</p>
            )}
          </div>

          {/* Second Inning Summary */}
          <div style={{ 
            padding: '1.5rem',
            border: '2px solid #28a745',
            borderRadius: '8px',
            backgroundColor: '#f8fff9'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>
              {getBattingTeam(2)?.name} - 2nd Innings
            </h3>
            {getInningData(2) ? (
              <>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {getInningData(2).score}/{getInningData(2).wickets}
                </div>
                <div style={{ color: '#666', marginBottom: '1rem' }}>
                  Overs: {formatOvers(Math.floor(getInningData(2).oversBatted), Math.round((getInningData(2).oversBatted % 1) * 6))}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  <p style={{ margin: '0' }}>Run Rate: {getInningData(2).oversBatted > 0 ? (getInningData(2).score / getInningData(2).oversBatted).toFixed(2) : '0.00'}</p>
                </div>
                {getInningData(1) && (
                  <div style={{ marginTop: '1rem', padding: '0.5rem', backgroundColor: '#fff3cd', borderRadius: '4px' }}>
                    <p style={{ margin: '0', fontSize: '0.9rem' }}>
                      <strong>Target:</strong> {getInningData(1).score + 1} runs
                    </p>
                    <p style={{ margin: '0', fontSize: '0.9rem' }}>
                      <strong>Need:</strong> {Math.max(0, (getInningData(1).score + 1) - getInningData(2).score)} runs
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p style={{ color: '#666' }}>Inning not started</p>
            )}
          </div>
        </div>
      )}

      {/* First Innings Tab */}
      {activeTab === 'innings1' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>1st Innings - {getBattingTeam(1)?.name} Batting</h3>
          
          {getInningData(1) ? (
            <>
              {/* Inning Summary */}
              <div style={{ 
                marginBottom: '2rem',
                padding: '1rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '6px',
                border: '1px solid #dee2e6'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                  <div>
                    <strong>Total:</strong> {getInningData(1).score}/{getInningData(1).wickets}
                  </div>
                  <div>
                    <strong>Overs:</strong> {formatOvers(Math.floor(getInningData(1).oversBatted), Math.round((getInningData(1).oversBatted % 1) * 6))}
                  </div>
                  <div>
                    <strong>Run Rate:</strong> {getInningData(1).oversBatted > 0 ? (getInningData(1).score / getInningData(1).oversBatted).toFixed(2) : '0.00'}
                  </div>
                  <div>
                    <strong>Extras:</strong> {getInningData(1).ballByBall?.filter(ball => ball.isExtra).length || 0}
                  </div>
                </div>
              </div>

              {/* Batting Scorecard */}
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>Batting Scorecard</h4>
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
                      {getInningData(1).battingSheet?.map((batsman, index) => (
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
                            {calculateStrikeRate(batsman.runs, batsman.balls)}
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

              {/* Bowling Scorecard */}
              <div>
                <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>Bowling Scorecard - {getBowlingTeam(1)?.name}</h4>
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
                      {getInningData(1).bowlingSheet?.map((bowler, index) => (
                        <tr key={index}>
                          <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                            {bowler.player?.name || `Bowler ${index + 1}`}
                          </td>
                          <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                            {formatOvers(Math.floor(bowler.overs), Math.round((bowler.overs % 1) * 6))}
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
                            {calculateEconomy(bowler.runsConceded, bowler.overs)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏏</div>
              <h3 style={{ margin: '0 0 1rem 0', color: '#666' }}>First innings not started</h3>
              <p style={{ margin: '0', color: '#666' }}>
                The first innings has not begun yet.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Second Innings Tab */}
      {activeTab === 'innings2' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>2nd Innings - {getBattingTeam(2)?.name} Batting</h3>
          
          {getInningData(2) ? (
            <>
              {/* Inning Summary */}
              <div style={{ 
                marginBottom: '2rem',
                padding: '1rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '6px',
                border: '1px solid #dee2e6'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                  <div>
                    <strong>Total:</strong> {getInningData(2).score}/{getInningData(2).wickets}
                  </div>
                  <div>
                    <strong>Overs:</strong> {formatOvers(Math.floor(getInningData(2).oversBatted), Math.round((getInningData(2).oversBatted % 1) * 6))}
                  </div>
                  <div>
                    <strong>Run Rate:</strong> {getInningData(2).oversBatted > 0 ? (getInningData(2).score / getInningData(2).oversBatted).toFixed(2) : '0.00'}
                  </div>
                  <div>
                    <strong>Extras:</strong> {getInningData(2).ballByBall?.filter(ball => ball.isExtra).length || 0}
                  </div>
                </div>
                {getInningData(1) && (
                  <div style={{ marginTop: '1rem', padding: '0.5rem', backgroundColor: '#fff3cd', borderRadius: '4px' }}>
                    <p style={{ margin: '0', fontSize: '0.9rem' }}>
                      <strong>Target:</strong> {getInningData(1).score + 1} runs
                    </p>
                    <p style={{ margin: '0', fontSize: '0.9rem' }}>
                      <strong>Need:</strong> {Math.max(0, (getInningData(1).score + 1) - getInningData(2).score)} runs
                    </p>
                  </div>
                )}
              </div>

              {/* Batting Scorecard */}
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>Batting Scorecard</h4>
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
                      {getInningData(2).battingSheet?.map((batsman, index) => (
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
                            {calculateStrikeRate(batsman.runs, batsman.balls)}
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

              {/* Bowling Scorecard */}
              <div>
                <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>Bowling Scorecard - {getBowlingTeam(2)?.name}</h4>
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
                      {getInningData(2).bowlingSheet?.map((bowler, index) => (
                        <tr key={index}>
                          <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                            {bowler.player?.name || `Bowler ${index + 1}`}
                          </td>
                          <td style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'center' }}>
                            {formatOvers(Math.floor(bowler.overs), Math.round((bowler.overs % 1) * 6))}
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
                            {calculateEconomy(bowler.runsConceded, bowler.overs)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏏</div>
              <h3 style={{ margin: '0 0 1rem 0', color: '#666' }}>Second innings not started</h3>
              <p style={{ margin: '0', color: '#666' }}>
                The second innings has not begun yet.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Partnerships Tab */}
      {activeTab === 'partnerships' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Batting Partnerships</h3>
          
          {/* First Inning Partnerships */}
          {getInningData(1) && (
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>1st Innings Partnerships - {getBattingTeam(1)?.name}</h4>
              {getPartnerships(getInningData(1)).length > 0 ? (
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
                      {getPartnerships(getInningData(1)).map((partnership, index) => (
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
              ) : (
                <p style={{ color: '#666', textAlign: 'center', padding: '1rem' }}>
                  No partnership data available
                </p>
              )}
            </div>
          )}

          {/* Second Inning Partnerships */}
          {getInningData(2) && (
            <div>
              <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>2nd Innings Partnerships - {getBattingTeam(2)?.name}</h4>
              {getPartnerships(getInningData(2)).length > 0 ? (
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
                      {getPartnerships(getInningData(2)).map((partnership, index) => (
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
              ) : (
                <p style={{ color: '#666', textAlign: 'center', padding: '1rem' }}>
                  No partnership data available
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Fall of Wickets Tab */}
      {activeTab === 'fallofwickets' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Fall of Wickets</h3>
          
          {/* First Inning Fall of Wickets */}
          {getInningData(1) && (
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>1st Innings - {getBattingTeam(1)?.name}</h4>
              {getFallOfWickets(getInningData(1)).length > 0 ? (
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
                      {getFallOfWickets(getInningData(1)).map((wicket, index) => (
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
              ) : (
                <p style={{ color: '#666', textAlign: 'center', padding: '1rem' }}>
                  No wickets fallen yet
                </p>
              )}
            </div>
          )}

          {/* Second Inning Fall of Wickets */}
          {getInningData(2) && (
            <div>
              <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>2nd Innings - {getBattingTeam(2)?.name}</h4>
              {getFallOfWickets(getInningData(2)).length > 0 ? (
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
                      {getFallOfWickets(getInningData(2)).map((wicket, index) => (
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
              ) : (
                <p style={{ color: '#666', textAlign: 'center', padding: '1rem' }}>
                  No wickets fallen yet
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Ball by Ball Commentary Tab */}
      {activeTab === 'commentary' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Ball by Ball Commentary</h3>
          
          {/* First Inning Commentary */}
          {getInningData(1) && (
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>1st Innings Commentary</h4>
              <div style={{ 
                maxHeight: '400px', 
                overflowY: 'auto',
                border: '1px solid #ddd',
                borderRadius: '6px',
                backgroundColor: 'white'
              }}>
                {getBallByBall(getInningData(1)).length > 0 ? (
                  <div style={{ padding: '1rem' }}>
                    {getBallByBall(getInningData(1)).map((ball, index) => (
                      <div 
                        key={index} 
                        style={{ 
                          padding: '0.75rem 0',
                          borderBottom: index < getBallByBall(getInningData(1)).length - 1 ? '1px solid #eee' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 'bold', color: '#007bff' }}>
                            {ball.over}.{ball.ballInOver}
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

          {/* Second Inning Commentary */}
          {getInningData(2) && (
            <div>
              <h4 style={{ margin: '0 0 1rem 0', color: '#28a745' }}>2nd Innings Commentary</h4>
              <div style={{ 
                maxHeight: '400px', 
                overflowY: 'auto',
                border: '1px solid #ddd',
                borderRadius: '6px',
                backgroundColor: 'white'
              }}>
                {getBallByBall(getInningData(2)).length > 0 ? (
                  <div style={{ padding: '1rem' }}>
                    {getBallByBall(getInningData(2)).map((ball, index) => (
                      <div 
                        key={index} 
                        style={{ 
                          padding: '0.75rem 0',
                          borderBottom: index < getBallByBall(getInningData(2)).length - 1 ? '1px solid #eee' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 'bold', color: '#28a745' }}>
                            {ball.over}.{ball.ballInOver}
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
            onClick={() => navigate(`/match/${matchID}/enhanced-score`)} 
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

export default ComprehensiveScorecard
