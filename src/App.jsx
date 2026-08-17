import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/shared/Header'
import LandingPage from './pages/LandingPage'
import HowItWorks from './pages/HowItWorks'
import LearnMore from './pages/LearnMore'
import Features from './pages/Features'
import Pricing from './pages/Pricing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Reports from './pages/Reports'
import Workspace from './pages/Workspace'
import ReportGenerator from './pages/ReportGenerator'
import SlideGenerator from './pages/SlideGenerator'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/learn-more" element={<LearnMore />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/signin" element={<Auth initialMode="signin" />} />
          <Route path="/signup" element={<Auth initialMode="signup" />} />
          <Route path="/dashboard/*" element={<Dashboard />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/generate-report" element={<ReportGenerator />} />
          <Route path="/generate-slides" element={<SlideGenerator />} />
          <Route path="/workspace/:week_id" element={<Workspace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
