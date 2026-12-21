import React, { useEffect, useState } from 'react'
import { CheckCircle2, Clock, Loader2, Package, RefreshCw, X, XCircle } from 'lucide-react'
import { api } from '../services/api'

const STEPS = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED']

export default function OrderTrackerModal({ initialOrderId = null, onClose }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  const loadOrder = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.trackOrder(initialOrderId || undefined)
      setOrder(data)
    } catch (err) {
      setError(err.message)
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrder()
    const timer = setInterval(loadOrder, 6000)
    return () => clearInterval(timer)
  }, [initialOrderId])

  const handleCancel = async () => {
    if (!order) return
    setCancelling(true)
    try {
      const updated = await api.cancelOrder(order.order_id, 'Cancelled from Order Tracker')
      setOrder(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setCancelling(false)
    }
  }

  const currentIdx = order ? STEPS.indexOf(order.status) : -1
  const canCancel = order && ['PLACED', 'ACCEPTED', 'PREPARING'].includes(order.status)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <Package className="h-5 w-5 text-orange-400" />
          <h2 className="text-lg font-bold text-white">Live Order Tracker</h2>
          <button onClick={loadOrder} className="ml-auto mr-6 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {loading && !order ? (
          <div className="flex items-center justify-center py-12 text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading order status...
          </div>
        ) : error && !order ? (
          <div className="py-10 text-center text-sm text-slate-400">{error}</div>
        ) : order ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <div>
                <p className="font-mono text-xs text-slate-400">{order.order_id}</p>
                <p className="font-semibold text-white">{order.restaurant_name}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  order.status === 'CANCELLED'
                    ? 'bg-rose-500/20 text-rose-300'
                    : order.status === 'DELIVERED'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-orange-500/20 text-orange-300'
                }`}
              >
                {order.status}
              </span>
            </div>

            {order.status === 'CANCELLED' ? (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                <XCircle className="h-5 w-5" />
                <span>This order was cancelled.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {STEPS.map((step, idx) => {
                  const done = idx <= currentIdx
                  return (
                    <div key={step} className="flex items-center gap-3">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Clock className="h-4 w-4 text-slate-600" />
                      )}
                      <span className={`text-xs font-medium ${done ? 'text-white' : 'text-slate-500'}`}>
                        {step.replace(/_/g, ' ')}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
              <div className="space-y-1">
                {order.items?.map((item) => (
                  <div key={item.dish_id} className="flex justify-between text-slate-300">
                    <span>{item.quantity}x {item.name}</span>
                    <span>₹{item.line_total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-800 pt-2 font-bold text-white">
                <span>Total • ETA ~{order.estimated_delivery_min} mins</span>
                <span>₹{order.total_amount.toFixed(2)}</span>
              </div>
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
