import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../hooks/useApi'
import type { Event } from '../types'
import { MapPin, Edit2, X, Check } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = ['About', 'Interests', 'Skills', 'Activity']

const DEFAULT_INTERESTS = ['AI & GenAI', 'Java', 'Cloud', 'UI5', 'Hackathons', 'Community']
const DEFAULT_SKILLS    = ['Python', 'React', 'FastAPI', 'Docker', 'SQL']

// ── Illustrated avatar SVG ────────────────────────────────────────────────────

function AvatarIllustration({ name }: { name: string }) {
  const palettes = [
    { bg: '#FDE8D8', skin: '#F4A57C', hair: '#2D1B0E', shirt: '#5B7BD5' },
    { bg: '#D8EAF5', skin: '#A0C4E8', hair: '#1B2B4B', shirt: '#E07B54' },
    { bg: '#E8F5E0', skin: '#A8D58A', hair: '#2A3B1A', shirt: '#7B5BD5' },
    { bg: '#F5E0EA', skin: '#E8A8C4', hair: '#3B1A2A', shirt: '#5BD57B' },
  ]
  const p = palettes[name.charCodeAt(0) % palettes.length]
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full">
      <circle cx="40" cy="40" r="40" fill={p.bg}/>
      {/* hair back */}
      <ellipse cx="40" cy="28" rx="20" ry="18" fill={p.hair}/>
      {/* face */}
      <circle cx="40" cy="38" r="17" fill={p.skin}/>
      {/* hair sides */}
      <ellipse cx="22" cy="38" rx="4" ry="10" fill={p.hair}/>
      <ellipse cx="58" cy="38" rx="4" ry="10" fill={p.hair}/>
      {/* hair top bun */}
      <ellipse cx="40" cy="21" rx="8" ry="6" fill={p.hair}/>
      <circle cx="40" cy="17" r="5" fill={p.hair}/>
      {/* body / shirt */}
      <path d="M8 80 Q8 60 40 57 Q72 60 72 80Z" fill={p.shirt}/>
      {/* neck */}
      <rect x="35" y="52" width="10" height="6" rx="3" fill={p.skin}/>
      {/* whites of eyes */}
      <ellipse cx="33" cy="37" rx="4"   ry="3.5" fill="white"/>
      <ellipse cx="47" cy="37" rx="4"   ry="3.5" fill="white"/>
      {/* irises */}
      <circle cx="33.5" cy="37.5" r="2.2" fill={p.hair}/>
      <circle cx="47.5" cy="37.5" r="2.2" fill={p.hair}/>
      {/* pupils */}
      <circle cx="33.8" cy="37.5" r="1" fill="#000" opacity="0.6"/>
      <circle cx="47.8" cy="37.5" r="1" fill="#000" opacity="0.6"/>
      {/* eyebrows */}
      <path d="M29 33 Q33 31 37 33" stroke={p.hair} strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M43 33 Q47 31 51 33" stroke={p.hair} strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      {/* nose */}
      <path d="M40 39 Q38 43 40 44 Q42 43 40 39" stroke="#C08060" strokeWidth="0.8" fill="none"/>
      {/* smile */}
      <path d="M34 46 Q40 51 46 46" stroke="#C08060" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { user, token, setAuth } = useAuthStore()
  const [tab, setTab]           = useState('About')
  const [myEvents, setMyEvents] = useState<Event[]>([])
  const [regCount, setRegCount] = useState(0)
  const [editing, setEditing]   = useState(false)
  const [saving, setSaving]     = useState(false)
  const [editForm, setEditForm] = useState({ bio: '', location: '', skills: '', interests: '' })

  useEffect(() => {
    if (!user) return
    api.get('/events').then((r: { data: Event[] }) => {
      const all: Event[] = r.data
      setMyEvents(all.filter(e => e.organizer.id === user.id))
    }).catch(() => {})

    api.get('/events/registrations/my').then((r: { data: { status: string }[] }) => {
      setRegCount(r.data.length)
    }).catch(() => {})
  }, [user])

  if (!user) {
    return (
      <div className="p-6 flex flex-col items-center justify-center py-24">
        <p className="text-gray-500 mb-4 text-sm">Sign in to view your profile.</p>
        <Link to="/login" className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors">
          Sign In
        </Link>
      </div>
    )
  }

  const startEdit = () => {
    setEditForm({
      bio:       user.bio       ?? '',
      location:  user.location  ?? '',
      skills:    (user.skills    ?? []).join(', '),
      interests: (user.interests ?? []).join(', '),
    })
    setEditing(true)
  }

  const saveEdit = async () => {
    setSaving(true)
    try {
      const payload = {
        bio:       editForm.bio       || null,
        location:  editForm.location  || null,
        skills:    editForm.skills    ? editForm.skills.split(',').map(s => s.trim()).filter(Boolean)    : [],
        interests: editForm.interests ? editForm.interests.split(',').map(s => s.trim()).filter(Boolean) : [],
      }
      const { data: updated } = await api.patch('/auth/me', payload)
      setAuth(updated, token!)
      setEditing(false)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const interests = user.interests?.length > 0 ? user.interests : DEFAULT_INTERESTS
  const skills    = user.skills?.length    > 0 ? user.skills    : DEFAULT_SKILLS
  const displayName = user.username.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

  return (
    <div className="p-6 max-w-3xl mx-auto">

      {/* ── Single white card ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">

        {/* Header */}
        <div className="px-6 pt-6 pb-5 flex items-start gap-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full overflow-hidden shrink-0 border-2 border-gray-100">
            <AvatarIllustration name={user.username} />
          </div>

          {/* Name / bio / location — or inline edit form */}
          {editing ? (
            <div className="flex-1 min-w-0 pt-1 space-y-2">
              <div>
                <label className="text-xs text-gray-500 block mb-0.5">Bio</label>
                <textarea
                  rows={2}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                  value={editForm.bio}
                  onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-0.5">Location</label>
                <input
                  type="text"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={editForm.location}
                  onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-0.5">Skills (comma-separated)</label>
                <input
                  type="text"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={editForm.skills}
                  onChange={e => setEditForm(f => ({ ...f, skills: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-0.5">Interests (comma-separated)</label>
                <input
                  type="text"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={editForm.interests}
                  onChange={e => setEditForm(f => ({ ...f, interests: e.target.value }))}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0 pt-1">
              <h1 className="text-xl font-bold text-gray-900 leading-tight">{displayName}</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {user.bio || 'SAP Scholar • Tech Enthusiast'}
              </p>
              {user.location && (
                <p className="flex items-center gap-1 text-gray-400 text-xs mt-1.5">
                  <MapPin size={11}/> {user.location}
                </p>
              )}
            </div>
          )}

          {/* Edit / Save / Cancel buttons */}
          {editing ? (
            <div className="shrink-0 flex gap-2 mt-1">
              <button
                onClick={saveEdit}
                disabled={saving}
                className="flex items-center gap-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-4 py-2 rounded-lg transition-colors"
              >
                <Check size={13}/> {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                onClick={() => setEditing(false)}
                disabled={saving}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
              >
                <X size={13}/>
              </button>
            </div>
          ) : (
            <button
              onClick={startEdit}
              className="shrink-0 flex items-center gap-1.5 text-sm font-medium text-indigo-600 border border-indigo-300 hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors mt-1"
            >
              <Edit2 size={13}/>
              Edit Profile
            </button>
          )}
        </div>

        {/* Stats row */}
        <div className="border-t border-gray-100 flex divide-x divide-gray-100">
          <div className="flex-1 py-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{regCount}</p>
            <p className="text-xs text-gray-500 mt-0.5">Events Joined</p>
          </div>
          <div className="flex-1 py-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{myEvents.length}</p>
            <p className="text-xs text-gray-500 mt-0.5">Events Created</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-gray-100 flex">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                tab === t
                  ? 'text-indigo-600 border-indigo-600'
                  : 'text-gray-500 border-transparent hover:text-gray-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="px-6 py-5">

          {/* About tab — shows bio + interests together (matches mockup) */}
          {tab === 'About' && (
            <div>
              <p className="font-semibold text-gray-900 text-sm mb-2">About Me</p>
              <p className="text-sm text-gray-600 leading-relaxed mb-5">
                {user.bio || 'Passionate about technology, learning and building meaningful solutions. Interested in Java, cloud, UI5 and Agentic AI.'}
              </p>
              <p className="font-semibold text-gray-900 text-sm mb-3">Interests</p>
              <div className="flex flex-wrap gap-2">
                {interests.map(interest => (
                  <span
                    key={interest}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tab === 'Interests' && (
            <div>
              <p className="font-semibold text-gray-900 text-sm mb-3">Interests</p>
              <div className="flex flex-wrap gap-2">
                {interests.map(interest => (
                  <span
                    key={interest}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tab === 'Skills' && (
            <div>
              <p className="font-semibold text-gray-900 text-sm mb-3">Skills</p>
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => (
                  <span
                    key={skill}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-blue-50 text-blue-600"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tab === 'Activity' && (
            <div>
              <p className="font-semibold text-gray-900 text-sm mb-3">Recent Activity</p>
              {myEvents.length > 0 ? (
                <div className="space-y-3">
                  {myEvents.slice(0, 6).map(event => (
                    <Link
                      key={event.id}
                      to={`/events/${event.id}`}
                      className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0 hover:text-indigo-600 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                        <span className="text-indigo-600 text-xs font-bold">{event.title[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
                          {event.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(event.date_start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full shrink-0 ${
                        event.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {event.status}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No recent activity.</p>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
