import { useState } from 'react'
import axios from 'axios'
import { useUserData } from '../../context/UserDataContext'

export default function Settings() {
  const { settings, setSettings, token, refreshSettings } = useUserData()
  const [localSettings, setLocalSettings] = useState(settings || { siteName: '', currency: '', taxRate: '', maintenanceMode: false })
  const [saved, setSaved] = useState(false)

  useState(() => {
    if (settings) {
      setLocalSettings({
        siteName: settings.siteName || '',
        currency: settings.currency || '',
        taxRate: settings.taxRate || '',
        maintenanceMode: settings.maintenanceMode || false
      })
    }
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setLocalSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.put('http://localhost:3000/api/settings/updateSettings', localSettings, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSettings(localSettings)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      alert('Failed to save settings.')
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Settings</h2>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        {saved && <div className="bg-green-50 text-green-500 px-4 py-2 rounded-lg mb-4 text-sm">Settings saved successfully!</div>}
        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Site Name</label>
            <input name="siteName" value={settings.siteName} onChange={handleChange} className="w-full border rounded-lg px-4 py-2.5 text-sm" required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Currency</label>
            <select name="currency" value={settings.currency} onChange={handleChange} className="w-full border rounded-lg px-4 py-2.5 text-sm">
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Tax Rate (%)</label>
            <input name="taxRate" type="number" step="0.01" value={settings.taxRate} onChange={handleChange} className="w-full border rounded-lg px-4 py-2.5 text-sm" required />
          </div>
          <div className="flex items-center gap-3">
            <input name="maintenanceMode" type="checkbox" checked={settings.maintenanceMode} onChange={handleChange} className="w-4 h-4" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Maintenance Mode</label>
          </div>
          <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 py-2.5 rounded-lg transition text-sm">
            Save Settings
          </button>
        </form>
      </div>
    </div>
  )
}
