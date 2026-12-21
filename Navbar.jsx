import React from 'react'
import { Flame, LogOut, MapPin, Package, ShieldCheck, Store, User, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ activePage, setActivePage, onOpenAuth, onOpenProfile, onOpenTracker }) {
  const { user, logout, cart } = useAuth()
  const itemCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => setActivePage(user ? 'dashboard' : 'landing')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-lg shadow-orange-500/20">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-extrabold tracking-tight text-white">
              <span>Twiggy</span>
              <span className="text-orange-400">Genie</span>
            </div>
            <p className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:block">
              AI Food Ordering over MCP
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setActivePage('restaurants')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              activePage === 'restaurants'
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            <Store className="h-4 w-4" />
            <span className="hidden sm:inline">Restaurants</span>
          </button>

          {user && (
            <button
              onClick={() => setActivePage('dashboard')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activePage === 'dashboard'
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Genie AI</span>
              {itemCount > 0 && (
                <span className="ml-0.5 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <>
              <button
                onClick={onOpenTracker}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
              >
                <Package className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Track Order</span>
              </button>

              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 transition hover:border-orange-500/50"
              >
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                <span className="hidden sm:inline">{user.profile.city}</span>
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-300">
                  {user.profile.diet}
                </span>
                {user.profile.allergens?.length > 0 && (
                  <span className="hidden items-center gap-0.5 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300 lg:flex">
                    <ShieldCheck className="h-3 w-3" />
                    No {user.profile.allergens.join(', ')}
                  </span>
                )}
              </button>

              <button
                onClick={logout}
                title="Sign out"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Login
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-400"
              >
                <User className="h-4 w-4" />
                <span>Sign Up</span>
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
