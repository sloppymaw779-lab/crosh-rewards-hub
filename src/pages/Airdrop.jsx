import { Gift, Clock, ShieldCheck, LogIn, CheckCircle2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { ProButton, useActionFeedback, FeedbackUI } from '../components/ProInteraction'

const AIRDROP_DURATION_MS = 48 * 60 * 60 * 1000

export default function Airdrop() {
  const { user, claimAirdrop, openLogin } = useAuth()
  const { feedback, showFeedback } = useActionFeedback()
  const [isClaiming, setIsClaiming] = useState(false)
  const [endsAt] = useState(() => Date.now() + AIRDROP_DURATION_MS)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const remaining = Math.max(0, endsAt - now)
  const daysLeft = Math.floor(remaining / (1000 * 60 * 60 * 24))
  const hoursLeft = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutesLeft = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
  const secondsLeft = Math.floor((remaining % (1000 * 60)) / 1000)
  const timeDisplay = `${daysLeft}d ${hoursLeft}h ${minutesLeft}m ${secondsLeft}s`

  const handleClaim = async () => {
    if (!user) {
      openLogin()
      return
    }
    if (user.airdropClaimed) return

    setIsClaiming(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    claimAirdrop(500)
    setIsClaiming(false)
    showFeedback('Congratulations! 500 $CROSH Airdrop claimed.')
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-20 min-h-[70vh]">
      <FeedbackUI feedback={feedback} />
      <div className="bg-gradient-to-br from-orange/20 to-ink border border-orange/30 rounded-[40px] p-12 md:p-20 text-center space-y-10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange to-transparent opacity-50" />

        <div className="flex justify-center">
          <div className="p-10 bg-orange/10 rounded-full border border-orange/20 shadow-[0_0_50px_rgba(255,107,0,0.15)] animate-pulse-slow">
            <Gift size={80} className="text-orange" />
          </div>
        </div>

        <div className="space-y-4 max-w-2xl mx-auto">
          <h2 className="text-6xl md:text-8xl font-black font-display italic tracking-tighter metal-text uppercase">
            AIRDROP LIVE
          </h2>
          <p className="text-gray-300 text-xl font-medium">
            Eligible users can claim their share of <span className="text-orange font-black">1,000,000 $CROSH</span> tokens.
            <br />
            {user ? `Welcome back, ${user.username}.` : 'Login to check your status.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto pt-4">
          <div className="flex flex-col items-center gap-3 p-6 bg-black/40 backdrop-blur-md rounded-3xl border border-white/5">
            <Clock className="text-orange" size={28} />
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Time Left</span>
              <span className="text-lg font-bold">{remaining > 0 ? timeDisplay : 'Ended'}</span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 p-6 bg-black/40 backdrop-blur-md rounded-3xl border border-white/5">
            <ShieldCheck className="text-green-400" size={28} />
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Security</span>
              <span className="text-lg font-bold">Verified Pool</span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 p-6 bg-black/40 backdrop-blur-md rounded-3xl border border-white/5">
            <Gift className="text-orange" size={28} />
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Reward</span>
              <span className="text-lg font-bold">500 $CROSH</span>
            </div>
          </div>
        </div>

        <div className="pt-6">
          {!user ? (
            <ProButton onClick={openLogin} className="px-16 py-5 text-xl uppercase tracking-widest flex items-center gap-3 mx-auto">
              <LogIn size={24} /> Login to Claim
            </ProButton>
          ) : user.airdropClaimed ? (
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-3 text-green-400 font-black text-2xl uppercase italic">
                <CheckCircle2 size={32} /> Airdrop Claimed
              </div>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Tokens added to your balance</p>
            </div>
          ) : (
            <ProButton
              onClick={handleClaim}
              loading={isClaiming}
              className="px-20 py-6 text-2xl uppercase tracking-[0.2em] mx-auto"
            >
              Claim Airdrop
            </ProButton>
          )}
        </div>

        {/* Decorative background elements */}
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-orange/5 blur-[100px] rounded-full" />
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange/5 blur-[100px] rounded-full" />
      </div>
    </div>
  )
}
