import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck, Lock, Share2, Cloud, Users, User, Bell, Package, Calendar, CreditCard, GraduationCap,
  FileText, Receipt, ShieldPlus, FolderCheck, Search, Download, ChevronLeft, ChevronRight, Pause, Play,
} from 'lucide-react'

const slides = [
  {
    a: 'All Your Documents.', b: 'One Easy Place.',
    sub: 'Securely store, organize, access and share your important personal and family documents anytime, anywhere.',
    more: 'From identity cards and educational certificates to bills and warranty cards, EasyDocs keeps everything organized and accessible whenever you need it.',
    trio: [[ShieldCheck, 'Secure', 'Private cloud storage'], [Cloud, 'Easy Access', 'Anytime, Anywhere'], [FolderCheck, 'Organized', 'Categories & reminders']],
    cta: ['Explore Features', '/features'],
    center: [ShieldCheck, 'Welcome to EasyDocs', 'Access your documents anytime, anywhere'],
    cards: [[CreditCard, 'Identity Card', 'Identity'], [GraduationCap, 'Marksheet', 'Education'], [Receipt, 'Electricity Bill', 'Bills'], [FileText, 'Passport', 'Identity'], [ShieldPlus, 'Insurance', 'Insurance'], [Package, 'Warranty Card', 'Warranty']],
  },
  {
    a: 'Need a Document in a Hurry?', b: 'Find It in Seconds.',
    sub: 'Open EasyDocs, choose the document, then view, download or share it through WhatsApp, Gmail and other apps.',
    trio: [[Search, 'Find fast', 'By name or category'], [Download, 'Download', 'Keep a copy'], [Share2, 'Share', 'WhatsApp, Gmail & more']],
    cta: ['See Features', '/features'],
    center: [Share2, 'Quick sharing', 'View, download or share in a few taps'],
    cards: [[CreditCard, 'Aadhaar Card', 'Identity'], [FileText, 'Driving Licence', 'Identity'], [GraduationCap, 'Certificate', 'Education'], [Share2, 'WhatsApp', 'Share a copy'], [Download, 'Download', 'PDF, JPG, PNG'], [Receipt, 'Mobile Bill', 'Bills']],
  },
  {
    a: "Your Family's Documents,", b: 'Together and Private.',
    sub: 'Create a family space and invite your loved ones. Every document is Private or Shared with the people you choose.',
    trio: [[Users, 'Family space', 'Owner, admin, members'], [Lock, 'Private', 'Only the uploader'], [Share2, 'Shared', 'Selected members']],
    cta: ['Family Management', '/family'],
    center: [Users, 'Family space', 'Private and shared documents in one place'],
    cards: [[User, 'Family owner', 'Creates the space'], [ShieldCheck, 'Family admin', 'Manages members'], [User, 'Member', 'Own documents'], [Lock, 'Private', 'Only the uploader'], [Users, 'Shared', 'Selected members'], [ShieldPlus, 'Insurance', 'Shared policy']],
  },
  {
    a: 'Never Miss an', b: 'Important Expiry Date.',
    sub: 'Add warranty, insurance, passport and licence dates once. EasyDocs reminds you before they expire.',
    trio: [[Package, 'Warranty', 'Cards and bills'], [Bell, 'Reminders', 'Before every deadline'], [Calendar, 'Any date', 'Insurance, passport, licence']],
    cta: ['Warranty Reminders', '/warranty'],
    center: [Bell, 'Expiry reminders', 'Warranty expires in 7 days'],
    cards: [[Package, 'Refrigerator', 'Warranty'], [Calendar, '14 days before', 'Reminder'], [Calendar, '7 days before', 'Reminder'], [Calendar, '2 days before', 'Reminder'], [ShieldPlus, 'Insurance', 'Renewal date'], [CreditCard, 'Licence', 'Expiry date']],
  },
]

const bubbles = [Lock, Share2, Cloud, Lock]

