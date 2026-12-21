import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, setToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshCart = useCallback(async () => {
    try {
      const c = await api.getCart()
      setCart(c)
      return c
    } catch {
      return null
    }
  }, [])

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('twiggy_token')
    if (!token) {
      setUser(null)
      setCart(null)
      setLoading(false)
      return
    }
    try {
      const me = await api.me()
      setUser(me)
      await refreshCart()
    } catch {
      setToken('')
      setUser(null)
      setCart(null)
    } finally {
      setLoading(false)
    }
  }, [refreshCart])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  const login = async (email, password) => {
    const res = await api.login({ email, password })
    setToken(res.access_token)
    setUser(res.user)
    await refreshCart()
    return res.user
  }

  const register = async (payload) => {
    const res = await api.register(payload)
    setToken(res.access_token)
    setUser(res.user)
    await refreshCart()
    return res.user
  }

  const startEvalDemo = async (profile = { diet: 'veg', allergens: ['peanuts'], city: 'Salem', budget: 500 }) => {
    const res = await api.createEvalToken(profile)
    setToken(res.token)
    const me = await api.me()
    setUser(me)
    await refreshCart()
    return me
  }

  const updateProfile = async (payload) => {
    const updated = await api.updateProfile(payload)
    setUser(updated)
    await refreshCart()
    return updated
  }

  const logout = () => {
    setToken('')
    setUser(null)
    setCart(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        cart,
        setCart,
        loading,
        login,
        register,
        startEvalDemo,
        updateProfile,
        refreshCart,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
