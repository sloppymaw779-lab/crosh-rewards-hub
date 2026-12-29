import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { Home, Zap, Gift, Trophy, User, Globe, ArrowRight, TrendingUp, Send, LogOut, Coins } from 'lucide-react'
import { useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Earn from './pages/Earn'
import Airdrop from './pages/Airdrop'
import Leaderboard from './pages/Leaderboard'
import CroshLogo from './components/CroshLogo'

function App() {
  const location = useLocation();
  const { user, openLogin, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-ink text-white font-body selection:bg-orange/30">
      {/* Dynamic Streak Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[20%] left-[-10%] w-[120%] h-[1px] bg-orange/20 rotate-[15deg] blur-sm"></div>
        <div className="absolute bottom-[30%] left-[-10%] w-[120%] h-[1px] bg-orange/10 rotate-[-10deg] blur-sm"></div>
      </div>

      <header className="fixed top-6 left-0 right-0 z-50 flex items-center justify-between px-10">
        <Link to="/" className="flex items-center gap-3 group">
          <CroshLogo size={44} className="group-hover:scale-105 transition-transform" />
          <div className="flex flex-col">
            <span className="font-black font-display italic tracking-wider text-lg metal-text">CROSH</span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest -mt-1">Rewards Hub</span>
          </div>
        </Link>

        <nav className="flex items-center bg-black/40 backdrop-blur-xl rounded-full p-1 border border-white/5 shadow-2xl">
          <Link to="/" className={`nav-pill ${location.pathname === '/' ? 'active' : ''}`}>
            <Home size={18} /> <span>Home</span>
          </Link>
          <Link to="/earn" className={`nav-pill ${location.pathname === '/earn' ? 'active' : ''}`}>
            <Zap size={18} /> <span>Earn</span>
          </Link>
          <Link to="/airdrop" className={`nav-pill ${location.pathname === '/airdrop' ? 'active' : ''}`}>
            <Gift size={18} /> <span>Airdrop</span>
          </Link>
          <Link to="/leaderboard" className={`nav-pill ${location.pathname === '/leaderboard' ? 'active' : ''}`}>
            <Trophy size={18} /> <span>Leaderboard</span>
          </Link>
        </nav>

        <div className="flex items-center gap-6">
          <div className={`flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-full shadow-[inset_0_0_15px_rgba(255,107,0,0.05)] ${!user ? 'opacity-50 grayscale' : ''}`}>
            <div className="w-6 h-6 rounded-full bg-orange/20 flex items-center justify-center text-orange">
              <Coins size={14} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Balance</span>
              <span className="text-sm font-black font-display italic text-orange">
                {user ? user.balance.toLocaleString() : '0'} $CROSH
              </span>
            </div>
          </div>

          <a href="https://t.me/Crosh_box" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-orange transition-colors">
            <Send size={20} />
          </a>

          {user ? (
            <button
              onClick={logout}
              className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-red-400 hover:border-red-400/30 transition-all"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          ) : (
            <button
              onClick={openLogin}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-orange text-orange font-bold hover:bg-orange/10 transition-all uppercase text-sm tracking-widest shadow-[0_0_20px_rgba(255,107,0,0.1)] hover:shadow-[0_0_25px_rgba(255,107,0,0.2)]"
            >
              Login <ArrowRight size={16} />
            </button>
          )}
        </div>
      </header>

      <main className="flex-grow z-10 relative">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/earn" element={<Earn />} />
          <Route path="/airdrop" element={<Airdrop />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Routes>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 pb-12 z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 bg-black/40 backdrop-blur-xl rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
          <Link to="/earn" className="flex items-center gap-6 p-10 hover:bg-white/[0.03] transition-all border-r border-white/5 group">
            <div className="p-4 bg-orange/10 rounded-2xl text-orange group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,107,0,0.2)]">
              <Zap size={28} />
            </div>
            <div>
              <h3 className="font-black text-xl tracking-tight uppercase">Auto Faucet</h3>
              <p className="text-sm text-gray-400 font-medium">Claim Rewards</p>
            </div>
          </Link>

          <Link to="/airdrop" className="flex items-center gap-6 p-10 hover:bg-white/[0.03] transition-all border-r border-white/5 group">
            <div className="p-4 bg-orange/10 rounded-2xl text-orange group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,107,0,0.2)]">
              <Gift size={28} />
            </div>
            <div>
              <h3 className="font-black text-xl tracking-tight uppercase">Airdrop</h3>
              <p className="text-sm text-gray-400 font-medium">Get Free Points</p>
            </div>
          </Link>

          <Link to="/leaderboard" className="flex items-center gap-6 p-10 hover:bg-white/[0.03] transition-all group">
            <div className="p-4 bg-orange/10 rounded-2xl text-orange group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,107,0,0.2)]">
              <TrendingUp size={28} />
            </div>
            <div>
              <h3 className="font-black text-xl tracking-tight uppercase">Grow More</h3>
              <p className="text-sm text-gray-400 font-medium">Reach Higher</p>
            </div>
          </Link>
        </div>
      </footer>
    </div>
  )
}

export default App
