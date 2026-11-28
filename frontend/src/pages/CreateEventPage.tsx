import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { Sparkles } from 'lucide-react'

const EVENT_TYPES = ['workshop', 'hackathon', 'meetup', 'college_event', 'community', 'online']

export default function CreateEventPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    event_type: 'workshop',
    description: '',
    short_description: '',
    location: '',
    venue: '',
    date_start: '',
    date_end: '',
    max_capacity: 100,
    is_featured: false,
    is_team_event: false,
    team_size_limit: 4,
    registration_deadline: '',
    tags: '',
  })

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }))

  const generateDescription = async () => {
    if (!form.title) { toast.error('Enter a title first'); return }
    setAiLoading(true)
    try {
      const { data } = await api.post('/ai/generate-description', {
        title: form.title,
        event_type: form.event_type,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        location: form.location || undefined,
      })
      setForm(f => ({ ...f, description: data.description || f.description }))
      toast.success('Description generated!')
    } catch {
      toast.error('AI service unavailable')
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.date_end && form.date_start && form.date_end <= form.date_start) {
      toast.error('End date must be after start date')
      return
    }
    setLoading(true)
    try {
      const payload = {
        ...form,
        max_capacity: Number(form.max_capacity),
        team_size_limit: Number(form.team_size_limit),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        registration_deadline: form.registration_deadline || undefined,
      }
      const { data } = await api.post('/events', payload)
      toast.success('Event created!')
      navigate(`/events/${data.id}`)
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : undefined
      toast.error(msg || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Create New Event</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Event Title *</label>
          <input
            value={form.title} onChange={update('title')} required
            placeholder="e.g. React Workshop for Beginners"
            className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Type *</label>
            <select
              value={form.event_type} onChange={update('event_type')}
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            >
              {EVENT_TYPES.map(t => (
                <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Capacity *</label>
            <input
              type="number" min={1} value={form.max_capacity} onChange={update('max_capacity')} required
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date & Time *</label>
            <input
              type="datetime-local" value={form.date_start} onChange={update('date_start')} required
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date & Time *</label>
            <input
              type="datetime-local" value={form.date_end} onChange={update('date_end')} required
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location / City</label>
            <input
              value={form.location} onChange={update('location')}
              placeholder="e.g. Bangalore"
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
            <input
              value={form.venue} onChange={update('venue')}
              placeholder="e.g. PESU Innovation Centre"
              className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
          <input
            value={form.tags} onChange={update('tags')}
            placeholder="e.g. react, javascript, frontend"
            className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-medium text-gray-700">Description</label>
            <button
              type="button"
              onClick={generateDescription}
              disabled={aiLoading}
              className="flex items-center gap-1.5 text-xs text-purple-600 hover:text-purple-700 font-medium disabled:opacity-50"
            >
              <Sparkles size={12} /> {aiLoading ? 'Generating...' : 'AI Generate'}
            </button>
          </div>
          <textarea
            value={form.description} onChange={update('description')}
            rows={5}
            placeholder="Describe the event, agenda, who should attend..."
            className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Short Description (1-2 lines)</label>
          <input
            value={form.short_description} onChange={update('short_description')}
            placeholder="Quick one-liner for event cards..."
            className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2 cursor-pointer text-gray-700">
            <input type="checkbox" checked={form.is_featured} onChange={update('is_featured')} className="accent-blue-600" />
            Mark as Featured
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-gray-700">
            <input type="checkbox" checked={form.is_team_event} onChange={update('is_team_event')} className="accent-blue-600" />
            Team Event (Hackathon)
          </label>
        </div>

        {form.is_team_event && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Team Size</label>
            <input
              type="number" min={2} max={10} value={form.team_size_limit} onChange={update('team_size_limit')}
              className="w-32 border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Event'}
        </button>
      </form>
    </div>
  )
}
