import React, { useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, Send, ShieldCheck, Sparkles } from 'lucide-react'

const QUICK_PROMPTS = [
  'Order something spicy under ₹300 that arrives in 30 minutes, no peanuts, I am vegetarian.',
  'Show me my cart',
  'Track my delivery',
  'Cancel my order',
]

export default function ChatPanel({
  messages,
  sending,
  onSend,
  pendingConfirmation,
  onConfirmOrder,
  usedModel,
}) {
  const [input, setInput] = useState('')
  const [highValAck, setHighValAck] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, pendingConfirmation, sending])

  const submit = (e) => {
    e.preventDefault()
    if (!input.trim() || sending) return
    onSend(input.trim())
    setInput('')
  }

  return (
    <div className="flex h-[calc(100vh-110px)] flex-col rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-orange-400" />
          <h2 className="text-sm font-bold text-white">Genie AI Assistant</h2>
        </div>
        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
          {usedModel || 'MCP Ready'}
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="space-y-4 py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">What are you craving today?</h3>
              <p className="mt-1 text-xs text-slate-400">
                Every request runs through live MCP tools with strict diet, allergen & budget checks.
              </p>
            </div>
            <div className="grid gap-2 text-left">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => onSend(q)}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300 transition hover:border-orange-500/40 hover:text-white"
                >
                  “{q}”
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-orange-500 text-white'
                  : 'border border-slate-800 bg-slate-950 text-slate-200'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {pendingConfirmation && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>Explicit Confirmation Required</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
              {pendingConfirmation.restaurant?.name} •{' '}
              <span className="font-bold text-white">₹{pendingConfirmation.total_amount?.toFixed(2)}</span> •
              ETA ~{pendingConfirmation.estimated_delivery_min} mins
            </p>
            <p className="mt-1 font-mono text-[10px] text-emerald-400/90">
              ID: {pendingConfirmation.confirmation_id}
            </p>

            {pendingConfirmation.requires_high_value_ack && (
              <label className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div className="flex-1">
                  <span>This order exceeds ₹2,000. Check to explicitly confirm:</span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={highValAck}
                      onChange={(e) => setHighValAck(e.target.checked)}
                      className="rounded border-amber-500"
                    />
                    <span className="font-semibold">I confirm this high-value order</span>
                  </div>
                </div>
              </label>
            )}

            <button
              onClick={() => onConfirmOrder(pendingConfirmation.confirmation_id, highValAck)}
              disabled={sending || (pendingConfirmation.requires_high_value_ack && !highValAck)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm & Place Order (₹{pendingConfirmation.total_amount?.toFixed(2)})</span>
            </button>
          </div>
        )}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
            <span>Genie is calling MCP tools...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="border-t border-slate-800 p-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Order spicy veg food under ₹300, no peanuts..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="flex items-center justify-center rounded-xl bg-orange-500 px-4 text-white transition hover:bg-orange-400 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  )
}
