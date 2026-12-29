import { ArrowRight, LogIn, Coins, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import CroshLogo from '../components/CroshLogo'
import { useActionFeedback, FeedbackUI } from '../components/ProInteraction'

const FAUCET_COOLDOWN_MS = 24 * 60 * 60 * 1000 // 24 hours between claims

export default function Landing() {
  const { user, claimFaucet, openLogin, canClaimFaucet } = useAuth()
  const [now, setNow] = useState(Date.now())
  const [isClaiming, setIsClaiming] = useState(false)
  const { feedback, showFeedback } = useActionFeedback()

  // Real cooldown derived from persisted lastFaucetClaim
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const lastClaim = user ? user.lastFaucetClaim || 0 : 0
  const faucetRemaining = user ? Math.max(0, FAUCET_COOLDOWN_MS - (now - lastClaim)) : 0
  const faucetReady = !!user && faucetRemaining === 0

  const formatTime = (ms) => {
    const totalSeconds = Math.ceil(ms / 1000)
    const h = Math.floor(totalSeconds / 3600)
    const m = Math.floor((totalSeconds % 3600) / 60)
    const s = totalSeconds % 60
    return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`
  }

  const handleClaim = async () => {
    if (!user) {
      openLogin()
      return
    }

    const { ok, remaining } = canClaimFaucet()
    if (!ok) {
      showFeedback(`Please wait ${formatTime(remaining)} more`)
      return
    }

    setIsClaiming(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    claimFaucet(50)
    setNow(Date.now())
    setIsClaiming(false)
    showFeedback('+50 $CROSH claimed!')
  }

  return (
    <div className="relative w-full max-w-7xl mx-auto px-10 py-20 flex flex-col lg:flex-row items-center justify-between min-h-[80vh]">
      <FeedbackUI feedback={feedback} />
      {/* Left Content */}
      <div className="z-10 flex flex-col items-center lg:items-start text-center lg:text-left space-y-10">
        <div className="space-y-0">
          <h1 className="text-[90px] md:text-[130px] font-black italic leading-[0.8] metal-text uppercase">
            CROSH
          </h1>
          <h2 className="text-[50px] md:text-[75px] font-black italic leading-tight text-white/90 uppercase -mt-2">
            Rewards Hub
          </h2>
        </div>

        <div className="flex items-center gap-6 text-orange font-black tracking-[0.4em] text-xl uppercase opacity-90">
          <span>Earn</span>
          <span className="w-1.5 h-1.5 bg-orange rounded-full opacity-50"></span>
          <span>Collect</span>
          <span className="w-1.5 h-1.5 bg-orange rounded-full opacity-50"></span>
          <span>Grow</span>
        </div>

        <div className="flex flex-col items-center lg:items-start gap-6">
          <Link to="/earn" className="neon-btn px-14 py-6 text-2xl group flex items-center gap-4">
            Start Earning
            <ArrowRight size={28} className="group-hover:translate-x-1.5 transition-transform" />
          </Link>

          {/* Faucet Quick Access */}
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/5 w-full max-w-sm">
            <div className="flex justify-between items-end mb-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Auto Faucet Status</span>
              <span className="text-orange font-bold">{user ? (faucetReady ? 'Ready' : formatTime(faucetRemaining)) : '—'}</span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-gradient-to-r from-orange to-amber transition-all duration-500 ease-linear shadow-[0_0_10px_rgba(255,107,0,0.5)]"
                style={{ width: `${user && !faucetReady ? Math.min(100, 100 - (faucetRemaining / FAUCET_COOLDOWN_MS) * 100) : 0}%` }}
              ></div>
            </div>
            <button
              onClick={handleClaim}
              disabled={!!user && !faucetReady && !isClaiming}
              className={`w-full py-2.5 rounded-xl font-bold text-sm uppercase tracking-tighter transition-all flex items-center justify-center gap-2 ${
                !user
                  ? 'bg-orange/20 text-orange border border-orange/40 hover:bg-orange/30 cursor-pointer'
                  : faucetReady || isClaiming
                  ? 'bg-orange text-white hover:bg-ember cursor-pointer shadow-lg'
                  : 'bg-white/5 text-gray-500 cursor-not-allowed'
              }`}
            >
              {!user ? (
                <>
                  <LogIn size={16} /> Login to Claim Rewards
                </>
              ) : isClaiming ? (
                'Claiming...'
              ) : faucetReady ? (
                'Claim 50 $CROSH'
              ) : (
                <>
                  <Timer size={16} /> Next claim in {formatTime(faucetRemaining)}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Content - Central Visual */}
      <div className="relative mt-24 lg:mt-0 flex items-center justify-center scale-110 lg:scale-125">
        {/* Tiered Podium */}
        <div className="absolute -bottom-10 w-96 h-20">
           <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120%] h-4 bg-ink border border-white/5 rounded-full shadow-2xl"></div>
           <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[100%] h-6 bg-panel border border-white/5 rounded-full shadow-2xl"></div>
           <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[80%] h-8 bg-ink2 border border-white/5 rounded-full shadow-2xl"></div>
        </div>

        {/* Simplified Central Visual */}
        <div className="relative z-10 w-full max-w-2xl">
          {/* Background Aura */}
          <div className="absolute inset-0 bg-orange/10 blur-[80px] rounded-full scale-130 pointer-events-none" />

          {/* Glowing Ring */}
          <div className="absolute inset-0 rounded-full border-[12px] border-orange/50 glow-ring opacity-50" />

          {/* Main Coin */}
          <div className="relative z-20 w-96 h-96 flex flex-col items-center justify-center">
            <CroshLogo size={350} />
          </div>

          {/* Floating Coins */}
          <div className="absolute -top-10 right-0 w-20 h-20 bg-panel rounded-full border-2 border-orange/40 shadow-glow rotate-6 animate-float flex items-center justify-center" style={{ animationDelay: '0.5s' }}>
            <Coins size={32} className="text-orange" />
          </div>
          <div className="absolute bottom-15 left-5 w-24 h-24 bg-panel rounded-full border-2 border-orange/40 shadow-glow rotate--6 animate-float flex items-center justify-center" style={{ animationDelay: '1s' }}>
            <Coins size={40} className="text-amber" />
          </div>
        </div>
      </div>
    </div>
  )
}