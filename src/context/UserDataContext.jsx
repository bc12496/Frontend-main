import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const UserDataContext = createContext()

// Helper to safely extract array from API response
const toArray = (data) => {
  if (Array.isArray(data)) return data
  if (data?.products) return data.products
  if (data?.shops) return data.shops
  if (data?.data) return data.data
  return []
}

export function UserDataProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [products, setProducts] = useState([])
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAllData = async (authToken) => {
    if (!authToken) {
      setLoading(false)
      return
    }

    try {
      const headers = { Authorization: `Bearer ${authToken}` }

      const [productsRes, shopsRes] = await Promise.all([
        axios.get('http://localhost:3000/api/products/getAllProducts', { headers }),
        axios.get('http://localhost:3000/api/shops/getAllShops', { headers }),
      ])

      setProducts(toArray(productsRes.data))
      setShops(toArray(shopsRes.data))
      setError(null)
    } catch (err) {
      console.error('Failed to fetch data:', err)
      if (err.response?.status === 401) {
        handleLogout()
        setError('Session expired. Please login again.')
      } else {
        setError('Failed to load data. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchAllData(token)
    } else {
      setLoading(false)
    }
  }, [token])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setProducts([])
    setShops([])
    navigate('/login')
  }

  const refreshProducts = async () => {
    if (!token) return
    try {
      const res = await axios.get('http://localhost:3000/api/products/getAllProducts', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setProducts(toArray(res.data))
    } catch (err) {
      if (err.response?.status === 401) handleLogout()
    }
  }

  const refreshShops = async () => {
    if (!token) return
    try {
      const res = await axios.get('http://localhost:3000/api/shops/getAllShops', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setShops(toArray(res.data))
    } catch (err) {
      if (err.response?.status === 401) handleLogout()
    }
  }

  const value = {
    user,
    token,
    setUser,
    setToken,
    products,
    setProducts,
    shops,
    setShops,
    loading,
    error,
    logout: handleLogout,
    refreshProducts,
    refreshShops,
  }

  return (
    <UserDataContext.Provider value={value}>
      {children}
    </UserDataContext.Provider>
  )
}

export function useUserData() {
  const context = useContext(UserDataContext)
  if (!context) {
    throw new Error('useUserData must be used within UserDataProvider')
  }
  return context
}
