import React from 'react'
import { ArrowRight, Lock, ShieldCheck, Sparkles, Store, Terminal, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const EXAMPLES = [
  'Order something spicy under ₹300 that arrives in 30 minutes, no peanuts, I am vegetarian.',
  'Find me a Jain-friendly spicy sabzi in Salem under ₹250.',
  'Show me my cart and preview my order.',
  'Track my latest delivery status.',
]

export default function LandingPage({ onExplore, onOpenAuth, onLaunchDemo }) {
  const { user } = useAuth()

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
      <div className="text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Built on Official MCP Streamable HTTP • 8 Typed Tools</span>
        </div>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
          Order food from any{' '}
          <span className="bg-gradient-to-r from-orange-400 via-amber-400 to-emerald-400 bg-clip-text text-transparent">
            AI assistant
          </span>
          , over MCP.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base text-slate-400 sm:text-lg">
          Twiggy Genie connects natural-language ordering with deterministic backend guardrails—
          enforcing diets, allergens, budgets, prompt-injection defense, and single-use confirmation IDs.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={user ? onLaunchDemo : () => onOpenAuth('signup')}
            className="flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-orange-500/25 transition hover:bg-orange-400"
          >
            <span>{user ? 'Open Genie Dashboard' : 'Start Ordering with Genie'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            onClick={onExplore}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
          >
            <Store className="h-4 w-4" />
            <span>Explore Restaurants</span>
          </button>
        </div>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Code-Enforced Guardrails',
            desc: 'Allergens, unknown allergen sheets, veg/Jain/eggetarian diets, closed kitchens, and ₹2,000+ high-value thresholds are enforced in backend Python.',
          },
          {
            icon: Terminal,
            title: 'Real Remote MCP Server',
            desc: 'Authenticated Streamable HTTP endpoint at /mcp exposes 8 typed tools shared identically by Genie, Claude, ChatGPT, and MCP Inspector.',
          },
          {
            icon: Lock,
            title: 'Cryptographic Confirmations',
            desc: 'Orders require a server-side single-use confirmation_id from preview_order bound to the user and exact cart snapshot.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
          <Zap className="h-3.5 w-3.5" />
          <span>Try Example Prompts</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {EXAMPLES.map((p) => (
            <button
              key={p}
              onClick={user ? onLaunchDemo : () => onOpenAuth('signup')}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-left text-xs text-slate-300 transition hover:border-orange-500/40 hover:text-white"
            >
              “{p}”
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
