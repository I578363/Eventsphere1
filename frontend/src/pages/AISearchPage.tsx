import { useState } from 'react'
import api from '../hooks/useApi'
import type { SearchResult } from '../types'
import { Search, Cpu, Sparkles, AlertCircle, CalendarDays, MapPin, ExternalLink, Globe, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'

interface GoogleEvent {
  title: string
  date: string | null
  location: string | null
  description: string | null
  link: string | null
  thumbnail: string | null
  source: string | null
}

const SUGGESTIONS = [
  'machine learning workshop for beginners',
  'hackathon on web development',
  'data science meetup in Bangalore',
  'cloud computing college event',
]

const EVENT_TYPE_CHIPS = [
  { label: 'Hackathon',    value: 'hackathon',         color: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100' },
  { label: 'Workshop',     value: 'workshop',          color: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100' },
  { label: 'Meetup',       value: 'meetup',            color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
  { label: 'Conference',   value: 'conference',        color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
  { label: 'College Event',value: 'college event tech',color: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' },
  { label: 'Online',       value: 'online event',      color: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100' },
  { label: 'Others',       value: 'tech seminar bootcamp training',color: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100' },
]

const INDIA_LOCATIONS = [
  { group: 'Metro Cities',   places: ['Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune'] },
  { group: 'Tier 2 Cities',  places: ['Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Indore', 'Bhopal', 'Nagpur', 'Coimbatore', 'Kochi', 'Visakhapatnam', 'Vadodara', 'Surat', 'Patna', 'Bhubaneswar', 'Mysore', 'Thiruvananthapuram'] },
  { group: 'Tech Hubs',      places: ['Noida', 'Gurugram', 'Navi Mumbai', 'Whitefield Bangalore', 'Hinjewadi Pune', 'HITEC City Hyderabad', 'Electronic City Bangalore'] },
  { group: 'States',         places: ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Kerala', 'Andhra Pradesh', 'Madhya Pradesh', 'Haryana', 'Punjab', 'Odisha', 'Bihar', 'Assam'] },
]

export default function AISearchPage() {
  const [query, setQuery]                   = useState('')
  const [results, setResults]               = useState<SearchResult[]>([])
  const [googleResults, setGoogleResults]   = useState<GoogleEvent[]>([])
  const [loading, setLoading]               = useState(false)
  const [googleLoading, setGoogleLoading]   = useState(false)
  const [searched, setSearched]             = useState(false)
  const [googleError, setGoogleError]       = useState<string | false>(false)
  const [activeType, setActiveType]         = useState('')
  const [location, setLocation]             = useState('')

  const fetchGoogleEvents = async (q: string, eventType: string, loc: string) => {
    setGoogleLoading(true)
    setGoogleError(false)
    try {
      const { data } = await api.post('/ai/google-events', {
        query: loc ? `${q} ${loc}`.trim() : q,
        event_type: eventType,
      })
      setGoogleResults(data)
    } catch (err: unknown) {
      setGoogleResults([])
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setGoogleError(detail || 'Could not fetch Google Events')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setSearched(true)
    setActiveType('hackathon')

    const [localRes] = await Promise.allSettled([
      api.post('/ai/search', { query, limit: 10 }),
    ])
    setLoading(false)
    if (localRes.status === 'fulfilled') setResults(localRes.value.data)
    else setResults([])

    fetchGoogleEvents(query, 'hackathon', location)
  }

  const handleTypeChip = (typeValue: string) => {
    setActiveType(typeValue)
    fetchGoogleEvents(query, typeValue, location)
  }

  const handleLocationChange = (loc: string) => {
    setLocation(loc)
    if (searched) fetchGoogleEvents(query, activeType, loc)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <Cpu className="text-purple-600" size={24} />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Event Search</h1>
        <p className="text-gray-500 text-sm max-w-lg mx-auto">
          Describe what kind of event you're looking for. Search local events with AI
          and discover events from Google — all in one place.
        </p>
        <div className="mt-3 flex items-center justify-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <span className="text-purple-600 text-xs font-medium">Powered by Ollama · self-hosted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-blue-600 text-xs font-medium">Google Events via SerpAPI</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="e.g. 'Python workshop for beginners' or 'hackathon on AI'..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-100 transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
        >
          <Search size={15} /> {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {!searched && (
        <div className="grid grid-cols-2 gap-3">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => setQuery(s)}
              className="text-left bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-600 hover:border-purple-300 hover:bg-purple-50/50 transition-all"
            >
              <Sparkles size={12} className="inline mr-1.5 text-purple-500" />
              {s}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-14">
          <Cpu className="animate-spin mx-auto mb-3 text-purple-500" size={28} />
          <p className="text-gray-500 text-sm">Searching local events + Google Events...</p>
        </div>
      )}

      {searched && !loading && (
        <div className="space-y-8">

          {/* ── Local AI Results ─────────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 bg-purple-100 rounded flex items-center justify-center">
                <Cpu size={11} className="text-purple-600" />
              </div>
              <p className="text-sm font-bold text-gray-800">EventSphere Results</p>
              <span className="text-xs text-gray-400 ml-1">{results.length} found</span>
            </div>
            <div className="space-y-3">
              {results.length > 0 ? results.map(r => (
                <Link
                  key={r.event_id}
                  to={`/events/${r.event_id}`}
                  className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-purple-200 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-gray-900 font-semibold text-sm">{r.title}</h3>
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full capitalize shrink-0">
                          {r.event_type?.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{r.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        {r.date_start && (
                          <span className="flex items-center gap-1">
                            <CalendarDays size={10} />
                            {new Date(r.date_start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                        {r.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={10} /> {r.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 bg-purple-50 border border-purple-100 rounded-lg px-3 py-2 text-center min-w-[52px]">
                      <div className="text-purple-600 text-sm font-bold">{(r.score * 100).toFixed(0)}%</div>
                      <div className="text-purple-400 text-xs">match</div>
                    </div>
                  </div>
                </Link>
              )) : (
                <div className="text-center py-8 text-gray-400 bg-white border border-gray-100 rounded-xl">
                  <AlertCircle className="mx-auto mb-2 text-gray-300" size={22} />
                  <p className="text-sm">No local events matched. Try a different query.</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Google Events Results ─────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center">
                <Globe size={11} className="text-blue-600" />
              </div>
              <p className="text-sm font-bold text-gray-800">Google Events</p>
              {!googleError && !googleLoading && (
                <span className="text-xs text-gray-400 ml-1">{googleResults.length} found</span>
              )}

              {/* Location dropdown */}
              <div className="relative ml-auto">
                <MapPin size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <select
                  value={location}
                  onChange={e => handleLocationChange(e.target.value)}
                  disabled={googleLoading}
                  className="pl-7 pr-7 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 appearance-none focus:outline-none focus:border-blue-400 cursor-pointer disabled:opacity-50"
                >
                  <option value="">All India</option>
                  {INDIA_LOCATIONS.map(group => (
                    <optgroup key={group.group} label={group.group}>
                      {group.places.map(place => (
                        <option key={place} value={place}>{place}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Event type filter chips */}
            <div className="flex flex-wrap gap-2 mb-4">
              {EVENT_TYPE_CHIPS.map(chip => (
                <button
                  key={chip.value}
                  onClick={() => handleTypeChip(chip.value)}
                  disabled={googleLoading}
                  className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all disabled:opacity-50 ${
                    activeType === chip.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : chip.color
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {googleError ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-center">
                <p className="text-sm font-medium text-amber-700 mb-1">Google Events unavailable</p>
                <p className="text-xs text-amber-600">
                  {typeof googleError === 'string' ? googleError : 'Could not fetch Google Events. Please try again later.'}
                </p>
              </div>
            ) : googleLoading ? (
              <div className="text-center py-10">
                <Globe className="animate-spin mx-auto mb-2 text-blue-400" size={22} />
                <p className="text-xs text-gray-400">Fetching from Google Events...</p>
              </div>
            ) : googleResults.length === 0 ? (
              <div className="text-center py-8 text-gray-400 bg-white border border-gray-100 rounded-xl">
                <Globe className="mx-auto mb-2 text-gray-300" size={22} />
                <p className="text-sm">No Google Events found for this query.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {googleResults.map((ev, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-200 hover:shadow-sm transition-all">
                    <div className="flex gap-3">
                      {ev.thumbnail && (
                        <img
                          src={ev.thumbnail}
                          alt={ev.title}
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-gray-900 font-semibold text-sm leading-snug">{ev.title}</h3>
                          {ev.link && (
                            <a
                              href={ev.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 flex items-center gap-1 text-xs font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 px-2.5 py-1 rounded-lg transition-colors"
                            >
                              <ExternalLink size={11} /> View
                            </a>
                          )}
                        </div>
                        {ev.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{ev.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          {ev.date && (
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <CalendarDays size={10} /> {ev.date}
                            </span>
                          )}
                          {ev.location && (
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <MapPin size={10} /> {ev.location}
                            </span>
                          )}
                          {ev.source && (
                            <span className="text-xs text-blue-500 font-medium">{ev.source}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  )
}
