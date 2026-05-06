import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUserData } from '../context/UserDataContext'

export default function TopBar() {
  const navigate = useNavigate()
  const { user } = useUserData()
  const [dark, setDark] = useState(false)

  const toggleDark = () => {
    setDark(!dark)
    document.documentElement.classList.toggle('dark')
  }

  // Get first letter of name for avatar
  const avatarLetter = user?.fullName?.charAt(0)?.toUpperCase() || 'U'

  return (
    <div className="h-16 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between px-6 fixed top-0 left-56 right-0 z-10">
      <h1 className="text-base font-semibold text-gray-800 dark:text-white">Dashboard</h1>
      <div className="flex items-center gap-4">

        {/* Notifications bell */}
        <button
          className="relative text-gray-500 dark:text-gray-300 hover:text-indigo-500 transition"
          onClick={() => navigate('/dashboard/notifications')}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
        </button>

        {/* Dark mode toggle */}
        <button onClick={toggleDark} className="text-gray-500 dark:text-gray-300 hover:text-indigo-500 transition">
          {dark ? (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold cursor-pointer">
          {avatarLetter}
        </div>
      </div>
    </div>
  )
}
