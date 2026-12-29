import croshMark from '../assets/crosh-mark.webp'

export default function CroshLogo({ size = 100, className = "" }) {
  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={croshMark}
        alt="CROSH Logo"
        className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(255,107,0,0.6)]"
      />
    </div>
  );
}
