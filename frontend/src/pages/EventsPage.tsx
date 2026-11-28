import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../hooks/useApi'
import type { Event } from '../types'
import { CalendarDays, MapPin, Users, ChevronDown, X } from 'lucide-react'

// ── Config ───────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { value: '',              label: 'All' },
  { value: 'workshop',      label: 'Workshops' },
  { value: 'hackathon',     label: 'Hackathons' },
  { value: 'meetup',        label: 'Meetups' },
  { value: 'college_event', label: 'College Events' },
  { value: 'community',     label: 'Community' },
  { value: 'online',        label: 'Online Events' },
]

const DATE_FILTERS = [
  { value: '',      label: 'Any Date' },
  { value: 'today', label: 'Today' },
  { value: 'week',  label: 'This Week' },
  { value: 'month', label: 'This Month' },
]

const TYPE_BADGE: Record<string, string> = {
  workshop:      'bg-indigo-100 text-indigo-600',
  hackathon:     'bg-purple-100 text-purple-600',
  meetup:        'bg-emerald-100 text-emerald-600',
  college_event: 'bg-orange-100 text-orange-600',
  community:     'bg-pink-100 text-pink-600',
  online:        'bg-cyan-100 text-cyan-600',
}

const TYPE_LABEL: Record<string, string> = {
  workshop:      'Workshop',
  hackathon:     'Hackathon',
  meetup:        'Meetup',
  college_event: 'College Event',
  community:     'Community',
  online:        'Online Event',
}

