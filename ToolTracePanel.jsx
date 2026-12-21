import React, { useState } from 'react'
import { Activity, CheckCircle2, ChevronDown, ChevronRight, XCircle } from 'lucide-react'

export default function ToolTracePanel({ traces }) {
  const [openIdx, setOpenIdx] = useState(null)

  return (
    <div className="flex h-[calc(100vh-110px)] flex-col rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-bold text-white">MCP Tool Trace</h2>
        </div>
        <span className="text-[10px] font-medium text-slate-400">{traces.length} calls</span>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {traces.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
            <Activity className="mb-2 h-8 w-8 opacity-40" />
            <p className="text-xs">Live MCP tool executions appear here.</p>
            <p className="mt-1 text-[11px] text-slate-600">Real server-side traces, never mocked.</p>
          </div>
        ) : (
          traces.map((t, idx) => {
            const expanded = openIdx === idx
            const ok = t.status !== 'error'
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5 text-xs"
              >
                <button
                  onClick={() => setOpenIdx(expanded ? null : idx)}
                  className="flex w-full items-start gap-2 text-left"
                >
                  {ok ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] font-bold text-sky-300">{t.tool}</p>
                    <p className="text-[11px] text-slate-300">{t.label}</p>
                    {t.summary && (
                      <p className={`mt-0.5 text-[10px] ${ok ? 'text-slate-400' : 'text-rose-300'}`}>
                        {t.summary}
                      </p>
                    )}
                  </div>
                  {expanded ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                  )}
                </button>
                {expanded && (
                  <pre className="mt-2 max-h-44 overflow-auto rounded-lg bg-slate-900 p-2 text-[10px] text-slate-300">
                    {JSON.stringify({ args: t.args, result: t.result }, null, 2)}
                  </pre>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
