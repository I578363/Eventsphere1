import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import type { Event, Registration } from '../types'
import {
  LayoutGrid, ClipboardList, Users, Settings,
  UserCheck, Clock, AlertCircle, CheckCircle, Plus
} from 'lucide-react'

type DashTab = 'overview' | 'registrations' | 'settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IC = (props: { size?: number; className?: string }) => any

const TABS: { key: DashTab; label: string; icon: IC }[] = [
  { key: 'overview',       label: 'Overview',       icon: LayoutGrid    as unknown as IC },
  { key: 'registrations',  label: 'Registrations',  icon: ClipboardList as unknown as IC },
  { key: 'settings',       label: 'Event Settings',  icon: Settings      as unknown as IC },
]

// ── Page ─────────────────────────────────────────────────────────────────────

export default function OrganizerDashboard() {
  const { user, token }    = useAuthStore()
  const [tab, setTab]      = useState<DashTab>('overview')
  const [myEvents, setMyEvents]     = useState<Event[]>([])
  const [loading, setLoading]       = useState(true)
  const [attendees, setAttendees]   = useState<Registration[]>([])
  const [allRegistrations, setAllRegistrations] = useState<Registration[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const loadAttendees = async (eventId: number) => {
    try {
      const { data } = await api.get(`/events/${eventId}/attendees`)
      setAttendees(data)
    } catch { setAttendees([]) }
  }

  useEffect(() => {
    if (!token) return
    api.get('/events/')
      .then(async (r: { data: Event[] }) => {
        const mine = (r.data as Event[]).filter(e => e.organizer.id === user?.id)
        setMyEvents(mine)
        if (mine.length > 0) {
          setSelectedEvent(mine[0])
          loadAttendees(mine[0].id)
          // Load registrations across ALL organizer events for accurate overview stats
          const arrays = await Promise.all(
            mine.map(e => api.get(`/events/${e.id}/attendees`).then((res: { data: Registration[] }) => res.data).catch(() => [] as Registration[]))
          )
          setAllRegistrations(arrays.flat())
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.id])

  const confirmed  = allRegistrations.filter(r => r.status === 'registered' || r.status === 'attended').length
  const waitlisted = allRegistrations.filter(r => r.status === 'waitlisted').length

  const { xLabels, yTicks, pts, path, area, xPos, yPos } = useMemo(() => {
    const nDays = 6
    const days  = Array.from({ length: nDays }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (nDays - 1 - i))
      return d
    })
    const labels = days.map(d =>
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    )
    const counts = days.map(d => {
      const dateStr = d.toISOString().split('T')[0]
      return allRegistrations.filter(r =>
        r.registered_at && String(r.registered_at).startsWith(dateStr)
      ).length
    })
    const yMax   = Math.max(...counts, 10)
    const yScale = Math.ceil(yMax / 4) * 4
    const ticks  = [0, yScale / 4, yScale / 2, (yScale * 3) / 4, yScale]
    const xP = (i: number) => 40 + (i / (nDays - 1)) * 460
    const yP = (v: number) => 170 - (v / yScale) * 160
    const cPts  = counts.map((v, i) => [xP(i), yP(v)] as [number, number])
    const cPath = cPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ')
    const cArea = cPath + ` L${xP(nDays - 1)},170 L${xP(0)},170 Z`
    return { xLabels: labels, yTicks: ticks, pts: cPts, path: cPath, area: cArea, xPos: xP, yPos: yP }
  }, [allRegistrations])

  if (!user) return (
    <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
      Please sign in.
    </div>
  )

  return (
    <div className="p-6 max-w-5xl mx-auto">

      {/* Heading */}
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Organizer Dashboard</h1>

      <div className="flex gap-5">

        {/* ── Left vertical sidebar ──────────────────────────── */}
        <aside className="w-44 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-left ${
                  tab === t.key
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────── */}
        <div className="flex-1 min-w-0">

          {/* ── Overview ──────────────────────────────────────── */}
          {tab === 'overview' && (
            <div className="space-y-5">

              {/* Stat cards */}
              <div className="grid grid-cols-3 gap-4">

                {/* Total Registrations */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center mb-3">
                    <Users size={18} className="text-blue-500"/>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Total Registrations</p>
                  <p className="text-3xl font-bold text-gray-900">{allRegistrations.length}</p>
                </div>

                {/* Attendees */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center mb-3">
                    <UserCheck size={18} className="text-purple-500"/>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Confirmed</p>
                  <p className="text-3xl font-bold text-gray-900">{confirmed}</p>
                </div>

                {/* Waitlist */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center mb-3">
                    <Clock size={18} className="text-orange-500"/>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Waitlist</p>
                  <p className="text-3xl font-bold text-gray-900">{waitlisted}</p>
                </div>

              </div>

              {/* Registration Trend chart */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <p className="text-sm font-semibold text-gray-900 mb-4">Registration Trend</p>
                <svg viewBox="0 0 520 200" className="w-full" style={{ height: 200 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6366F1" stopOpacity="0.18"/>
                      <stop offset="100%" stopColor="#6366F1" stopOpacity="0.01"/>
                    </linearGradient>
                  </defs>

                  {/* Y-axis grid lines + labels */}
                  {yTicks.map(v => (
                    <g key={v}>
                      <line
                        x1="40" y1={yPos(v)} x2="500" y2={yPos(v)}
                        stroke="#F3F4F6" strokeWidth="1"
                      />
                      <text x="34" y={yPos(v) + 4} textAnchor="end" fontSize="10" fill="#9CA3AF">
                        {v}
                      </text>
                    </g>
                  ))}

                  {/* Area fill */}
                  <path d={area} fill="url(#areaGrad)"/>

                  {/* Line */}
                  <path
                    d={path}
                    stroke="#6366F1" strokeWidth="2.5"
                    fill="none" strokeLinecap="round" strokeLinejoin="round"
                  />

                  {/* Data point circles */}
                  {pts.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="4" fill="white" stroke="#6366F1" strokeWidth="2"/>
                  ))}

                  {/* X-axis labels */}
                  {xLabels.map((label, i) => (
                    <text key={label} x={xPos(i)} y="190" textAnchor="middle" fontSize="10" fill="#9CA3AF">
                      {label}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Recent Registrations table */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">Recent Registrations</p>
                </div>
                {loading ? (
                  <div className="text-center py-8 text-gray-400 text-sm">Loading...</div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Name</th>
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Event</th>
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Date</th>
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendees.length > 0 ? (
                        attendees.slice(0, 5).map(reg => (
                          <tr key={reg.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                                  {reg.user?.username?.[0]?.toUpperCase() ?? '?'}
                                </div>
                                <span className="text-sm text-gray-800 font-medium">
                                  {reg.user?.username ?? 'Unknown'}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-sm text-gray-600 max-w-[160px]">
                              <span className="truncate block">{selectedEvent?.title ?? '—'}</span>
                            </td>
                            <td className="px-5 py-3 text-xs text-gray-400">
                              {new Date(reg.registered_at).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric'
                              })}
                            </td>
                            <td className="px-5 py-3">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                                reg.status === 'registered' || reg.status === 'attended'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : reg.status === 'waitlisted'
                                  ? 'bg-orange-100 text-orange-600'
                                  : 'bg-gray-100 text-gray-500'
                              }`}>
                                {reg.status === 'registered' || reg.status === 'attended'
                                  ? <><CheckCircle size={10}/> Registered</>
                                  : reg.status === 'waitlisted'
                                  ? <><Clock size={10}/> Waitlist</>
                                  : <><AlertCircle size={10}/> Cancelled</>
                                }
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">
                            No registrations yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

            </div>
          )}

          {/* ── Registrations tab ─────────────────────────────── */}
          {tab === 'registrations' && (
            <div className="flex gap-4 items-start">

              {/* Event list */}
              <div className="w-64 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-bold text-gray-800">Your Events</p>
                  <p className="text-xs text-gray-400 mt-0.5">{myEvents.length} event{myEvents.length !== 1 ? 's' : ''}</p>
                </div>
                {myEvents.length === 0 ? (
                  <p className="text-center py-10 text-gray-400 text-sm px-4">No events found.</p>
                ) : (
                  <div className="divide-y divide-gray-50 max-h-[70vh] overflow-y-auto">
                    {myEvents.map(event => {
                      const count = allRegistrations.filter(r => r.event_id === event.id).length
                      const pct   = Math.min(Math.round((count / event.max_capacity) * 100), 100)
                      const isSelected = selectedEvent?.id === event.id
                      return (
                        <button
                          key={event.id}
                          onClick={() => { setSelectedEvent(event); loadAttendees(event.id) }}
                          className={`w-full text-left px-4 py-3 transition-colors border-l-2 ${
                            isSelected ? 'bg-indigo-50 border-indigo-600' : 'border-transparent hover:bg-gray-50'
                          }`}
                        >
                          <p className={`text-sm font-semibold truncate mb-1 ${isSelected ? 'text-indigo-800' : 'text-gray-800'}`}>
                            {event.title}
                          </p>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Users size={10} className="text-gray-400 shrink-0"/>
                            <span className="text-xs text-gray-400">{count}/{event.max_capacity}</span>
                            <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                              event.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                            }`}>{event.status}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1">
                            <div className="bg-indigo-500 h-1 rounded-full" style={{ width: `${pct}%` }}/>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Attendees panel */}
              <div className="flex-1 min-w-0 bg-white rounded-xl border border-gray-200 overflow-hidden">
                {!selectedEvent ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <Users size={32} className="text-gray-200 mb-3"/>
                    <p className="text-sm font-medium text-gray-500">Select an event to see attendees</p>
                  </div>
                ) : (
                  <>
                    {/* Panel header */}
                    <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{selectedEvent.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {attendees.length} attendee{attendees.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${
                        selectedEvent.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                      }`}>{selectedEvent.status}</span>
                    </div>

                    {/* Attendees table */}
                    {attendees.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <UserCheck size={28} className="text-gray-200 mb-2"/>
                        <p className="text-sm text-gray-400">No attendees for this event yet</p>
                      </div>
                    ) : (
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100 bg-gray-50/60">
                            <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Attendee</th>
                            <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Registered On</th>
                            <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendees.map(reg => (
                            <tr key={reg.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                                    {reg.user?.username?.[0]?.toUpperCase() ?? '?'}
                                  </div>
                                  <span className="text-sm text-gray-800 font-medium">
                                    {reg.user?.username ?? 'Unknown'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-xs text-gray-400">
                                {new Date(reg.registered_at).toLocaleDateString('en-IN', {
                                  day: 'numeric', month: 'short', year: 'numeric'
                                })}
                              </td>
                              <td className="px-5 py-3">
                                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  reg.status === 'registered' || reg.status === 'attended'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : reg.status === 'waitlisted'
                                    ? 'bg-orange-100 text-orange-600'
                                    : 'bg-gray-100 text-gray-500'
                                }`}>
                                  {reg.status === 'registered' || reg.status === 'attended'
                                    ? <><CheckCircle size={10}/> {reg.status}</>
                                    : reg.status === 'waitlisted'
                                    ? <><Clock size={10}/> Waitlisted</>
                                    : <><AlertCircle size={10}/> Cancelled</>
                                  }
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </>
                )}
              </div>

            </div>
          )}

          {/* ── Event Settings tab ────────────────────────────── */}
          {tab === 'settings' && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Event Settings</h3>
              {myEvents.length === 0 ? (
                <div className="text-center py-10 text-gray-400 text-sm">
                  <p>No events created yet.</p>
                  <Link to="/events/create" className="text-indigo-600 text-sm hover:underline mt-2 inline-block">
                    Create your first event →
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {myEvents.map(event => (
                    <div key={event.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                      <p className="text-sm font-medium text-gray-800">{event.title}</p>
                      <Link to={`/events/${event.id}`} className="text-xs text-indigo-600 hover:underline">
                        Manage →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Bottom CTA */}
    </div>
  )
}