function Art({ s }) {
  const [CIcon, title, text] = s.center
  const N = s.cards.length
  return (
    <div className="ha" aria-hidden="true">
      <div className="ha-stage">
        <div className="ha-base" />
        <div className="ring-outer">
          {bubbles.map((B, k) => (
            <div key={k} className="ring-slot" style={{ '--a': `${k * 90 + 45}deg` }}>
              <span className="ring-bub"><B size={18} /></span>
            </div>
          ))}
        </div>
        <div className="orb">
          {s.cards.map(([I, t, d], k) => (
            <div key={t + k} className="orb-slot" style={{ '--a': `${(k * 360) / N}deg` }}>
              <div className="orb-card">
                <span><I size={18} /></span>
                <div><b>{t}</b><i>{d}</i></div>
              </div>
            </div>
          ))}
        </div>
        <div className="ha-phone">
          <span className="ha-notch" />
          <small>{title}</small>
          <p>{text}</p>
          <div className="ha-shield"><ShieldCheck size={120} strokeWidth={1.2} /><CIcon className="ha-shield-in" size={30} /></div>
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  const n = slides.length
  const items = [...slides, ...slides, ...slides] // 3 copies so the loop never runs out
  const [pos, setPos] = useState(n)               // start on slide 1 of the middle copy
  const [anim, setAnim] = useState(true)
  const [playing, setPlaying] = useState(true)
  const [w, setW] = useState(1200)
  const vp = useRef(null)
  const posRef = useRef(n)
  const busy = useRef(false)
  const timer = useRef(null)

  useLayoutEffect(() => {
    const el = vp.current
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el); setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  // After a slide finishes moving, silently jump back to the middle copy (looks identical).
  const settle = () => {
    clearTimeout(timer.current)
    busy.current = false
    const p = posRef.current
    const np = p >= 2 * n ? p - n : p < n ? p + n : p
    if (np !== p) {
      posRef.current = np
      setAnim(false)
      setPos(np)
      requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)))
    }
  }

  const go = (d) => {
    if (busy.current) return
    busy.current = true
    posRef.current += d
    setPos(posRef.current)
    clearTimeout(timer.current)
    timer.current = setTimeout(settle, 800) // fallback if transitionend doesn't fire
  }

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => go(1), 8000)
    return () => clearInterval(t)
  }, [playing])

  const gap = 24
  const sw = w * (w < 700 ? 0.9 : 0.82)
  const x = (w - sw) / 2 - pos * (sw + gap)

  return (
    <section id="home" className="hero hero2">
      <div className="hv" ref={vp} role="region" aria-roledescription="carousel" aria-label="EasyDocs highlights"
     style={{ '--ctrl-right': `${(w - sw) / 2 + 24}px` }}>
        <div
          className="hs-track"
          style={{ transform: `translateX(${x}px)`, gap, transition: anim ? '' : 'none' }}
          onTransitionEnd={(e) => { if (e.target === e.currentTarget) settle() }}
        >
          {items.map((s, k) => {
            const active = k === pos
            const H = k === n ? 'h1' : 'h2'
            const tab = active ? 0 : -1
            return (
              <div key={k} className={`hs ${active ? 'on' : ''}`} style={{ width: sw }} aria-hidden={!active}>
                <div className="hs-copy">
                  <H className="hs-h">{s.a}<span className="grad">{s.b}</span></H>
                  <p className="hs-sub">{s.sub}</p>
                  {s.more && <p className="hs-more">{s.more}</p>}
                  <div className="btn-row hs-btns">
                    <Link tabIndex={tab} to="/get-started" className="btn btn-primary btn-lg">Get Started</Link>
                    <Link tabIndex={tab} to={s.cta[1]} className="btn btn-outline btn-lg">{s.cta[0]}</Link>
                  </div>
                  <ul className="hs-trio">
                    {s.trio.map(([I, t, d]) => (
                      <li key={t}><span className="trio-ic"><I size={26} /></span><div><b>{t}</b><small>{d}</small></div></li>
                    ))}
                  </ul>
                </div>
                <Art s={s} />
              </div>
            )
          })}
        </div>
        <div className="car-ctrl">
          <button aria-label="Previous slide" onClick={() => go(-1)}><ChevronLeft /></button>
          <button aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
          <button aria-label="Next slide" onClick={() => go(1)}><ChevronRight /></button>
        </div>
      </div>
    </section>
  )
}