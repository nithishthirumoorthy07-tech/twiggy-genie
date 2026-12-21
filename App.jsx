import React, { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import AuthModal from './components/AuthModal'
import ProfileModal from './components/ProfileModal'
import OrderTrackerModal from './components/OrderTrackerModal'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import RestaurantsPage from './pages/RestaurantsPage'

function AppShell() {
  const { user, loading } = useAuth()
  const [activePage, setActivePage] = useState('landing')
  const [authModal, setAuthModal] = useState(null) // 'login' | 'signup' | null
  const [showProfile, setShowProfile] = useState(false)
  const [trackerOrderId, setTrackerOrderId] = useState(null)
  const [showTracker, setShowTracker] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Loading Twiggy Genie...
      </div>
    )
  }

  const effectivePage = activePage === 'dashboard' && !user ? 'landing' : activePage

  return (
    <div className="min-h-screen">
      <Navbar
        activePage={effectivePage}
        setActivePage={setActivePage}
        onOpenAuth={(mode) => setAuthModal(mode)}
        onOpenProfile={() => setShowProfile(true)}
        onOpenTracker={() => {
          setTrackerOrderId(null)
          setShowTracker(true)
        }}
      />

      {effectivePage === 'landing' && (
        <LandingPage
          onExplore={() => setActivePage('restaurants')}
          onOpenAuth={(mode) => setAuthModal(mode)}
          onLaunchDemo={() => setActivePage('dashboard')}
        />
      )}

      {effectivePage === 'restaurants' && (
        <RestaurantsPage
          onOpenAuth={(mode) => setAuthModal(mode)}
          onGoDashboard={() => setActivePage('dashboard')}
        />
      )}

      {effectivePage === 'dashboard' && user && (
        <DashboardPage
          onOrderPlaced={(oid) => {
            setTrackerOrderId(oid)
            setShowTracker(true)
          }}
        />
      )}

      {authModal && (
        <AuthModal
          initialMode={authModal}
          onClose={() => setAuthModal(null)}
          onSuccess={() => setActivePage('dashboard')}
        />
      )}

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}

      {showTracker && (
        <OrderTrackerModal
          initialOrderId={trackerOrderId}
          onClose={() => setShowTracker(false)}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
