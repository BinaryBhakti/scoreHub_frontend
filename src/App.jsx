import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import EnhancedDashboard from './pages/EnhancedDashboard'
import CreateTeam from './pages/CreateTeam'
import CreateMatch from './pages/CreateMatch'
import EditMatch from './pages/EditMatch'
import ScoreInterface from './pages/ScoreInterface'
import UnifiedScoreInterface from './pages/UnifiedScoreInterface'
import ProfessionalStats from './pages/ProfessionalStats'
import Scorecard from './pages/Scorecard'
import LiveMatches from './pages/LiveMatches'
import PublicLiveScore from './pages/PublicLiveScore'
import TeamManagement from './pages/TeamManagement'
import PlayerStats from './pages/PlayerStats'
import TournamentList from './pages/TournamentList'
import CreateTournament from './pages/CreateTournament'
import TournamentDetails from './pages/TournamentDetails'
import EnhancedScorecard from './pages/EnhancedScorecard'
import ComprehensiveScorecard from './pages/ComprehensiveScorecard'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import UserManagement from './pages/UserManagement'
import TeamAnalytics from './pages/TeamAnalytics'
import MatchAnalytics from './pages/MatchAnalytics'

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <EnhancedDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/teams/create" 
              element={
                <ProtectedRoute>
                  <CreateTeam />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/match/create" 
              element={
                <ProtectedRoute>
                  <CreateMatch />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/match/:matchID/edit" 
              element={
                <ProtectedRoute>
                  <EditMatch />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/match/:matchID/score" 
              element={
                <ProtectedRoute>
                  <UnifiedScoreInterface />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/match/:matchID/professional-stats" 
              element={
                <ProtectedRoute>
                  <ProfessionalStats />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/match/:matchID/scorecard" 
              element={<Scorecard />} 
            />
            <Route 
              path="/team/:teamId/management" 
              element={
                <ProtectedRoute>
                  <TeamManagement />
                </ProtectedRoute>
              } 
            />
            <Route path="/player/:playerId/stats" element={<PlayerStats />} />
            {/* Tournament routes */}
            <Route 
              path="/tournaments" 
              element={
                <ProtectedRoute>
                  <TournamentList />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/tournaments/create" 
              element={
                <ProtectedRoute>
                  <CreateTournament />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/tournaments/:tournamentId" 
              element={
                <ProtectedRoute>
                  <TournamentDetails />
                </ProtectedRoute>
              } 
            />
            {/* Enhanced Scorecard */}
            <Route 
              path="/match/:matchID/enhanced-scorecard" 
              element={<EnhancedScorecard />} 
            />
            <Route 
              path="/match/:matchID/comprehensive-scorecard" 
              element={<ComprehensiveScorecard />} 
            />
            {/* Analytics Routes */}
            <Route 
              path="/analytics" 
              element={
                <ProtectedRoute>
                  <AnalyticsDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/user-management" 
              element={
                <ProtectedRoute>
                  <UserManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/team-analytics" 
              element={
                <ProtectedRoute>
                  <TeamAnalytics />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/match-analytics" 
              element={
                <ProtectedRoute>
                  <MatchAnalytics />
                </ProtectedRoute>
              } 
            />
            {/* Public routes - no authentication required */}
            <Route path="/live" element={<LiveMatches />} />
            <Route path="/match/:matchID/live" element={<PublicLiveScore />} />
            {/* Catch-all route for 404 */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
