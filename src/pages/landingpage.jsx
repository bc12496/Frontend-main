import Navbar from '../component/navbar'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Navbar />

      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center px-6 mt-32">
        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
          Welcome to <span className="text-indigo-500">B.H Store 😅</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-md mb-8">
          Your one-stop shop for everything. Browse products, manage orders, and more.
        </p>
        <div className="flex gap-4">
          <a
            href="/login"
            className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Get Started
          </a>
          <a
            href="/register"
            className="border border-gray-200 hover:border-indigo-400 text-gray-600 hover:text-indigo-500 font-semibold px-6 py-3 rounded-lg transition"
          >
            Create Account
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-0 w-full text-center py-4 text-sm text-gray-400 border-t border-gray-100">
        © 2026 B.HStore. All rights reserved.
      </footer>
    </div>
  )
}