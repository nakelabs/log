import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/shared/Header'
import LandingPage from './pages/LandingPage'
import HowItWorks from './pages/HowItWorks'
import LearnMore from './pages/LearnMore'
import Features from './pages/Features'
import Pricing from './pages/Pricing'
import Upgrade from './pages/Upgrade'
import Auth from './pages/Auth'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Reports from './pages/Reports'
import Workspace from './pages/Workspace'
import ReportGenerator from './pages/ReportGenerator'
import SlideGenerator from './pages/SlideGenerator'
import Referrals from './pages/Referrals'
import ReferredUsers from './pages/ReferredUsers'
import ReferralHistory from './pages/ReferralHistory'
import WithdrawalApproval from './pages/WithdrawalApproval'
import NotFound from './pages/NotFound'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import Contact from './pages/Contact'
import ManualLog from './pages/ManualLog'
import ProtectedRoute from './components/shared/ProtectedRoute'
import PublicRoute from './components/shared/PublicRoute'
import { ToastProvider } from './components/shared/ToastContext'

function App() {
  return (
    <ToastProvider>
      <Router>
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <Routes>
          <Route path="/" element={
            <PublicRoute><LandingPage /></PublicRoute>
          } />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/learn-more" element={<LearnMore />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signin" element={
            <PublicRoute><Auth initialMode="signin" /></PublicRoute>
          } />
          <Route path="/signup" element={
            <PublicRoute><Auth initialMode="signup" /></PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute><Auth initialMode="signup" /></PublicRoute>
          } />
          <Route path="/forgot-password" element={
            <PublicRoute><ForgotPassword /></PublicRoute>
          } />
          <Route path="/reset-password" element={
            <PublicRoute><ResetPassword /></PublicRoute>
          } />
          <Route path="/password_reset/:token" element={
            <PublicRoute><ResetPassword /></PublicRoute>
          } />
          
          <Route path="/upgrade" element={
            <ProtectedRoute><Upgrade /></ProtectedRoute>
          } />
          <Route path="/dashboard/*" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute><Reports /></ProtectedRoute>
          } />
          <Route path="/referrals" element={
            <ProtectedRoute><Referrals /></ProtectedRoute>
          } />
          <Route path="/referrals/users" element={
            <ProtectedRoute><ReferredUsers /></ProtectedRoute>
          } />
          <Route path="/referrals/history" element={
            <ProtectedRoute><ReferralHistory /></ProtectedRoute>
          } />
          <Route path="/withdrawal-request/:userId" element={
            <WithdrawalApproval />
          } />
          <Route path="/generate-report" element={
            <ProtectedRoute><ReportGenerator /></ProtectedRoute>
          } />
          <Route path="/generate-slides" element={
            <ProtectedRoute><SlideGenerator /></ProtectedRoute>
          } />
          <Route path="/workspace/:week_id" element={
            <ProtectedRoute><Workspace /></ProtectedRoute>
          } />
          <Route path="/manual-log" element={
            <ProtectedRoute><ManualLog /></ProtectedRoute>
          } />
          
          {/* Catch-all 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      </Router>
    </ToastProvider>
  )
}

export default App