const TYPE_IMAGE: Record<string, string> = {
  workshop:      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=320&h=200&fit=crop&q=75',
  hackathon:     'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=320&h=200&fit=crop&q=75',
  meetup:        'https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=320&h=200&fit=crop&q=75',
  college_event: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=320&h=200&fit=crop&q=75',
  community:     'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=320&h=200&fit=crop&q=75',
  online:        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=320&h=200&fit=crop&q=75',
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function EventsPage() {
  const [searchParams]      = useSearchParams()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Pending: what the user has selected but not yet applied
  const [pendingCategory, setPendingCategory] = useState(searchParams.get('event_type') || '')
  const [pendingDate, setPendingDate]         = useState('')
  const [pendingLocation, setPendingLocation] = useState('')

  // Applied: what's actually sent to the API
  const [appliedCategory, setAppliedCategory] = useState(searchParams.get('event_type') || '')
  const [appliedDate, setAppliedDate]         = useState('')
  const [appliedLocation, setAppliedLocation] = useState('')
  const [appliedSearch, setAppliedSearch]     = useState(searchParams.get('search') || '')

  const [sortBy, setSortBy] = useState('upcoming')

  // When the URL ?search= param changes (TopBar navigation), re-apply it
  useEffect(() => {
    const q = searchParams.get('search') || ''
    setAppliedSearch(q)
  }, [searchParams])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const params: Record<string, string> = {}
    if (appliedCategory) params.event_type   = appliedCategory
    if (appliedDate)     params.date_filter  = appliedDate
    if (appliedLocation) params.location     = appliedLocation
    if (appliedSearch)   params.search       = appliedSearch
    api.get('/events/', { params })
      .then(r => setEvents(Array.isArray(r.data) ? r.data : []))
      .catch(err => {
        setEvents([])
        setError(err?.response?.data?.detail || err?.message || 'Failed to load events')
      })
      .finally(() => setLoading(false))
  }, [appliedCategory, appliedDate, appliedLocation, appliedSearch])

  function applyFilters() {
    setAppliedCategory(pendingCategory)
    setAppliedDate(pendingDate)
    setAppliedLocation(pendingLocation)
  }

  const sortedEvents = [...events].sort((a, b) => {
    if (sortBy === 'popular') return b.current_registrations - a.current_registrations
    if (sortBy === 'newest')  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    return new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
  })

  return (
    <div className="p-6 max-w-6xl mx-auto">

      {/* Page heading */}
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Discover Events</h1>

      <div className="flex gap-5">

        {/* ── Sidebar ──────────────────────────────────────────── */}
        <aside className="w-52 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-6">

            {/* Categories */}
            <p className="text-sm font-bold text-gray-800 mb-3">Categories</p>
            <div className="space-y-2.5 mb-5">
              {CATEGORIES.map(opt => (
                <label key={opt.value} onClick={() => setPendingCategory(opt.value)} className="flex items-center gap-2.5 cursor-pointer select-none">
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      pendingCategory === opt.value
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'bg-white border-gray-300 hover:border-indigo-400'
                    }`}
                  >
                    {pendingCategory === opt.value && (
                      <svg viewBox="0 0 10 8" className="w-2.5 h-2.5" fill="none">
                        <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm cursor-pointer ${pendingCategory === opt.value ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>

            {/* Date */}
            <p className="text-sm font-bold text-gray-800 mb-3">Date</p>
            <div className="space-y-2.5 mb-5">
              {DATE_FILTERS.map(opt => (
                <label key={opt.value} onClick={() => setPendingDate(opt.value)} className="flex items-center gap-2.5 cursor-pointer select-none">
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      pendingDate === opt.value
                        ? 'border-indigo-600'
                        : 'border-gray-300 hover:border-indigo-400'
                    }`}
                  >
                    {pendingDate === opt.value && (
                      <div className="w-2 h-2 rounded-full bg-indigo-600"/>
                    )}
                  </div>
                  <span className={`text-sm cursor-pointer ${pendingDate === opt.value ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>

            {/* Location */}
            <p className="text-sm font-bold text-gray-800 mb-3">Location</p>
            <div className="relative mb-5">
              <select
                value={pendingLocation}
                onChange={e => setPendingLocation(e.target.value)}
                className="w-full text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-2 bg-white appearance-none focus:outline-none focus:border-indigo-400 cursor-pointer"
              >
                <option value="">All Locations</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Chennai">Chennai</option>
                <option value="Delhi">Delhi</option>
                <option value="Online">Online</option>
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
            </div>

            <button
              onClick={applyFilters}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────── */}
        <div className="flex-1 min-w-0">

          {/* Active search chip */}
          {appliedSearch && (
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm text-gray-500">Results for:</span>
              <span className="flex items-center gap-1.5 text-sm font-medium bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200">
                "{appliedSearch}"
                <button onClick={() => setAppliedSearch('')} className="text-indigo-400 hover:text-indigo-600">
                  <X size={13} />
                </button>
              </span>
            </div>
          )}

          {/* Count + sort row */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {loading ? 'Loading...' : `${sortedEvents.length} events found`}
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              Sort by:
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="text-sm text-gray-700 font-medium border border-gray-200 rounded-lg pl-3 pr-7 py-1.5 bg-white appearance-none focus:outline-none focus:border-indigo-400 cursor-pointer"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="popular">Popular</option>
                  <option value="newest">Newest</option>
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
              </div>
            </div>
          </div>

          {/* Event list */}
          {loading ? (
            <div className="text-center py-20 text-gray-400 text-sm">Loading events...</div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-500 text-sm font-medium mb-2">Could not load events</p>
              <p className="text-gray-400 text-xs mb-4">{error}</p>
              <button
                onClick={applyFilters}
                className="text-sm text-indigo-600 underline"
              >
                Try again
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-20 text-gray-400 text-sm">No events found.</div>
          ) : (
            <div className="space-y-3">
              {sortedEvents.map(event => {
                const badge  = TYPE_BADGE[event.event_type] ?? 'bg-gray-100 text-gray-500'
                const label  = TYPE_LABEL[event.event_type] ?? event.event_type
                const imgSrc = TYPE_IMAGE[event.event_type] ?? ''
                const start  = new Date(event.date_start)
                const end    = new Date(event.date_end)

                const dateStr = start.toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })
                const startTime = start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                const endTime   = end.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

                return (
                  <div
                    key={event.id}
                    className="bg-white border border-gray-200 rounded-xl flex overflow-hidden hover:shadow-md transition-shadow"
                  >
                    {/* Thumbnail */}
                    <div className="w-44 shrink-0 overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={label}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 px-5 py-4 min-w-0 flex flex-col justify-between">
                      <div>
                        {/* Badge + View Details */}
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badge}`}>
                            {label}
                          </span>
                          <Link
                            to={`/events/${event.id}`}
                            className="shrink-0 text-sm font-medium text-indigo-600 border border-indigo-300 hover:bg-indigo-50 px-4 py-1.5 rounded-lg transition-colors"
                          >
                            View Details
                          </Link>
                        </div>

                        {/* Title */}
                        <h3 className="font-bold text-gray-900 text-base leading-snug mb-2">
                          {event.title}
                        </h3>

                        {/* Date + location */}
                        <div className="space-y-1">
                          <p className="flex items-center gap-1.5 text-xs text-gray-500">
                            <CalendarDays size={12} className="text-gray-400 shrink-0"/>
                            {dateStr} • {startTime} – {endTime}
                          </p>
                          {event.location && (
                            <p className="flex items-center gap-1.5 text-xs text-gray-500">
                              <MapPin size={12} className="text-gray-400 shrink-0"/>
                              {event.location}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Interested — bottom right */}
                      <div className="flex justify-end mt-2">
                        <p className="flex items-center gap-1.5 text-xs text-gray-400">
                          <Users size={13}/>
                          {event.current_registrations}+ interested
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
