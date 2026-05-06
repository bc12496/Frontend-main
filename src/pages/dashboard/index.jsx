import { Outlet, Navigate } from 'react-router-dom'
import Sidebar from '../../component/sidebar'
import TopBar from '../../component/topbar'
import { useUserData } from '../../context/UserDataContext'

export default function Dashboard() {
  const { user, loading, error, logout } = useUserData()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    )
  }

  // If not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="bg-red-50 text-red-500 px-6 py-4 rounded-lg">{error}</div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="ml-56 flex-1 flex flex-col">
        <TopBar />
        <main className="mt-16 p-8">
          {user && (
            <div className="mb-6 text-sm text-gray-500">
              Welcome, <span className="font-semibold text-gray-800 dark:text-white">{user.fullName}</span>
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold
                ${user.role === 'admin' ? 'bg-red-100 text-red-500' :
                  user.role === 'seller' ? 'bg-indigo-100 text-indigo-500' :
                  'bg-green-100 text-green-500'}`}>
                {user.role}
              </span>
              <button onClick={logout} className="ml-4 text-red-500 hover:underline">Logout</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
