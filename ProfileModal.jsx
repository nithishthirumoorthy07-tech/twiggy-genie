import React, { useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const CITIES = ['Salem', 'Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai', 'Delhi']
const DIETS = ['veg', 'jain', 'eggetarian', 'nonveg']
const ALLERGEN_OPTIONS = ['peanuts', 'dairy', 'gluten', 'nuts', 'shellfish', 'soy', 'egg']

export default function ProfileModal({ onClose }) {
  const { user, updateProfile } = useAuth()
  const [city, setCity] = useState(user?.profile?.city || 'Salem')
  const [diet, setDiet] = useState(user?.profile?.diet || 'veg')
  const [allergens, setAllergens] = useState(user?.profile?.allergens || [])
  const [budget, setBudget] = useState(user?.profile?.default_budget || 500)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const toggleAllergen = (a) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await updateProfile({ city, diet, allergens, default_budget: Number(budget) })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
          <X className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-bold text-white">Safety & Dining Profile</h2>
        <p className="mt-0.5 text-xs text-slate-400">{user?.email}</p>

        {error && <p className="mt-3 rounded-lg bg-rose-500/10 p-2 text-xs text-rose-300">{error}</p>}

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Default Budget (₹)</label>
              <input
                type="number"
                min={100}
                max={50000}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Diet Restriction</label>
            <div className="grid grid-cols-4 gap-2">
              {DIETS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiet(d)}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-semibold uppercase ${
                    diet === d ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-slate-950 text-slate-400'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Blocked Allergens</label>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGEN_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAllergen(a)}
                  className={`rounded-full border px-2.5 py-1 text-xs capitalize ${
                    allergens.includes(a) ? 'border-rose-500 bg-rose-500/20 text-rose-300' : 'border-slate-700 bg-slate-950 text-slate-400'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-400"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Profile</span>
          </button>
        </form>
      </div>
    </div>
  )
}
