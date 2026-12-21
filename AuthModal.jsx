import React, { useState } from 'react'
import { Loader2, ShieldAlert, Sparkles, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const CITIES = ['Salem', 'Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai', 'Delhi']
const DIETS = [
  { id: 'veg', label: 'Vegetarian' },
  { id: 'jain', label: 'Jain' },
  { id: 'eggetarian', label: 'Eggetarian' },
  { id: 'nonveg', label: 'Non-Veg' },
]
const ALLERGEN_OPTIONS = ['peanuts', 'dairy', 'gluten', 'nuts', 'shellfish', 'soy', 'egg']

export default function AuthModal({ initialMode = 'login', onClose, onSuccess }) {
  const { login, register, startEvalDemo } = useAuth()
  const [mode, setMode] = useState(initialMode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [city, setCity] = useState('Salem')
  const [diet, setDiet] = useState('veg')
  const [allergens, setAllergens] = useState(['peanuts'])
  const [budget, setBudget] = useState(500)
  const [address, setAddress] = useState('')

  const toggleAllergen = (a) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await register({
          email,
          password,
          full_name: fullName || 'Twiggy User',
          city,
          diet,
          allergens,
          default_budget: Number(budget) || 500,
          address_line1: address || null,
        })
      }
      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleQuickDemo = async () => {
    setError('')
    setBusy(true)
    try {
      await startEvalDemo({ diet: 'veg', allergens: ['peanuts'], city: 'Salem', budget: 500 })
      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-bold text-white">
          {mode === 'login' ? 'Welcome back to Twiggy Genie' : 'Create your Twiggy Genie profile'}
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Dietary rules, allergen checks & budgets are enforced server-side over MCP.
        </p>

        <div className="mt-4 flex rounded-xl bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'signup' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'signup' && (
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />

          {mode === 'signup' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">Default Budget (₹)</label>
                  <input
                    type="number"
                    min={100}
                    max={50000}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">Dietary Preference</label>
                <div className="grid grid-cols-4 gap-2">
                  {DIETS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDiet(d.id)}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                        diet === d.id
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                          : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">Allergens to Block</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGEN_OPTIONS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => toggleAllergen(a)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                        allergens.includes(a)
                          ? 'border-rose-500 bg-rose-500/20 text-rose-300'
                          : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                placeholder="Delivery address (optional)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
              />
            </>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{mode === 'login' ? 'Login' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-4 border-t border-slate-800 pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={handleQuickDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <Sparkles className="h-4 w-4" />
            <span>Quick Eval Session (Veg • No Peanuts • Salem • ₹500)</span>
          </button>
        </div>
      </div>
    </div>
  )
}
