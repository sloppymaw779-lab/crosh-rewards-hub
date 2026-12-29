import { Zap, MousePointer2, PlayCircle, Share2, CheckCircle2, ExternalLink, LogIn } from 'lucide-react'
import { useState } from 'react'
import { ProButton, useActionFeedback, FeedbackUI } from '../components/ProInteraction'
import { useAuth } from '../context/AuthContext'

export default function Earn() {
  const { user, completeTask, openLogin, dailyCheckIn } = useAuth()
  const [visitedLinks, setVisitedLinks] = useState({})
  const [loadingTasks, setLoadingTasks] = useState({})
  const { feedback, showFeedback } = useActionFeedback()

  const tasks = [
    { id: 'task_visit', title: 'Visit Web Hub', reward: 10, icon: MousePointer2, color: 'text-blue-400', link: 'https://crosh.io' },
    { id: 'task_video', title: 'Watch Intro', reward: 25, icon: PlayCircle, color: 'text-red-400', link: 'https://youtube.com' },
    { id: 'task_telegram', title: 'Join Telegram Channel', reward: 50, icon: Share2, color: 'text-sky-400', link: 'https://t.me/Crosh_box' },
    { id: 'task_daily', title: 'Daily Check-in', reward: 100, icon: Zap, color: 'text-orange' },
  ]

  const handleTaskAction = async (task) => {
    if (!user) {
      openLogin()
      return
    }

    const isDone =
      task.id === 'task_daily'
        ? new Date(user.lastCheckIn || 0).toDateString() === new Date().toDateString()
        : !!(user.completedTasks && user.completedTasks[task.id])
    if (isDone) return

    // Link-based mission: open the link first, then verify & claim on next click
    if (task.link) {
      const alreadyVisited = visitedLinks[task.id]
      if (!alreadyVisited) {
        window.open(task.link, '_blank', 'noopener,noreferrer')
        setVisitedLinks((prev) => ({ ...prev, [task.id]: true }))
        showFeedback('Link opened. Click Verify & Claim once you have visited it.')
        return
      }

      setLoadingTasks((prev) => ({ ...prev, [task.id]: true }))
      await new Promise((resolve) => setTimeout(resolve, 500))
      completeTask(task.id, task.reward, task.title)
      setLoadingTasks((prev) => ({ ...prev, [task.id]: false }))
      showFeedback(`Verified! +${task.reward} $CROSH added to your account.`)
      return
    }

    // Daily check-in — once per calendar day
    const result = dailyCheckIn()
    if (result.error) {
      showFeedback(result.error)
      return
    }
    showFeedback('Daily check-in complete! +100 $CROSH added to your account.')
  }

  return (
    <div className="max-w-6xl mx-auto px-10 py-20 min-h-[70vh]">
      <FeedbackUI feedback={feedback} />
      <div className="mb-16 space-y-2">
        <h2 className="text-6xl font-black font-display italic metal-text uppercase tracking-tighter">Earn CROSH</h2>
        <p className="text-gray-400 font-medium text-lg">
          Complete verified missions to earn non-custodial $CROSH balance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {tasks.map((task) => {
          const isDone =
            user &&
            (task.id === 'task_daily'
              ? new Date(user.lastCheckIn || 0).toDateString() === new Date().toDateString()
              : !!(user.completedTasks && user.completedTasks[task.id]))
          const isLoading = loadingTasks[task.id]
          const isVisited = visitedLinks[task.id]

          return (
            <div
              key={task.id}
              className={`bg-panel/60 backdrop-blur-xl p-8 rounded-[32px] border ${
                isDone ? 'border-green-500/30 bg-green-500/5' : 'border-white/5'
              } transition-all group relative overflow-hidden flex flex-col justify-between`}
            >
              <div>
                {isDone && (
                  <div className="absolute top-4 right-4 text-green-500 animate-fade-in">
                    <CheckCircle2 size={24} />
                  </div>
                )}

                <div className={`p-5 bg-white/5 rounded-2xl w-fit mb-8 group-hover:scale-110 transition-transform shadow-2xl ${task.color}`}>
                  <task.icon size={32} />
                </div>

                <div className="space-y-1 mb-8">
                  <h3 className="text-2xl font-black uppercase tracking-tight">{task.title}</h3>
                  <p className="text-orange font-bold text-lg">+{task.reward} $CROSH</p>
                </div>
              </div>

              {!user ? (
                <ProButton onClick={openLogin} variant="secondary" className="w-full flex items-center justify-center gap-2">
                  <LogIn size={16} /> Login to Start
                </ProButton>
              ) : isDone ? (
                <ProButton disabled variant="secondary" className="w-full text-green-400 border-green-500/20">
                  Claimed
                </ProButton>
              ) : task.link && !isVisited ? (
                <ProButton onClick={() => handleTaskAction(task)} variant="secondary" className="w-full flex items-center justify-center gap-2">
                  Open Link <ExternalLink size={16} />
                </ProButton>
              ) : (
                <ProButton
                  onClick={() => handleTaskAction(task)}
                  loading={isLoading}
                  className="w-full"
                  variant="primary"
                >
                  {task.id === 'task_daily' ? 'Daily Check-in' : 'Verify & Claim'}
                </ProButton>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
