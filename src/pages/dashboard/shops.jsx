import { useState } from 'react'
import axios from 'axios'
import { useUserData } from '../../context/UserDataContext'
import { Navigate } from 'react-router-dom'

export default function Shops() {
  const { shops, setShops, token, user } = useUserData()
  const [showForm, setShowForm] = useState(false)
  const [editShop, setEditShop] = useState(null)
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '', owner: '' })

  // Only admin and seller can access shops
  const canManage = user?.role === 'admin' || user?.role === 'seller'

  // Customer cannot see shops at all — redirect to products
  if (!canManage) {
    return <Navigate to="/dashboard/products" />
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editShop) {
        const res = await axios.put(`http://localhost:3000/api/shops/UpdateShop/${editShop.id}`, form, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setShops(shops.map(s => s.id === editShop.id ? res.data : s))
      } else {
        const res = await axios.post('http://localhost:3000/api/shops/addShop', form, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setShops([res.data, ...shops])
      }
      setForm({ name: '', address: '', phone: '', email: '', owner: '' })
      setShowForm(false)
      setEditShop(null)
    } catch (err) {
      alert('Failed to save shop.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this shop?')) return
    try {
      await axios.delete(`http://localhost:3000/api/shops/deleteShop/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setShops(shops.filter(s => s.id !== id))
    } catch (err) {
      alert('Failed to delete shop.')
    }
  }

  const handleEdit = (shop) => {
    setEditShop(shop)
    setForm({
      name: shop.name,
      address: shop.address,
      phone: shop.phone,
      email: shop.email,
      owner: shop.owner
    })
    setShowForm(true)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Shops</h2>
        <button
          onClick={() => { setShowForm(!showForm); setEditShop(null); setForm({ name: '', address: '', phone: '', email: '', owner: '' }) }}
          className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          {showForm ? 'Cancel' : '+ Add Shop'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="name" value={form.name} onChange={handleChange} placeholder="Shop Name" className="border rounded-lg px-4 py-2 text-sm" required />
          <input name="owner" value={form.owner} onChange={handleChange} placeholder="Owner Name" className="border rounded-lg px-4 py-2 text-sm" />
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="border rounded-lg px-4 py-2 text-sm" />
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" className="border rounded-lg px-4 py-2 text-sm" />
          <textarea name="address" value={form.address} onChange={handleChange} placeholder="Address" className="border rounded-lg px-4 py-2 text-sm md:col-span-2" />
          <div className="md:col-span-2">
            <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 py-2 rounded-lg text-sm">
              {editShop ? 'Update Shop' : 'Create Shop'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">#</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Name</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Owner</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Contact</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shops.map((shop, index) => (
              <tr key={shop.id} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="px-6 py-4 text-gray-400">{index + 1}</td>
                <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">{shop.name}</td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-300">{shop.owner}</td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-300">{shop.phone || shop.email}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(shop)} className="px-3 py-1.5 bg-indigo-50 text-indigo-500 hover:bg-indigo-100 rounded-lg text-xs font-medium transition">Edit</button>
                    <button onClick={() => handleDelete(shop.id)} className="px-3 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-xs font-medium transition">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shops.length === 0 && <p className="text-center text-gray-400 py-8">No shops found. Add one above.</p>}
      </div>
    </div>
  )
}
