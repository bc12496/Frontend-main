import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import path from 'path'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// Middleware
app.use(cors())
app.use(express.json())

// File-based database paths
const DB_PATHS = {
  users: './data/users.json',
  products: './data/products.json',
  shops: './data/shops.json',
  notifications: './data/notifications.json',
  settings: './data/settings.json'
}

// Ensure data directory exists
mkdirSync('./data', { recursive: true })

// Initialize DB files if they don't exist
Object.values(DB_PATHS).forEach(path => {
  if (!existsSync(path)) writeFileSync(path, '[]')
})

// Helper functions to read/write data
const readData = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return []
  }
}

const writeData = (path, data) => {
  writeFileSync(path, JSON.stringify(data, null, 2))
}

// Initialize settings if empty
let settings = readData(DB_PATHS.settings)
if (settings.length === 0) {
  settings = [{
    siteName: 'NGP Store',
    currency: 'USD',
    taxRate: 0.1,
    maintenanceMode: false
  }]
  writeData(DB_PATHS.settings, settings)
}

// ============ AUTH ROUTES ============

// Register
app.post('/protected/register', async (req, res) => {
  try {
    const { fullName, email, password, phoneNumber, location, role, age, date_of_birth, gender, type } = req.body

    const users = readData(DB_PATHS.users)
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ message: 'User already exists' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = {
      id: Date.now().toString(),
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
      location,
      role: role || 'customer',
      age,
      date_of_birth,
      gender,
      type: type || 'user',
      createdAt: new Date().toISOString()
    }

    users.push(user)
    writeData(DB_PATHS.users, users)

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' })

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user.id, name: user.fullName, email: user.email, role: user.role }
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ message: 'Registration failed' })
  }
})

// Login
app.post('/protected/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const users = readData(DB_PATHS.users)
    const user = users.find(u => u.email === email)
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' })

    res.json({
      token,
      user: { id: user.id, name: user.fullName, email: user.email, role: user.role }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Login failed' })
  }
})

// Get current user
app.get('/protected/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    const users = readData(DB_PATHS.users)
    const user = users.find(u => u.id === decoded.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ id: user.id, name: user.fullName, email: user.email, role: user.role })
  } catch (error) {
    console.error('Get user error:', error)
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token' })
    res.status(500).json({ message: 'Failed to get user' })
  }
})

// ============ PRODUCTS ROUTES ============

app.get('/api/products/getAllProducts', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    const products = readData(DB_PATHS.products)
    res.json(products)
  } catch (error) {
    console.error('Get products error:', error)
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token' })
    res.status(500).json({ message: 'Failed to fetch products' })
  }
})

app.post('/api/products/addProduct', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    if (decoded.role !== 'admin' && decoded.role !== 'seller') {
      return res.status(403).json({ message: 'Only admin or seller can add products' })
    }

    const { name, description, price, stock, category, image } = req.body
    const products = readData(DB_PATHS.products)
    const product = {
      id: Date.now().toString(),
      name,
      description,
      price: Number(price),
      stock: Number(stock),
      category,
      image: image || '',
      sellerId: decoded.id,
      createdAt: new Date().toISOString()
    }
    products.unshift(product)
    writeData(DB_PATHS.products, products)
    res.status(201).json(product)
  } catch (error) {
    console.error('Add product error:', error)
    res.status(500).json({ message: 'Failed to add product' })
  }
})

app.delete('/api/products/deleteProduct/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const products = readData(DB_PATHS.products)
    const index = products.findIndex(p => p.id === id)
    if (index === -1) return res.status(404).json({ message: 'Product not found' })

    products.splice(index, 1)
    writeData(DB_PATHS.products, products)
    res.json({ message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Delete product error:', error)
    res.status(500).json({ message: 'Failed to delete product' })
  }
})

