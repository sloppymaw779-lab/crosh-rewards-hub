import { Trophy, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Leaderboard() {
  const { accounts } = useAuth()

  // Real accounts sorted by balance
  const realLeaders = [...accounts]
    .sort((a, b) => b.balance - a.balance)
    .map((acc, i) => ({
      rank: i + 1,
      name: acc.username,
      points: acc.balance.toLocaleString(),
      color: i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange' : 'text-gray-500'
    }))

  const leaders = realLeaders.slice(0, 10)

  return (
    <div className="max-w-6xl mx-auto px-10 py-20 min-h-[70vh]">
      <div className="space-y-2 mb-16">
        <h2 className="text-6xl font-black font-display italic metal-text uppercase tracking-tighter flex items-center gap-6">
          <Trophy className="text-orange" size={48} /> Leaderboard
        </h2>
        <p className="text-gray-400 font-medium text-lg">The top $CROSH hunters of the season.</p>
      </div>

      <div className="bg-panel/40 backdrop-blur-2xl rounded-[40px] border border-white/5 overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-white/10">
              <th className="px-10 py-8 font-black text-gray-500 uppercase text-xs tracking-[0.3em]">Rank</th>
              <th className="px-10 py-8 font-black text-gray-500 uppercase text-xs tracking-[0.3em]">Survivor</th>
              <th className="px-10 py-8 font-black text-gray-500 uppercase text-xs tracking-[0.3em] text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {leaders.map((leader, i) => (
              <tr key={leader.name + i} className="hover:bg-white/[0.03] transition-all group">
                <td className="px-10 py-8">
                  <div className={`text-2xl font-black italic ${leader.color}`}>
                    #{leader.rank}
                  </div>
                </td>
                <td className="px-10 py-8">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-gray-400 group-hover:border-orange/50 transition-all shadow-xl">
                      <User size={24} />
                    </div>
                    <span className="font-black text-xl uppercase tracking-tight">
                      {leader.name}
                    </span>
                  </div>
                </td>
                <td className="px-10 py-8 text-right">
                  <span className="font-display font-black text-2xl text-orange drop-shadow-[0_0_8px_rgba(255,107,0,0.4)]">
                    {leader.points} $CROSH
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
