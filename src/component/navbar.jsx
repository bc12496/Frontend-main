import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()

  return (
    <nav className="flex justify-between items-center px-8 py-4 border-b border-gray-100">
      <span className="font-extrabold text-lg text-gray-900">
        BIRORI<span className="text-indigo-500">STORE 🤓</span>
      </span>
      <div className="flex gap-3">
        <button
          onClick={() => navigate('/login')}
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-500 transition"
        >
          Login
        </button>
        <button
          onClick={() => navigate('/register')}
          className="px-4 py-2 text-sm font-medium bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
        >
          Register
        </button>
      </div>
    </nav>
  )
}