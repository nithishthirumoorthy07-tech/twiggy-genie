import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import ChatPanel from '../components/ChatPanel'
import CartPanel from '../components/CartPanel'
import ToolTracePanel from '../components/ToolTracePanel'

export default function DashboardPage({ onOrderPlaced }) {
  const { cart, setCart, refreshCart } = useAuth()
  const [messages, setMessages] = useState([])
  const [traces, setTraces] = useState([])
  const [sending, setSending] = useState(false)
  const [cartBusy, setCartBusy] = useState(false)
  const [pendingConfirmation, setPendingConfirmation] = useState(null)
  const [usedModel, setUsedModel] = useState('')

  const handleSend = async (text) => {
    const userMsg = { role: 'user', content: text }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setSending(true)

    try {
      await api.chatStream(text, messages, {
        onTool: (toolEvt) => {
          setTraces((prev) => [toolEvt, ...prev])
        },
        onReply: (payload) => {
          setMessages((prev) => [...prev, { role: 'assistant', content: payload.reply }])
          if (payload.cart) setCart(payload.cart)
          if (payload.confirmation) setPendingConfirmation(payload.confirmation)
          if (payload.used_model) setUsedModel(payload.used_model)
          if (payload.active_order && payload.active_order.status === 'PLACED') {
            setPendingConfirmation(null)
            onOrderPlaced?.(payload.active_order.order_id)
          }
        },
      })
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${err.message}` }])
    } finally {
      setSending(false)
    }
  }

  const handleUpdateQty = async (dishId, qty) => {
    setCartBusy(true)
    try {
      const updated = await api.updateCartItem(dishId, qty)
      setCart(updated)
      setPendingConfirmation(null)
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Guardrail blocked update: ${err.message}` }])
    } finally {
      setCartBusy(false)
    }
  }

  const handleRemove = async (dishId) => {
    setCartBusy(true)
    try {
      const updated = await api.removeCartItem(dishId)
      setCart(updated)
      setPendingConfirmation(null)
    } finally {
      setCartBusy(false)
    }
  }

  const handleClear = async () => {
    setCartBusy(true)
    try {
      const updated = await api.clearCart()
      setCart(updated)
      setPendingConfirmation(null)
    } finally {
      setCartBusy(false)
    }
  }

  const handlePreviewOrder = async () => {
    setCartBusy(true)
    try {
      const prev = await api.previewOrder()
      setPendingConfirmation(prev)
      setTraces((old) => [
        {
          tool: 'preview_order',
          label: 'Preparing order preview...',
          args: {},
          status: 'ok',
          summary: `Confirmation ready: ${prev.confirmation_id}`,
          result: prev,
        },
        ...old,
      ])
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Cannot preview order: ${err.message}` }])
    } finally {
      setCartBusy(false)
    }
  }

  const handleConfirmOrder = async (confirmationId, highValueConfirmed) => {
    setSending(true)
    try {
      const order = await api.placeOrder(confirmationId, null, highValueConfirmed)
      setPendingConfirmation(null)
      await refreshCart()
      setTraces((old) => [
        {
          tool: 'place_order',
          label: 'Placing your order...',
          args: { confirmation_id: confirmationId, high_value_confirmed: highValueConfirmed },
          status: 'ok',
          summary: `Order ${order.order_id} placed (${order.status})`,
          result: order,
        },
        ...old,
      ])
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Order **${order.order_id}** placed at **${order.restaurant_name}**! Total: ₹${order.total_amount.toFixed(2)} • Status: ${order.status} • ETA ~${order.estimated_delivery_min} mins.`,
        },
      ])
      onOrderPlaced?.(order.order_id)
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Order blocked: ${err.message}` }])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChatPanel
            messages={messages}
            sending={sending}
            onSend={handleSend}
            pendingConfirmation={pendingConfirmation}
            onConfirmOrder={handleConfirmOrder}
            usedModel={usedModel}
          />
        </div>
        <div className="lg:col-span-4">
          <CartPanel
            cart={cart}
            busy={cartBusy}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemove}
            onClear={handleClear}
            onPreviewOrder={handlePreviewOrder}
          />
        </div>
        <div className="lg:col-span-3">
          <ToolTracePanel traces={traces} />
        </div>
      </div>
    </div>
  )
}
