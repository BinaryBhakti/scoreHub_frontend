import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const TeamManagement = () => {
  const { teamId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [team, setTeam] = useState(null)
  const [members, setMembers] = useState([])
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('members')
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')

  useEffect(() => {
    fetchTeamData()
  }, [teamId])

  const fetchTeamData = async () => {
    try {
      setLoading(true)
      const [teamResponse, membersResponse, invitationsResponse] = await Promise.all([
        api.get(`/teams/${teamId}`),
        api.get(`/teams/${teamId}/members`),
        api.get('/teams/invitations')
      ])

      if (teamResponse.data.success) {
        setTeam(teamResponse.data.data.team)
      }
      if (membersResponse.data.success) {
        setMembers(membersResponse.data.data.members)
      }
      if (invitationsResponse.data.success) {
        setInvitations(invitationsResponse.data.data.invitations)
      }
    } catch (error) {
      setError('Failed to fetch team data')
      console.error('Error fetching team data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInviteUser = async (e) => {
    e.preventDefault()
    try {
      const response = await api.post(`/teams/${teamId}/invite`, {
        email: inviteEmail,
        role: inviteRole
      })

      if (response.data.success) {
        alert('User invited successfully!')
        setShowInviteForm(false)
        setInviteEmail('')
        setInviteRole('member')
        fetchTeamData()
      }
    } catch (error) {
      console.error('Error inviting user:', error)
      alert('Failed to invite user. Please try again.')
    }
  }

  const handleAcceptInvitation = async (teamId) => {
    try {
      const response = await api.post(`/teams/${teamId}/accept`)
      if (response.data.success) {
        alert('Invitation accepted successfully!')
        fetchTeamData()
      }
    } catch (error) {
      console.error('Error accepting invitation:', error)
      alert('Failed to accept invitation. Please try again.')
    }
  }

  const handleDeclineInvitation = async (teamId) => {
    try {
      const response = await api.post(`/teams/${teamId}/decline`)
      if (response.data.success) {
        alert('Invitation declined.')
        fetchTeamData()
      }
    } catch (error) {
      console.error('Error declining invitation:', error)
      alert('Failed to decline invitation. Please try again.')
    }
  }

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        const response = await api.delete(`/teams/${teamId}/members/${userId}`)
        if (response.data.success) {
          alert('Member removed successfully!')
          fetchTeamData()
        }
      } catch (error) {
        console.error('Error removing member:', error)
        alert('Failed to remove member. Please try again.')
      }
    }
  }

  const handleUpdateRole = async (userId, newRole) => {
    try {
      const response = await api.put(`/teams/${teamId}/members/${userId}/role`, {
        role: newRole
      })
      if (response.data.success) {
        alert('Member role updated successfully!')
        fetchTeamData()
      }
    } catch (error) {
      console.error('Error updating role:', error)
      alert('Failed to update member role. Please try again.')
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
        <LoadingSpinner size="large" text="Loading team data..." />
      </div>
    )
  }

  if (error || !team) {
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
          message={error || 'Team not found'}
          type="error"
          onRetry={fetchTeamData}
        />
        <button 
          onClick={() => navigate('/dashboard')}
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
          Back to Dashboard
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
          <h1 style={{ margin: '0 0 0.5rem 0' }}>{team.name}</h1>
          <p style={{ margin: '0', color: '#666' }}>
            Team Management • {members.length} members
          </p>
        </div>
        <div>
          <button 
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '0.5rem'
            }}
          >
            Back to Dashboard
          </button>
          <button 
            onClick={() => setShowInviteForm(true)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Invite Member
          </button>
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
          onClick={() => setActiveTab('members')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: activeTab === 'members' ? '#007bff' : 'transparent',
            color: activeTab === 'members' ? 'white' : '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          Team Members ({members.length})
        </button>
        <button
          onClick={() => setActiveTab('invitations')}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: activeTab === 'invitations' ? '#007bff' : 'transparent',
            color: activeTab === 'invitations' ? 'white' : '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          Pending Invitations ({invitations.length})
        </button>
      </div>

      {/* Invite Form Modal */}
      {showInviteForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h3 style={{ margin: '0 0 1rem 0' }}>Invite Team Member</h3>
            <form onSubmit={handleInviteUser}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                  User Email:
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                  Role:
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                >
                  <option value="member">Member</option>
                  <option value="captain">Captain</option>
                  <option value="vice_captain">Vice Captain</option>
                  <option value="scorer">Scorer</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="submit"
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Send Invitation
                </button>
                <button
                  type="button"
                  onClick={() => setShowInviteForm(false)}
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
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Team Members</h3>
          {members.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
              No members found.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {members.map((member, index) => (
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
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>
                      {member.user.profile.firstName} {member.user.profile.lastName}
                    </h4>
                    <p style={{ margin: '0', color: '#666' }}>
                      {member.user.email} • Role: {member.role}
                    </p>
                    <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>
                      Joined: {new Date(member.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select
                      value={member.role}
                      onChange={(e) => handleUpdateRole(member.user._id, e.target.value)}
                      style={{
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    >
                      <option value="member">Member</option>
                      <option value="captain">Captain</option>
                      <option value="vice_captain">Vice Captain</option>
                      <option value="scorer">Scorer</option>
                    </select>
                    <button
                      onClick={() => handleRemoveMember(member.user._id)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Invitations Tab */}
      {activeTab === 'invitations' && (
        <div>
          <h3 style={{ margin: '0 0 1rem 0' }}>Pending Invitations</h3>
          {invitations.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
              No pending invitations.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {invitations.map((invitation, index) => (
                <div 
                  key={index}
                  style={{
                    padding: '1.5rem',
                    backgroundColor: '#fff3cd',
                    border: '1px solid #ffeaa7',
                    borderRadius: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>
                      {invitation.team.name}
                    </h4>
                    <p style={{ margin: '0', color: '#666' }}>
                      Invited by: {invitation.invitation.invitedBy.profile.firstName} {invitation.invitation.invitedBy.profile.lastName}
                    </p>
                    <p style={{ margin: '0', color: '#666' }}>
                      Role: {invitation.invitation.role} • Expires: {new Date(invitation.invitation.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleAcceptInvitation(invitation.team.id)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleDeclineInvitation(invitation.team.id)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Decline
                    </button>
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

export default TeamManagement
