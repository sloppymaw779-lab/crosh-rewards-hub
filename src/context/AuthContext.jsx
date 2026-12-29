import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { X, LogIn, UserPlus, AlertCircle } from 'lucide-react'

const AuthContext = createContext(null)

const ACCOUNTS_KEY = 'crosh_accounts_v1'
const SESSION_KEY = 'crosh_session_v1'

function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useState(loadAccounts)
  const [username, setUsername] = useState(() => localStorage.getItem(SESSION_KEY) || null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  }, [accounts])

  useEffect(() => {
    if (username) localStorage.setItem(SESSION_KEY, username)
    else localStorage.removeItem(SESSION_KEY)
  }, [username])

  // اگر الحساب المحفوظ محذوف، نلغي الجلسة
  useEffect(() => {
    if (username && accounts.length > 0 && !accounts.some((a) => a.username === username)) {
      setUsername(null)
    }
  }, [accounts, username])

  const user = accounts.find((a) => a.username === username) || null

  const register = (name, password) => {
    const clean = name.trim()
    if (clean.length < 3) return { error: 'Username must be at least 3 characters.' }
    if (password.length < 4) return { error: 'Password must be at least 4 characters.' }
    if (accounts.some((a) => a.username.toLowerCase() === clean.toLowerCase())) {
      return { error: 'This username is already registered.' }
    }
    const account = {
      username: clean,
      password,
      balance: 0,
      completedTasks: {},
      lastFaucetClaim: 0,
      lastCheckIn: 0,
      airdropClaimed: false,
      createdAt: Date.now(),
      history: [],
    }
    setAccounts((prev) => [...prev, account])
    setUsername(clean)
    return { ok: true }
  }

  const login = (name, password) => {
    const account = accounts.find((a) => a.username.toLowerCase() === name.trim().toLowerCase())
    if (!account) return { error: 'No account found with this username.' }
    if (account.password !== password) return { error: 'Incorrect password.' }
    setUsername(account.username)
    return { ok: true }
  }

  const googleLogin = (email) => {
    const clean = (email || '').trim().toLowerCase()
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/
    if (!clean || !emailRegex.test(clean)) {
      return { error: 'Please enter a valid Google email address ending with @gmail.com (e.g. user@gmail.com).' }
    }
    let account = accounts.find((a) => a.username.toLowerCase() === clean)
    if (!account) {
      account = {
        username: clean,
        password: 'google_oauth_secure',
        balance: 0,
        completedTasks: {},
        lastFaucetClaim: 0,
        lastCheckIn: 0,
        airdropClaimed: false,
        createdAt: Date.now(),
        history: [{ type: 'Google Account Registered', amount: 0, at: Date.now() }],
      }
      setAccounts((prev) => [...prev, account])
    }
    setUsername(account.username)
    return { ok: true }
  }

  const logout = () => setUsername(null)

  const updateUser = useCallback(
    (transform) => {
      setAccounts((prev) =>
        prev.map((a) => (a.username === username ? transform(a) : a))
      )
    },
    [username]
  )

  const logEntry = (a, type, amount) => [
    ...(a.history || []),
    { type, amount, at: Date.now() },
  ].slice(-100)

  // مهمة من صفحة Earn — تُسجَّل مرة واحدة فقط في حساب المستخدم
  const completeTask = (taskId, reward, label) => {
    if (!user || user.completedTasks[taskId]) return
    updateUser((a) => ({
      ...a,
      balance: a.balance + reward,
      completedTasks: { ...a.completedTasks, [taskId]: Date.now() },
      history: logEntry(a, label, reward),
    }))
  }

  const FAUCET_COOLDOWN_MS = 24 * 60 * 60 * 1000 // 24 hours between claims

  const claimFaucet = (reward) => {
    updateUser((a) => ({
      ...a,
      balance: a.balance + reward,
      lastFaucetClaim: Date.now(),
      history: logEntry(a, 'Auto Faucet', reward),
    }))
  }

  const canClaimFaucet = () => {
    if (!user) return { ok: false, remaining: 0 }
    const elapsed = Date.now() - user.lastFaucetClaim
    const remaining = Math.max(0, FAUCET_COOLDOWN_MS - elapsed)
    return { ok: remaining === 0, remaining }
  }

  const dailyCheckIn = () => {
    if (!user) return { error: 'Please log in first.' }
    const now = Date.now()
    const lastCheckIn = user.lastCheckIn || 0
    const lastDate = new Date(lastCheckIn).toDateString()
    const today = new Date(now).toDateString()
    if (lastDate === today) {
      return { error: 'You already checked in today. Come back tomorrow.' }
    }
    updateUser((a) => ({
      ...a,
      balance: a.balance + 100,
      lastCheckIn: now,
      completedTasks: { ...a.completedTasks, task_daily: now },
      history: logEntry(a, 'Daily Check-in', 100),
    }))
    return { ok: true }
  }

  const claimAirdrop = (reward) => {
    updateUser((a) => ({
      ...a,
      balance: a.balance + reward,
      airdropClaimed: true,
      history: logEntry(a, 'Airdrop', reward),
    }))
  }

  const value = {
    user,
    accounts,
    register,
    login,
    googleLogin,
    logout,
    completeTask,
    claimFaucet,
    canClaimFaucet,
    dailyCheckIn,
    claimAirdrop,
    openLogin: () => setModalOpen(true),
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
      {modalOpen && <LoginModal onClose={() => setModalOpen(false)} />}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

function LoginModal({ onClose }) {
  const { login, register, googleLogin } = useAuth()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [googleEmail, setGoogleEmail] = useState('')
  const [isGoogleMode, setIsGoogleMode] = useState(false)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setError('')
    const result = mode === 'login' ? login(name, password) : register(name, password)
    if (result.error) {
      setError(result.error)
      return
    }
    onClose()
  }

  const handleGoogleSubmit = (e) => {
    e.preventDefault()
    setError('')
    const result = googleLogin(googleEmail)
    if (result.error) {
      setError(result.error)
      return
    }
    onClose()
  }

  const switchMode = (next) => {
    setMode(next)
    setError('')
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-panel border border-white/10 rounded-3xl p-8 shadow-2xl animate-[fadeIn_0.25s_ease-out]">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-500 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X size={22} />
        </button>

        <h2 className="text-3xl font-black font-display italic uppercase metal-text mb-1">
          {isGoogleMode ? 'Google Account' : mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          {isGoogleMode
            ? 'Enter your real Google email to sign in or register.'
            : mode === 'login'
            ? 'Log in to access your $CROSH balance.'
            : 'Every account has its own wallet and task history.'}
        </p>

        {isGoogleMode ? (
          <form onSubmit={handleGoogleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                Your Google Email
              </label>
              <input
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                autoFocus
                placeholder="e.g. name@gmail.com"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-orange/60 transition-colors"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full neon-btn py-3.5 text-lg uppercase tracking-widest flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.19v3.15C3.21 21.36 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.19C.43 8.1 0 9.99 0 12s.43 3.9 1.19 5.42l4.09-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.21 2.64 1.19 6.58l4.09 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => { setIsGoogleMode(false); setError(''); }}
              className="w-full text-center text-xs font-bold text-gray-400 hover:text-white uppercase tracking-widest pt-2"
            >
              ← Back to Username Login
            </button>
          </form>
        ) : (
          <>
            {/* Google Sign In Button */}
            <button
              onClick={() => { setIsGoogleMode(true); setError(''); }}
              type="button"
              className="w-full mb-6 flex items-center justify-center gap-3 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl py-3.5 text-white font-bold transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.19v3.15C3.21 21.36 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.19C.43 8.1 0 9.99 0 12s.43 3.9 1.19 5.42l4.09-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.21 2.64 1.19 6.58l4.09 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              Sign in with Google
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">or with username</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <div className="flex bg-white/5 rounded-xl p-1 mb-6">
              <button
                onClick={() => switchMode('login')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                  mode === 'login' ? 'bg-orange text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <LogIn size={16} /> Login
              </button>
              <button
                onClick={() => switchMode('register')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                  mode === 'register' ? 'bg-orange text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <UserPlus size={16} /> Register
              </button>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                  Username
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  placeholder="e.g. crosh_hunter"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-orange/60 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-orange/60 transition-colors"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full neon-btn py-3.5 text-lg uppercase tracking-widest"
              >
                {mode === 'login' ? 'Login to Account' : 'Create My Account'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
