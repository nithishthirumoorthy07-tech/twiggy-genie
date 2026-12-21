import React from 'react'
import { AlertTriangle, Clock, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'

export default function CartPanel({ cart, busy, onUpdateQty, onRemove, onClear, onPreviewOrder }) {
  const items = cart?.items || []

  return (
    <div className="flex h-[calc(100vh-110px)] flex-col rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-white">Live Cart</h2>
        </div>
        {items.length > 0 && (
          <button onClick={onClear} className="text-[11px] font-medium text-rose-400 hover:underline">
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {!items.length ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
            <ShoppingBag className="mb-2 h-8 w-8 opacity-40" />
            <p className="text-xs">Your cart is empty.</p>
            <p className="mt-1 text-[11px] text-slate-600">Ask Genie or add dishes from Restaurants.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {cart.restaurant && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <p className="text-xs font-bold text-white">{cart.restaurant.name}</p>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <Clock className="h-3 w-3 text-orange-400" />
                  <span>ETA ~{cart.estimated_delivery_min} mins</span>
                  <span>•</span>
                  <span>{cart.restaurant.area}</span>
                </div>
              </div>
            )}

            {items.map((item) => (
              <div key={item.dish_id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400 capitalize">
                      {item.diet_type} • {item.spice_level} • ₹{item.unit_price.toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => onRemove(item.dish_id)}
                    disabled={busy}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 p-0.5">
                    <button
                      onClick={() => onUpdateQty(item.dish_id, item.quantity - 1)}
                      disabled={busy}
                      className="rounded p-1 text-slate-300 hover:bg-slate-800"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQty(item.dish_id, item.quantity + 1)}
                      disabled={busy}
                      className="rounded p-1 text-slate-300 hover:bg-slate-800"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="text-xs font-bold text-white">₹{item.line_total.toFixed(2)}</span>
                </div>
              </div>
            ))}

            {cart.warnings?.length > 0 && (
              <div className="space-y-1.5">
                {cart.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="border-t border-slate-800 bg-slate-950/60 p-4 text-xs">
          <div className="space-y-1.5 text-slate-300">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery fee</span>
              <span>{cart.delivery_fee === 0 ? 'FREE' : `₹${cart.delivery_fee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between">
              <span>Packaging & GST</span>
              <span>₹{(cart.packaging_fee + cart.taxes).toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold text-white">
              <span>Total</span>
              <span>₹{cart.total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={onPreviewOrder}
            disabled={busy}
            className="mt-3 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            Preview Order & Get Confirmation ID
          </button>
        </div>
      )}
    </div>
  )
}