app.put('/api/products/UpdateProduct/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const { name, description, price, stock, category, image } = req.body
    const products = readData(DB_PATHS.products)
    const product = products.find(p => p.id === id)
    if (!product) return res.status(404).json({ message: 'Product not found' })

    if (name) product.name = name
    if (description) product.description = description
    if (price) product.price = Number(price)
    if (stock) product.stock = Number(stock)
    if (category) product.category = category
    if (image) product.image = image

    writeData(DB_PATHS.products, products)
    res.json(product)
  } catch (error) {
    console.error('Update product error:', error)
    res.status(500).json({ message: 'Failed to update product' })
  }
})

// ============ SHOPS ROUTES ============

app.get('/api/shops/getAllShops', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    const shops = readData(DB_PATHS.shops)
    res.json(shops)
  } catch (error) {
    console.error('Get shops error:', error)
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token' })
    res.status(500).json({ message: 'Failed to fetch shops' })
  }
})

app.post('/api/shops/addShop', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    if (decoded.role !== 'admin' && decoded.role !== 'seller') {
      return res.status(403).json({ message: 'Only admin or seller can add shops' })
    }

    const { name, address, phone, email, owner } = req.body
    const shops = readData(DB_PATHS.shops)
    const shop = {
      id: Date.now().toString(),
      name,
      address,
      phone,
      email,
      owner,
      createdAt: new Date().toISOString()
    }
    shops.unshift(shop)
    writeData(DB_PATHS.shops, shops)
    res.status(201).json(shop)
  } catch (error) {
    console.error('Add shop error:', error)
    res.status(500).json({ message: 'Failed to add shop' })
  }
})

app.delete('/api/shops/deleteShop/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const shops = readData(DB_PATHS.shops)
    const index = shops.findIndex(s => s.id === id)
    if (index === -1) return res.status(404).json({ message: 'Shop not found' })

    shops.splice(index, 1)
    writeData(DB_PATHS.shops, shops)
    res.json({ message: 'Shop deleted successfully' })
  } catch (error) {
    console.error('Delete shop error:', error)
    res.status(500).json({ message: 'Failed to delete shop' })
  }
})

app.put('/api/shops/UpdateShop/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const { name, address, phone, email, owner } = req.body
    const shops = readData(DB_PATHS.shops)
    const shop = shops.find(s => s.id === id)
    if (!shop) return res.status(404).json({ message: 'Shop not found' })

    if (name) shop.name = name
    if (address) shop.address = address
    if (phone) shop.phone = phone
    if (email) shop.email = email
    if (owner) shop.owner = owner

    writeData(DB_PATHS.shops, shops)
    res.json(shop)
  } catch (error) {
    console.error('Update shop error:', error)
    res.status(500).json({ message: 'Failed to update shop' })
  }
})

// ============ SETTINGS ROUTES ============

app.get('/api/settings/getSettings', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    const settingsData = readData(DB_PATHS.settings)
    res.json(settingsData[0] || { siteName: 'NGP Store', currency: 'USD', taxRate: 0.1, maintenanceMode: false })
  } catch (error) {
    console.error('Get settings error:', error)
    res.status(500).json({ message: 'Failed to fetch settings' })
  }
})

app.put('/api/settings/updateSettings', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }

    const { siteName, currency, taxRate, maintenanceMode } = req.body
    const settingsData = readData(DB_PATHS.settings)
    if (settingsData.length === 0) {
      settingsData.push({ siteName: 'NGP Store', currency: 'USD', taxRate: 0.1, maintenanceMode: false })
    }

    if (siteName !== undefined) settingsData[0].siteName = siteName
    if (currency !== undefined) settingsData[0].currency = currency
    if (taxRate !== undefined) settingsData[0].taxRate = Number(taxRate)
    if (maintenanceMode !== undefined) settingsData[0].maintenanceMode = Boolean(maintenanceMode)

    writeData(DB_PATHS.settings, settingsData)
    res.json(settingsData[0])
  } catch (error) {
    console.error('Update settings error:', error)
    res.status(500).json({ message: 'Failed to update settings' })
  }
})

