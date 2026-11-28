import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../hooks/useApi'
import type { Event } from '../types'
import { CalendarDays, MapPin, Search, Wrench, Code2, Users, GraduationCap, Heart, Monitor } from 'lucide-react'

const CATEGORIES = [
  { label: 'Workshops',      icon: Wrench,        type: 'workshop',      bg: 'bg-blue-100',   color: 'text-blue-600'   },
  { label: 'Hackathons',     icon: Code2,         type: 'hackathon',     bg: 'bg-orange-100', color: 'text-orange-500' },
  { label: 'Meetups',        icon: Heart,         type: 'meetup',        bg: 'bg-pink-100',   color: 'text-pink-500'   },
  { label: 'College Events', icon: GraduationCap, type: 'college_event', bg: 'bg-teal-100',   color: 'text-teal-600'   },
  { label: 'Community',      icon: Users,         type: 'community',     bg: 'bg-amber-100',  color: 'text-amber-600'  },
  { label: 'Online Events',  icon: Monitor,       type: 'online',        bg: 'bg-violet-100', color: 'text-violet-600' },
]

const TYPE_BADGE: Record<string, string> = {
  workshop:      'bg-purple-100 text-purple-700',
  hackathon:     'bg-purple-100 text-purple-700',
  meetup:        'bg-blue-100 text-blue-600',
  college_event: 'bg-teal-100 text-teal-700',
  community:     'bg-orange-100 text-orange-600',
  online:        'bg-violet-100 text-violet-700',
}

const TYPE_IMAGE: Record<string, string> = {
  workshop:      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&h=300&fit=crop&q=75',
  hackathon:     'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&h=300&fit=crop&q=75',
  meetup:        'https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=600&h=300&fit=crop&q=75',
  college_event: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&h=300&fit=crop&q=75',
  community:     'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&h=300&fit=crop&q=75',
  online:        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=300&fit=crop&q=75',
}

