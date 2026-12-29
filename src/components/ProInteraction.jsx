import { useState } from 'react'
import { Loader2, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react'

// Professional Button Component
export function ProButton({ children, onClick, disabled, loading, variant = 'primary', className = '' }) {
  const baseStyle = "relative flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black uppercase tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden active:scale-[0.98]";

  const variants = {
    primary: "bg-orange text-white hover:bg-ember shadow-[0_0_20px_rgba(255,107,0,0.3)]",
    secondary: "bg-white/5 text-white hover:bg-white/10 border border-white/10",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {loading && <Loader2 className="animate-spin" size={20} />}
      {children}
    </button>
  );
}

// Success Toast/Modal Logic
export function useActionFeedback() {
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (message, type = 'success') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  return { feedback, showFeedback };
}

export function FeedbackUI({ feedback }) {
  if (!feedback) return null;
  const isSuccess = feedback.type === 'success';

  return (
    <div className={`fixed bottom-8 right-8 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl border ${isSuccess ? 'bg-green-900/40 border-green-500/50 text-green-200' : 'bg-red-900/40 border-red-500/50 text-red-200'} backdrop-blur-xl animate-fade-in`}>
      {isSuccess ? <CheckCircle2 /> : <AlertCircle />}
      <span className="font-bold">{feedback.message}</span>
    </div>
  );
}