// ============ NOTIFICATIONS ROUTES ============

app.get('/api/notifications/getMyNotifications', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const notifications = readData(DB_PATHS.notifications)
    const userNotifications = notifications.filter(n => n.userId === decoded.id || n.forAll)
    res.json(userNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
  } catch (error) {
    console.error('Get notifications error:', error)
    res.status(500).json({ message: 'Failed to fetch notifications' })
  }
})

app.get('/api/notifications/getAllNotifications', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }
    const notifications = readData(DB_PATHS.notifications)
    res.json(notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
  } catch (error) {
    console.error('Get all notifications error:', error)
    res.status(500).json({ message: 'Failed to fetch notifications' })
  }
})

app.post('/api/notifications/createNotification', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }

    const { title, message, type, forAll, userId } = req.body
    const notifications = readData(DB_PATHS.notifications)
    const notification = {
      id: Date.now().toString(),
      title,
      message,
      type: type || 'info',
      forAll: Boolean(forAll),
      userId: userId || null,
      read: false,
      createdAt: new Date().toISOString()
    }
    notifications.push(notification)
    writeData(DB_PATHS.notifications, notifications)
    res.status(201).json(notification)
  } catch (error) {
    console.error('Create notification error:', error)
    res.status(500).json({ message: 'Failed to create notification' })
  }
})

app.put('/api/notifications/markAsRead/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const notifications = readData(DB_PATHS.notifications)
    const notification = notifications.find(n => n.id === id)
    if (!notification) return res.status(404).json({ message: 'Notification not found' })
    if (!notification.forAll && notification.userId !== decoded.id) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    notification.read = true
    writeData(DB_PATHS.notifications, notifications)
    res.json(notification)
  } catch (error) {
    console.error('Mark notification error:', error)
    res.status(500).json({ message: 'Failed to mark notification' })
  }
})

app.delete('/api/notifications/deleteNotification/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const notifications = readData(DB_PATHS.notifications)
    const index = notifications.findIndex(n => n.id === id)
    if (index === -1) return res.status(404).json({ message: 'Notification not found' })
    if (notifications[index].userId !== decoded.id && !notifications[index].forAll) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    notifications.splice(index, 1)
    writeData(DB_PATHS.notifications, notifications)
    res.json({ message: 'Notification deleted' })
  } catch (error) {
    console.error('Delete notification error:', error)
    res.status(500).json({ message: 'Failed to delete notification' })
  }
})

// ============ USER ROUTES ============

app.get('/api/users/getAllUser', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }
    const users = readData(DB_PATHS.users)
    const userList = users.map(u => ({
      id: u.id,
      name: u.fullName,
      email: u.email,
      role: u.role
    }))
    res.json(userList)
  } catch (error) {
    console.error('Get users error:', error)
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token' })
    res.status(500).json({ message: 'Failed to fetch users' })
  }
})

app.delete('/api/users/deleteUser/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const users = readData(DB_PATHS.users)
    const index = users.findIndex(u => u.id === id)
    if (index === -1) return res.status(404).json({ message: 'User not found' })

    users.splice(index, 1)
    writeData(DB_PATHS.users, users)
    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Delete user error:', error)
    res.status(500).json({ message: 'Failed to delete user' })
  }
})

app.put('/api/users/UpdateUser/:id', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'No token provided' })
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)

    const { id } = req.params
    const { name } = req.body
    const users = readData(DB_PATHS.users)
    const user = users.find(u => u.id === id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.fullName = name
    writeData(DB_PATHS.users, users)
    res.json({ id: user.id, name: user.fullName, email: user.email, role: user.role })
  } catch (error) {
    console.error('Update user error:', error)
    res.status(500).json({ message: 'Failed to update user' })
  }
})

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`)
  console.log(`Data directory: ${path.resolve('./data')}`)
})
