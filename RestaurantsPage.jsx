import React, { useEffect, useState } from 'react'
import { Clock, Loader2, Plus, Search, ShieldAlert, Star, Store, X } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const CITIES = ['', 'Salem', 'Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai', 'Delhi']

export default function RestaurantsPage({ onOpenAuth, onGoDashboard }) {
  const { user, setCart } = useAuth()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState(user?.profile?.city || '')
  const [maxEta, setMaxEta] = useState('')
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [menuData, setMenuData] = useState(null)
  const [feedback, setFeedback] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.searchRestaurants({
        query: query || undefined,
        city: city || undefined,
        max_eta_min: maxEta || undefined,
        only_open: onlyOpen || undefined,
      })
      setRestaurants(res.restaurants || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [city, onlyOpen])

  const openMenu = async (restId) => {
    setFeedback('')
    const data = await api.getMenu(restId)
    setMenuData(data)
  }

  const handleAddDish = async (dishId) => {
    if (!user) {
      onOpenAuth('login')
      return
    }
    setFeedback('')
    try {
      const updated = await api.addToCart(dishId, 1)
      setCart(updated)
      setFeedback('Added to cart safely! Open Genie AI to preview & checkout.')
    } catch (err) {
      setFeedback(`Blocked by guardrail: ${err.message}`)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Explore Restaurants</h1>
          <p className="mt-1 text-xs text-slate-400">
            Showing development fixture restaurants across 6 cities with real ETA & safety filtering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Search dish or restaurant..."
              className="rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            {CITIES.map((c) => <option key={c} value={c}>{c || 'All Cities'}</option>)}
          </select>
          <input
            type="number"
            placeholder="Max ETA (m)"
            value={maxEta}
            onChange={(e) => setMaxEta(e.target.value)}
            className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <label className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300">
            <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
            Open only
          </label>
          <button
            onClick={load}
            className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-400"
          >
            Filter
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading restaurants...
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <div
              key={r.id}
              onClick={() => openMenu(r.id)}
              className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-orange-500/50"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white">{r.name}</h3>
                  <p className="text-[11px] text-slate-400">{r.area}, {r.city}</p>
                </div>
                <span className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">
                  <Star className="h-3 w-3 fill-emerald-300" /> {r.rating}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-slate-400">{r.description}</p>
              {r.safety_flagged && (
                <div className="mt-2 inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                  <ShieldAlert className="h-3 w-3" /> Untrusted prompt text sanitized
                </div>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-orange-400" /> {r.estimated_delivery_min}m
                </span>
                <span>•</span>
                <span>₹{r.price_for_two} for two</span>
                <span>•</span>
                <span className={r.is_open ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                  {r.is_open ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {menuData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <button onClick={() => setMenuData(null)} className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800">
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <Store className="h-5 w-5 text-orange-400" />
              <h2 className="text-xl font-bold text-white">{menuData.restaurant.name}</h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {menuData.restaurant.area}, {menuData.restaurant.city} • ETA ~{menuData.restaurant.estimated_delivery_min}m •{' '}
              {menuData.restaurant.is_open ? 'OPEN' : 'CLOSED'}
            </p>

            {feedback && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200">
                <span>{feedback}</span>
                {feedback.startsWith('Added') && (
                  <button onClick={() => { setMenuData(null); onGoDashboard() }} className="font-bold text-orange-400 hover:underline">
                    View Cart
                  </button>
                )}
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              {menuData.dishes.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-white">{d.name}</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-300">{d.diet_type}</span>
                      <span className="rounded bg-orange-500/15 px-1.5 py-0.5 text-[10px] capitalize text-orange-300">{d.spice_level}</span>
                      {!d.allergen_info_known && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">Allergens Unknown</span>
                      )}
                      {d.allergens?.length > 0 && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] text-rose-300">
                          Contains: {d.allergens.join(', ')}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{d.description}</p>
                    <p className="mt-1 text-xs font-bold text-white">₹{d.price.toFixed(0)} • ~{d.estimated_delivery_min}m</p>
                    {d.restriction_reason && (
                      <p className="mt-1 text-[10px] text-rose-400">{d.restriction_reason}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleAddDish(d.id)}
                    className="flex shrink-0 items-center gap-1 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-white hover:bg-orange-400"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