function EventCard({ event }: { event: Event }) {
  const badge  = TYPE_BADGE[event.event_type]  ?? 'bg-gray-100 text-gray-600'
  const imgSrc = TYPE_IMAGE[event.event_type]  ?? ''
  const date   = new Date(event.date_start)
  const end    = new Date(event.date_end)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition-all overflow-hidden flex flex-col">
      <div className="h-44 overflow-hidden shrink-0">
        {imgSrc
          ? <img src={imgSrc} alt={event.event_type} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"/>
          : <div className="w-full h-full bg-indigo-900 flex items-center justify-center text-white text-5xl font-mono">&lt;/&gt;</div>
        }
      </div>
      <div className="p-4 flex flex-col flex-1">
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize inline-block w-fit mb-2 ${badge}`}>
          {event.event_type.replace('_', ' ')}
        </span>
        <h3 className="font-bold text-gray-900 text-sm leading-snug mb-2 line-clamp-2">{event.title}</h3>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
          <CalendarDays size={11} className="shrink-0"/>
          <span>
            {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            {' · '}{date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            {' – '}{end.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        {event.location && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
            <MapPin size={11} className="shrink-0"/>
            <span className="truncate">{event.location}</span>
          </div>
        )}
        <div className="flex justify-end mt-auto mb-3">
          <span className="text-xs text-gray-400">+{event.current_registrations} interested</span>
        </div>
        <Link to={`/events/${event.id}`} className="block w-full text-center text-sm font-semibold text-indigo-600 border border-indigo-400 py-2 rounded-xl hover:bg-indigo-600 hover:text-white transition-all">
          Register
        </Link>
      </div>
    </div>
  )
}

/* ── Hero illustration matching the reference design ─────────── */
function HeroIllustration() {
  return (
    <svg viewBox="0 0 420 240" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="bgGlow" cx="55%" cy="55%" r="45%">
          <stop offset="0%" stopColor="#C7D2FE" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#EEF2FF" stopOpacity="0"/>
        </radialGradient>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="4" floodColor="#6366F1" floodOpacity="0.12"/>
        </filter>
        <linearGradient id="calHdr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8"/>
          <stop offset="100%" stopColor="#6366F1"/>
        </linearGradient>
        <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A"/>
          <stop offset="100%" stopColor="#FCD34D"/>
        </linearGradient>
      </defs>

      {/* BG glow */}
      <ellipse cx="250" cy="130" rx="170" ry="130" fill="url(#bgGlow)"/>

      {/* ════════════════ CALENDAR ════════════════ */}
      <g filter="url(#softShadow)">
        {/* Calendar shadow */}
        <rect x="173" y="18" width="160" height="185" rx="14" fill="#A5B4FC" opacity="0.2"/>
        {/* Calendar body */}
        <rect x="168" y="13" width="160" height="185" rx="14" fill="white"/>
        {/* Header */}
        <rect x="168" y="13" width="160" height="48" rx="14" fill="url(#calHdr)"/>
        <rect x="168" y="40" width="160" height="21" fill="#6366F1"/>
        {/* Rings */}
        <rect x="198" y="4"  width="12" height="24" rx="6" fill="#4338CA"/>
        <rect x="296" y="4"  width="12" height="24" rx="6" fill="#4338CA"/>
        <rect x="200" y="4"  width="8"  height="24" rx="4" fill="#312E81"/>
        <rect x="298" y="4"  width="8"  height="24" rx="4" fill="#312E81"/>
        {/* Month label */}
        <text x="248" y="41" textAnchor="middle" fill="white" fontSize="11" fontWeight="700" fontFamily="system-ui,sans-serif">NOVEMBER 2026</text>
        {/* Day abbreviations */}
        <text x="179" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">S</text>
        <text x="202" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">M</text>
        <text x="225" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">T</text>
        <text x="248" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">W</text>
        <text x="271" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">T</text>
        <text x="294" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">F</text>
        <text x="317" y="72" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="system-ui">S</text>
        <line x1="172" y1="76" x2="324" y2="76" stroke="#E0E7FF" strokeWidth="1"/>
        {/* Row 0 */}
        <text x="317" y="89" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">1</text>
        {/* Row 1 */}
        <text x="179" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">2</text>
        <text x="202" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">3</text>
        <text x="225" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">4</text>
        <text x="248" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">5</text>
        <text x="271" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">6</text>
        <text x="294" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">7</text>
        <text x="317" y="104" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">8</text>
        {/* Row 2: 15 highlighted */}
        <text x="179" y="119" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">9</text>
        <text x="202" y="119" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">10</text>
        <text x="225" y="119" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">11</text>
        <text x="248" y="119" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">12</text>
        <text x="271" y="119" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">13</text>
        <text x="294" y="119" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">14</text>
        <circle cx="317" cy="115.5" r="10" fill="#6366F1"/>
        <text x="317" y="119" textAnchor="middle" fill="white" fontSize="8.5" fontWeight="700" fontFamily="system-ui">15</text>
        {/* Row 3: 20 highlighted */}
        <text x="179" y="134" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">16</text>
        <text x="202" y="134" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">17</text>
        <text x="225" y="134" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">18</text>
        <text x="248" y="134" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">19</text>
        <circle cx="271" cy="130.5" r="10" fill="#A5B4FC"/>
        <text x="271" y="134" textAnchor="middle" fill="white" fontSize="8.5" fontWeight="700" fontFamily="system-ui">20</text>
        <text x="294" y="134" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">21</text>
        <text x="317" y="134" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">22</text>
        {/* Row 4 */}
        <text x="179" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">23</text>
        <text x="202" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">24</text>
        <text x="225" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">25</text>
        <text x="248" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">26</text>
        <text x="271" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">27</text>
        <text x="294" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">28</text>
        <text x="317" y="149" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">29</text>
        {/* Row 5 */}
        <text x="179" y="164" textAnchor="middle" fill="#374151" fontSize="8.5" fontFamily="system-ui">30</text>
      </g>

      {/* ════════ LEFT PLANT ════════ */}
      <rect x="14" y="196" width="26" height="32" rx="4" fill="#BBF7D0"/>
      <rect x="14" y="196" width="26" height="10" rx="4" fill="#86EFAC"/>
      <rect x="24" y="196" width="6" height="32" fill="#86EFAC"/>
      <ellipse cx="27" cy="180" rx="15" ry="19" fill="#22C55E"/>
      <ellipse cx="15" cy="190" rx="10" ry="13" fill="#4ADE80"/>
      <ellipse cx="39" cy="188" rx="11" ry="14" fill="#4ADE80"/>
      <ellipse cx="27" cy="174" rx="9"  ry="12" fill="#16A34A"/>

      {/* ════════ PERSON 1 — seated woman, yellow top ════════ */}
      {/* Ground shadow */}
      <ellipse cx="80" cy="228" rx="46" ry="9" fill="#6366F1" opacity="0.08"/>
      {/* Crossed legs */}
      <path d="M44 174 Q38 190 30 204 Q42 210 58 206 Q62 191 80 188 Q98 191 102 206 Q118 210 130 204 Q122 190 116 174Z" fill="#1E3A5F"/>
      {/* Shoes */}
      <ellipse cx="38"  cy="207" rx="12" ry="5" fill="#0F172A"/>
      <ellipse cx="122" cy="207" rx="12" ry="5" fill="#0F172A"/>
      {/* Laptop */}
      <rect x="32"  y="160" width="96" height="42" rx="6" fill="#C7D2FE"/>
      <rect x="34"  y="162" width="92" height="38" rx="5" fill="#312E81"/>
      <text x="80"  y="177" textAnchor="middle" fill="#818CF8" fontSize="10" fontFamily="monospace">airnn</text>
      <text x="80"  y="194" textAnchor="middle" fill="white"   fontSize="16" fontFamily="monospace">&lt;/&gt;</text>
      <rect x="24"  y="202" width="112" height="8" rx="4" fill="#A5B4FC"/>
      {/* Torso yellow */}
      <path d="M58 140 Q80 154 102 140 L100 173 Q80 180 60 173Z" fill="#F59E0B"/>
      {/* Left arm */}
      <path d="M58 148 Q40 162 34 178" stroke="#F59E0B" strokeWidth="15" strokeLinecap="round" fill="none"/>
      <circle cx="32" cy="180" r="10" fill="url(#skinGrad)"/>
      {/* Right arm */}
      <path d="M102 148 Q120 162 126 178" stroke="#F59E0B" strokeWidth="15" strokeLinecap="round" fill="none"/>
      <circle cx="128" cy="180" r="10" fill="url(#skinGrad)"/>
      {/* Neck */}
      <rect x="74" y="124" width="12" height="20" rx="6" fill="url(#skinGrad)"/>
      {/* Head */}
      <circle cx="80" cy="110" r="22" fill="url(#skinGrad)"/>
      {/* Hair brown bob */}
      <path d="M60 103 Q63 80 80 78 Q97 80 100 103 Q96 89 80 87 Q64 89 60 103Z" fill="#78350F"/>
      <path d="M60 108 Q57 125 61 136" stroke="#78350F" strokeWidth="10" strokeLinecap="round" fill="none"/>
      <path d="M100 108 Q103 125 99 136" stroke="#78350F" strokeWidth="10" strokeLinecap="round" fill="none"/>
      {/* Eyes */}
      <circle cx="73" cy="108" r="3" fill="#1F2937"/>
      <circle cx="87" cy="108" r="3" fill="#1F2937"/>
      <circle cx="74.2" cy="106.5" r="1.3" fill="white"/>
      <circle cx="88.2" cy="106.5" r="1.3" fill="white"/>
      {/* Smile */}
      <path d="M73 117 Q80 122 87 117" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round"/>

      {/* ════════ PERSON 2 — standing woman, teal ════════ */}
      {/* Shadow */}
      <ellipse cx="148" cy="228" rx="24" ry="8" fill="#6366F1" opacity="0.08"/>
      {/* Legs */}
      <rect x="139" y="182" width="11" height="46" rx="5.5" fill="#1E293B"/>
      <rect x="154" y="182" width="11" height="46" rx="5.5" fill="#1E293B"/>
      <ellipse cx="144.5" cy="228" rx="12" ry="5.5" fill="#0F172A"/>
      <ellipse cx="159.5" cy="228" rx="12" ry="5.5" fill="#0F172A"/>
      {/* Skirt */}
      <path d="M130 158 Q148 172 166 158 L164 185 Q148 192 132 185Z" fill="#2DD4BF"/>
      {/* Torso */}
      <rect x="134" y="122" width="28" height="40" rx="11" fill="#2DD4BF"/>
      {/* Left arm raised pointing at calendar */}
      <path d="M134 134 Q148 120 168 112" stroke="#2DD4BF" strokeWidth="14" strokeLinecap="round" fill="none"/>
      <circle cx="171" cy="110" r="10" fill="url(#skinGrad)"/>
      {/* Right arm by side */}
      <path d="M162 134 Q174 148 172 166" stroke="#2DD4BF" strokeWidth="14" strokeLinecap="round" fill="none"/>
      <circle cx="171" cy="168" r="10" fill="url(#skinGrad)"/>
      {/* Neck */}
      <rect x="142" y="108" width="12" height="18" rx="6" fill="url(#skinGrad)"/>
      {/* Head */}
      <circle cx="148" cy="94" r="21" fill="url(#skinGrad)"/>
      {/* Hair dark */}
      <path d="M129 87 Q132 65 148 63 Q164 65 167 87 Q163 74 148 72 Q133 74 129 87Z" fill="#1F2937"/>
      <path d="M129 92 Q127 112 131 124" stroke="#1F2937" strokeWidth="11" strokeLinecap="round" fill="none"/>
      <path d="M167 92 Q169 112 165 124" stroke="#1F2937" strokeWidth="11" strokeLinecap="round" fill="none"/>
      {/* Eyes */}
      <circle cx="141" cy="92" r="3" fill="#1F2937"/>
      <circle cx="155" cy="92" r="3" fill="#1F2937"/>
      <circle cx="142.2" cy="90.5" r="1.3" fill="white"/>
      <circle cx="156.2" cy="90.5" r="1.3" fill="white"/>
      <path d="M141 101 Q148 106 155 101" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round"/>

      {/* ════════ PERSON 3 — tall man, dark navy, backpack ════════ */}
      {/* Shadow */}
      <ellipse cx="370" cy="228" rx="30" ry="9" fill="#6366F1" opacity="0.08"/>
      {/* Legs */}
      <rect x="359" y="172" width="12" height="56" rx="6" fill="#1E293B"/>
      <rect x="375" y="172" width="12" height="56" rx="6" fill="#1E293B"/>
      <ellipse cx="365"  cy="228" rx="13" ry="6" fill="#0F172A"/>
      <ellipse cx="381"  cy="228" rx="13" ry="6" fill="#0F172A"/>
      {/* Body lower */}
      <path d="M348 146 Q370 160 392 146 L390 175 Q370 183 350 175Z" fill="#1D4ED8"/>
      {/* Torso */}
      <rect x="350" y="108" width="40" height="42" rx="12" fill="#1D4ED8"/>
      {/* Backpack */}
      <rect x="388" y="110" width="24" height="52" rx="9" fill="#2563EB"/>
      <rect x="386" y="128" width="5"  height="28" rx="2.5" fill="#1D4ED8"/>
      <rect x="392" y="132" width="16" height="22" rx="6"   fill="#1D4ED8"/>
      <rect x="394" y="134" width="12" height="18" rx="5"   fill="#3B82F6"/>
      {/* Left arm raised up/forward (reaching toward calendar) */}
      <path d="M350 122 Q334 108 328 92" stroke="#1D4ED8" strokeWidth="15" strokeLinecap="round" fill="none"/>
      <circle cx="325" cy="89" r="10" fill="url(#skinGrad)"/>
      {/* Right arm down */}
      <path d="M390 122 Q406 138 404 156" stroke="#1D4ED8" strokeWidth="15" strokeLinecap="round" fill="none"/>
      <circle cx="403" cy="158" r="10" fill="url(#skinGrad)"/>
      {/* Neck */}
      <rect x="364" y="94" width="12" height="18" rx="6" fill="url(#skinGrad)"/>
      {/* Head */}
      <circle cx="370" cy="80" r="23" fill="url(#skinGrad)"/>
      {/* Hair dark */}
      <path d="M349 73 Q352 50 370 48 Q388 50 391 73 Q387 60 370 58 Q353 60 349 73Z" fill="#1F2937"/>
      {/* Eyes */}
      <circle cx="363" cy="78" r="3" fill="#1F2937"/>
      <circle cx="377" cy="78" r="3" fill="#1F2937"/>
      <circle cx="364.2" cy="76.5" r="1.3" fill="white"/>
      <circle cx="378.2" cy="76.5" r="1.3" fill="white"/>
      <path d="M363 87 Q370 92 377 87" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round"/>

      {/* ════════ RIGHT PLANT ════════ */}
      <rect x="398" y="196" width="22" height="32" rx="4" fill="#BBF7D0"/>
      <rect x="398" y="196" width="22" height="10" rx="4" fill="#86EFAC"/>
      <rect x="407" y="196" width="6"  height="32" fill="#86EFAC"/>
      <ellipse cx="409" cy="180" rx="13" ry="17" fill="#22C55E"/>
      <ellipse cx="399" cy="189" rx="9"  ry="12" fill="#4ADE80"/>
      <ellipse cx="419" cy="187" rx="9"  ry="13" fill="#4ADE80"/>

      {/* Ground line */}
      <rect x="0" y="228" width="420" height="4" rx="2" fill="#C7D2FE" opacity="0.4"/>
    </svg>
  )
}

export default function HomePage() {
  const navigate = useNavigate()
  const [heroSearch, setHeroSearch] = useState('')
  const [upcoming, setUpcoming] = useState<Event[]>([])

  useEffect(() => {
    api.get('/events/upcoming')
      .then(r => setUpcoming(r.data.slice(0, 3)))
      .catch(() =>
        api.get('/events').then(r => setUpcoming(r.data.slice(0, 3))).catch(() => {})
      )
  }, [])

  return (
    <div className="p-6 max-w-5xl mx-auto">

      {/* ── Hero ──────────────────────────────────────────────── */}
      <div
        className="relative rounded-2xl mb-6 overflow-visible"
        style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 60%, #C7D2FE 100%)' }}
      >
        <div className="flex items-center" style={{ minHeight: '190px' }}>
          {/* Text left */}
          <div className="flex flex-col justify-center px-10 py-8 z-10" style={{ flex: '0 0 54%' }}>
            <h1 className="text-[28px] font-extrabold text-gray-900 leading-tight mb-2">
              Discover. Connect. Grow.
            </h1>
            <p className="text-gray-500 text-sm mb-5 leading-relaxed">
              Find workshops, hackathons, meetups and more.<br />
              Be part of a vibrant community!
            </p>
            <form
              onSubmit={e => { e.preventDefault(); const q = heroSearch.trim(); if (q) navigate(`/events?search=${encodeURIComponent(q)}`) }}
              className="flex gap-2"
              style={{ maxWidth: '380px' }}
            >
              <div className="flex-1 relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input
                  value={heroSearch}
                  onChange={e => setHeroSearch(e.target.value)}
                  placeholder="Search events, topics, or locations..."
                  className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none shadow-sm border border-white/60"
                />
              </div>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors shrink-0 shadow-sm">
                <Search size={15}/>
              </button>
            </form>
          </div>

          {/* Illustration right — overflows bottom so characters "stand" on the hero edge */}
          <div className="relative z-10 overflow-visible" style={{ flex: '0 0 46%', height: '220px' }}>
            <HeroIllustration />
          </div>
        </div>
      </div>

      {/* ── Category Tiles ────────────────────────────────────── */}
      <div className="grid grid-cols-6 gap-3 mb-7">
        {CATEGORIES.map(cat => (
          <Link
            key={cat.label}
            to={`/events?event_type=${cat.type}`}
            className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2.5 border border-gray-100 hover:border-indigo-200 hover:shadow-sm transition-all group"
          >
            <div className={`w-12 h-12 rounded-xl ${cat.bg} flex items-center justify-center`}>
              <cat.icon size={22} className={cat.color}/>
            </div>
            <span className="text-xs font-semibold text-gray-700 group-hover:text-indigo-600 transition-colors text-center leading-tight">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>

      {/* ── Upcoming Events ───────────────────────────────────── */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Upcoming Events</h2>
        <Link to="/events" className="text-sm text-indigo-600 hover:underline font-medium">
          View all →
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {upcoming.map(e => <EventCard key={e.id} event={e}/>)}
        {upcoming.length === 0 && (
          <div className="col-span-3 bg-white rounded-2xl border border-gray-100 text-center py-16 text-gray-400 text-sm">
            No upcoming events yet.{' '}
            <Link to="/events/create" className="text-indigo-600 hover:underline font-medium">
              Create one
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
