import { useState } from 'react'
import axios from 'axios'
import { useUserData } from '../../context/UserDataContext'

export default function Notifications() {
  const { notifications, setNotifications, token, user } = useUserData()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', type: 'info', forAll: true })

  const createNotification = async (e) => {
    e.preventDefault()
    try {
      await axios.post('http://localhost:3000/api/notifications/createNotification', form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setShowForm(false)
      setForm({ title: '', message: '', type: 'info', forAll: true })
      // Notifications will be created by admin, visible to users on next fetch
      alert('Notification sent!')
    } catch (err) {
      alert('Failed to create notification.')
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const markAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:3000/api/notifications/markAsRead/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
    } catch (err) {
      console.error('Failed to mark as read')
    }
  }

  const deleteNotification = async (id) => {
    if (!window.confirm('Delete this notification?')) return
    try {
      await axios.delete(`http://localhost:3000/api/notifications/deleteNotification/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(notifications.filter(n => n.id !== id))
    } catch (err) {
      alert('Failed to delete notification.')
    }
  }

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.read)
    await Promise.all(unread.map(n => markAsRead(n.id)))
  }

  if (notifications.length === 0) {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Notifications</h2>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl text-center text-gray-400 border border-gray-100 dark:border-gray-700">
          No notifications yet.
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Notifications</h2>
        <div className="flex gap-3">
          {user?.role === 'admin' && !showForm && (
            <button onClick={() => setShowForm(true)} className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition">
              + Send Notification
            </button>
          )}
        </div>
      </div>

      {showForm && user?.role === 'admin' && (
        <form onSubmit={createNotification} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 space-y-4">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Send New Notification</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="title" value={form.title} onChange={handleChange} placeholder="Notification Title" className="border rounded-lg px-4 py-2 text-sm" required />
            <select name="type" value={form.type} onChange={handleChange} className="border rounded-lg px-4 py-2 text-sm">
              <option value="info">Info</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
            <textarea name="message" value={form.message} onChange={handleChange} placeholder="Notification message" className="border rounded-lg px-4 py-2 text-sm md:col-span-2" required />
          </div>
          <div className="flex items-center gap-2">
            <input name="forAll" type="checkbox" checked={form.forAll} onChange={handleChange} className="w-4 h-4" />
            <label className="text-sm text-gray-700 dark:text-gray-300">Send to all users</label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg text-sm">Send</button>
            <button type="button" onClick={() => setShowForm(false)} className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`p-4 rounded-2xl border ${
              notification.read
                ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'
                : 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm">{notification.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    notification.type === 'error' ? 'bg-red-100 text-red-500' :
                    notification.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                    notification.type === 'success' ? 'bg-green-100 text-green-500' :
                    'bg-blue-100 text-blue-500'
                  }`}>
                    {notification.type}
                  </span>
                  {!notification.read && (
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                  )}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{notification.message}</p>
                <p className="text-gray-400 text-xs mt-2">
                  {new Date(notification.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 ml-4">
                {!notification.read && (
                  <button onClick={() => markAsRead(notification.id)} className="text-xs text-indigo-500 hover:underline">
                    Mark read
                  </button>
                )}
                <button onClick={() => deleteNotification(notification.id)} className="text-xs text-red-500 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
