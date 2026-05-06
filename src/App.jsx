import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/landingpage'
import Login from './pages/login'
import Register from './pages/register'
import ForgotPassword from './pages/forgotpassword'
import Dashboard from './pages/dashboard/index'
import Users from './pages/dashboard/users'
import Shops from './pages/dashboard/shops'
import Products from './pages/dashboard/products'
import Settings from './pages/dashboard/settings'
import Notifications from './pages/dashboard/notifications'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/dashboard" element={<Dashboard />}>
        <Route path="users" element={<Users />} />
        <Route path="shops" element={<Shops />} />
        <Route path="products" element={<Products />} />
        <Route path="settings" element={<Settings />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>
    </Routes>
  )
}

export default App