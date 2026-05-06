import { useEffect, useState } from 'react'
import axios from 'axios'
import { useUserData } from '../../context/UserDataContext'
import { Navigate } from 'react-router-dom'

export default function Users() {
  const { token, user } = useUserData()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const canManage = user?.role === 'admin' || user?.role === 'seller'

  const fetchUsers = async () => {
    if (!token) {
      setError('You are not logged in.')
      setLoading(false)
      return
    }
    try {
      const res = await axios.get('http://localhost:3000/api/users/getAllUser', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUsers(res.data)
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Unauthorized. Please login again.')
      } else if (err.response?.status === 403) {
        setError('Access denied. Admins and sellers only.')
      } else {
        setError('Failed to fetch users.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    try {
      await axios.delete(`http://localhost:3000/api/users/deleteUser/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUsers(users.filter((u) => u.id !== id))
    } catch (err) {
      alert('Failed to delete user.')
    }
  }

  const handleUpdate = async (u) => {
    const newName = prompt('Enter new name:', u.fullName)
    if (!newName) return
    try {
      await axios.put(
        `http://localhost:3000/api/users/UpdateUser/${u.id}`,
        { fullName: newName },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setUsers(users.map((item) => item.id === u.id ? { ...item, fullName: newName } : item))
    } catch (err) {
      alert('Failed to update user.')
    }
  }

  useEffect(() => {
    if (canManage) fetchUsers()
    else setLoading(false)
  }, [token])

  // ✅ Redirect AFTER all hooks
  if (!canManage) return <Navigate to="/dashboard/products" />

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-gray-400">Loading users...</p>
    </div>
  )

  if (error) return (
    <div className="bg-red-50 text-red-500 px-4 py-3 rounded-lg">
      {error}
    </div>
  )

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6">All Users</h2>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">#</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Full Name</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Email</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Role</th>
              {user?.role === 'admin' && (
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {users.map((u, index) => (
              <tr key={u.id} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="px-6 py-4 text-gray-400">{index + 1}</td>
                <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">{u.fullName}</td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-300">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${u.role === 'admin' ? 'bg-red-100 text-red-500' :
                      u.role === 'seller' ? 'bg-indigo-100 text-indigo-500' :
                      'bg-green-100 text-green-500'}`}>
                    {u.role}
                  </span>
                </td>
                {user?.role === 'admin' && (
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdate(u)}
                        className="px-3 py-1.5 bg-indigo-50 text-indigo-500 hover:bg-indigo-100 rounded-lg text-xs font-medium transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="px-3 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-xs font-medium transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <p className="text-center text-gray-400 py-8">No users found.</p>
        )}
      </div>
    </div>
  )
}
