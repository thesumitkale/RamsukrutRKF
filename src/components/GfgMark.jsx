/* The event name set like its logo: Khand, the logo's own green, with the year underneath on the right.
   light = white version for dark backgrounds. */
export default function GfgMark({ light = false, className = '' }) {
  return (
    <span className={`gfg-mark ${light ? 'gfg-mark-light' : ''} ${className}`}>
      <span className="gfg-mark-name">Games for Good</span> <span className="gfg-mark-year">2026</span>
    </span>
  )
}
