import { SOCIAL } from '../content/events.js'
import { Wa } from './Icons.jsx'

export const Insta = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><path d="M17.3 6.7h.01" /></svg>
)
export const Yt = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.6a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.5A3 3 0 0 0 1 7.600 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.400a3 3 0 0 0 2.100 2.100C5 19 12 19 12 19s7 0 8.900-.5a3 3 0 0 0 2.100-2.100 31 31 0 0 0 .5-4.400 31 31 0 0 0-.5-4.400ZM9.800 15.200V8.800l5.700 3.200-5.700 3.200Z" /></svg>
)

/* Round icon links, used in the footer and the phone menu. */
export default function SocialLinks({ dark = false, className = '' }) {
  const c = dark
    ? 'border-white/25 text-white hover:border-white hover:bg-white hover:text-teal-ink'
    : 'border-ink/20 text-ink hover:border-orange hover:bg-orange hover:text-white'
  return (
    <div className={`flex gap-3 ${className}`}>
      {[[SOCIAL.instagram, 'Instagram', Insta], [SOCIAL.youtube, 'YouTube', Yt], [SOCIAL.whatsapp, 'WhatsApp', Wa]].map(([href, label, Icon]) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
          className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${c}`}><Icon size={20} /></a>
      ))}
    </div>
  )
}
