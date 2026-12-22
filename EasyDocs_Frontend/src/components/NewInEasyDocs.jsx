import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Share2, Users, BellRing, CalendarClock, Search, Languages, WifiOff, ChevronLeft, ChevronRight } from 'lucide-react'

const items = [
  [Share2, 'Sharing', 'Quick sharing', 'Send a copy through WhatsApp, Gmail and other apps.', '/features'],
  [Users, 'Family', 'Family spaces', 'Invite family and share only selected documents.', '/family'],
  [BellRing, 'Reminders', 'Warranty reminders', 'Alerts 14, 7 and 2 days before, and on expiry.', '/warranty'],
  [CalendarClock, 'Expiry', 'Insurance and ID dates', 'Track insurance, passport and licence renewals.', '/warranty'],
  [Search, 'Search', 'Smart search', 'Find by name, category, date or family member.', '/features'],
  [Languages, 'Languages', 'Indian languages', 'Planned support for 13 Indian languages.', '/features'],
  [WifiOff, 'Mobile', 'Offline documents', 'Keep selected documents on your phone, synced later.', '/access'],
]

export default function NewInEasyDocs() {
  const ref = useRef(null)
  const [paused, setPaused] = useState(false)
  const scroll = (d) => ref.current?.scrollBy({ left: d * 380, behavior: 'smooth' })

  // Auto-scroll: one card every 3 seconds, back to the start after the last card
  useEffect(() => {
    if (paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      const el = ref.current
      if (!el) return
      const card = el.querySelector('.new-card')
      const step = card ? card.offsetWidth + 20 : 380
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' })
      }
    }, 3000)
    return () => clearInterval(t)
  }, [paused])

  return (
    <section className="section new-section" aria-labelledby="new-h">
      <div className="container">
        <div className="new-head">
          <h2 id="new-h">New in EasyDocs</h2>
          <div className="car-ctrl inline">
            <button aria-label="Scroll left" onClick={() => scroll(-1)}><ChevronLeft /></button>
            <button aria-label="Scroll right" onClick={() => scroll(1)}><ChevronRight /></button>
          </div>
        </div>
        <ul
          className="new-row"
          ref={ref}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {items.map(([Icon, tag, t, d, to], i) => (
            <li key={t} className={`new-card c${i % 4}`}>
              <span className="new-icon"><Icon size={34} /></span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
                <Link to={to} className="new-tag">{tag}</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}