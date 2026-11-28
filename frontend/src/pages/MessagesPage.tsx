import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import type { Event, Post, Comment } from '../types'
import { MessageSquare, ThumbsUp, Plus, Send, LogIn } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const TYPE_LABEL: Record<string, string> = {
  workshop:      'Workshop',
  hackathon:     'Hackathon',
  meetup:        'Meetup',
  college_event: 'College Event',
  community:     'Community',
  online:        'Online Event',
}

const TYPE_DOT: Record<string, string> = {
  workshop:      'bg-indigo-400',
  hackathon:     'bg-purple-400',
  meetup:        'bg-emerald-400',
  college_event: 'bg-orange-400',
  community:     'bg-pink-400',
  online:        'bg-cyan-400',
}

export default function MessagesPage() {
  const { user } = useAuthStore()

  const [events, setEvents]           = useState<Event[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [questions, setQuestions]     = useState<Post[]>([])
  const [commentsMap, setCommentsMap] = useState<Record<number, Comment[]>>({})
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loadingQ, setLoadingQ]       = useState(false)
  const [showAskForm, setShowAskForm] = useState(false)
  const [askForm, setAskForm]         = useState({ title: '', content: '' })
  const [answerMap, setAnswerMap]     = useState<Record<number, string>>({})
  const [submitting, setSubmitting]   = useState(false)
  const [search, setSearch]           = useState('')

  useEffect(() => {
    setLoadingEvents(true)
    api.get('/events')
      .then(r => setEvents(r.data))
      .catch(() => setEvents([]))
      .finally(() => setLoadingEvents(false))
  }, [])

  useEffect(() => {
    if (!selectedEvent) return
    setLoadingQ(true)
    setQuestions([])
    setCommentsMap({})
    setShowAskForm(false)
    api.get('/posts', { params: { event_id: selectedEvent.id, post_type: 'question', limit: 50 } })
      .then(async r => {
        const posts: Post[] = r.data
        setQuestions(posts)
        // fetch all answers in parallel
        const entries = await Promise.all(
          posts.map(p =>
            api.get(`/posts/${p.id}/comments`)
               .then(res => [p.id, res.data] as [number, Comment[]])
               .catch(() => [p.id, []] as [number, Comment[]])
          )
        )
        setCommentsMap(Object.fromEntries(entries))
      })
      .catch(() => setQuestions([]))
      .finally(() => setLoadingQ(false))
  }, [selectedEvent])

  async function submitQuestion(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedEvent) return
    setSubmitting(true)
    try {
      const { data } = await api.post('/posts', {
        ...askForm,
        post_type: 'question',
        event_id: selectedEvent.id,
      })
      setQuestions(q => [data, ...q])
      setAskForm({ title: '', content: '' })
      setShowAskForm(false)
      toast.success('Question posted!')
    } catch {
      toast.error('Failed to post question')
    } finally {
      setSubmitting(false)
    }
  }

  async function submitAnswer(postId: number) {
    const content = answerMap[postId]?.trim()
    if (!content) return
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { content })
      setCommentsMap(m => ({ ...m, [postId]: [...(m[postId] ?? []), data] }))
      setAnswerMap(m => ({ ...m, [postId]: '' }))
      toast.success('Answer posted!')
    } catch {
      toast.error('Failed to post answer')
    }
  }

  async function upvote(postId: number) {
    if (!user) { toast.error('Sign in to upvote'); return }
    try {
      await api.post(`/posts/${postId}/upvote`)
      setQuestions(q => q.map(p => p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p))
    } catch {
      toast.error('Failed to upvote')
    }
  }

  const filteredEvents = events.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Messages</h1>

      <div className="flex gap-5 items-start">

        {/* ── Events list ──────────────────────────────────────── */}
        <div className="w-64 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-bold text-gray-800 mb-2">Events</p>
            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-400"
            />
          </div>

          {loadingEvents ? (
            <div className="p-4 text-sm text-gray-400 text-center">Loading...</div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-[70vh] overflow-y-auto">
              {filteredEvents.map(event => (
                <button
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className={`w-full text-left px-4 py-3 transition-colors border-l-2 ${
                    selectedEvent?.id === event.id
                      ? 'bg-indigo-50 border-indigo-600'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${TYPE_DOT[event.event_type] ?? 'bg-gray-400'}`} />
                    <p className={`text-xs font-medium truncate ${selectedEvent?.id === event.id ? 'text-indigo-700' : 'text-gray-500'}`}>
                      {TYPE_LABEL[event.event_type] ?? event.event_type}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold truncate ${selectedEvent?.id === event.id ? 'text-indigo-800' : 'text-gray-800'}`}>
                    {event.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{event.location ?? 'Online'}</p>
                </button>
              ))}
              {filteredEvents.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-6">No events found</p>
              )}
            </div>
          )}
        </div>

        {/* ── Q&A panel ────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {!selectedEvent ? (
            <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
              <MessageSquare size={36} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-600 font-semibold">Select an event to view Q&amp;A</p>
              <p className="text-sm text-gray-400 mt-1">Ask questions and get answers from registered attendees</p>
            </div>
          ) : (
            <div className="space-y-3">

              {/* Event header */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-gray-900">{selectedEvent.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {questions.length} question{questions.length !== 1 ? 's' : ''} · {selectedEvent.location ?? 'Online'}
                  </p>
                </div>
                {user ? (
                  <button
                    onClick={() => setShowAskForm(v => !v)}
                    className="flex items-center gap-1.5 shrink-0 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <Plus size={15} />
                    Ask a Question
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="flex items-center gap-1.5 shrink-0 text-sm font-medium text-indigo-600 border border-indigo-200 hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors"
                  >
                    <LogIn size={15} />
                    Sign in to ask
                  </Link>
                )}
              </div>

              {/* Ask form */}
              {showAskForm && (
                <form onSubmit={submitQuestion} className="bg-white rounded-xl border border-indigo-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-gray-800">Ask a Question</p>
                  <input
                    type="text"
                    placeholder="Question title (e.g. What tools do I need?)"
                    value={askForm.title}
                    onChange={e => setAskForm(f => ({ ...f, title: e.target.value }))}
                    required
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400"
                  />
                  <textarea
                    placeholder="Describe your question in detail..."
                    value={askForm.content}
                    onChange={e => setAskForm(f => ({ ...f, content: e.target.value }))}
                    required
                    rows={3}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400 resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAskForm(false)}
                      className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Posting...' : 'Post Question'}
                    </button>
                  </div>
                </form>
              )}

              {/* Questions */}
              {loadingQ ? (
                <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-400">
                  Loading questions...
                </div>
              ) : questions.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                  <MessageSquare size={28} className="text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 font-medium">No questions yet</p>
                  <p className="text-xs text-gray-400 mt-1">Be the first to ask a question about this event</p>
                </div>
              ) : (
                questions.map(q => (
                  <div key={q.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                    {/* Question */}
                    <div className="p-4 flex gap-3">
                      {/* Upvote */}
                      <button
                        onClick={() => upvote(q.id)}
                        className="flex flex-col items-center gap-0.5 shrink-0 pt-0.5 text-gray-400 hover:text-indigo-600 transition-colors"
                      >
                        <ThumbsUp size={14} />
                        <span className="text-xs font-semibold">{q.upvotes}</span>
                      </button>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 mb-1">{q.title}</p>
                        <p className="text-sm text-gray-600 leading-relaxed">{q.content}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          Asked by <span className="font-medium text-gray-600">{q.author.username}</span>
                          {' · '}{formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                        </p>
                      </div>

                      {/* Toggle */}
                        <div className="flex items-center gap-1.5 shrink-0 self-start text-xs font-medium text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg">
                          <MessageSquare size={12} />
                          {commentsMap[q.id]?.length ?? 0} Answers
                        </div>
                    </div>

                    {/* Answers section — always visible */}
                    <div className="border-t border-gray-100 bg-gray-50/60">

                        {(commentsMap[q.id] ?? []).length === 0 ? (
                          <p className="text-xs text-gray-400 px-5 py-3 italic">No answers yet — be the first!</p>
                        ) : (
                          <div className="divide-y divide-gray-100">
                            {(commentsMap[q.id] ?? []).map(c => (
                              <div key={c.id} className="px-5 py-3 flex gap-3">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 text-xs font-bold text-indigo-600">
                                  {c.author.username[0].toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-gray-700 mb-1">
                                    {c.author.username}
                                    <span className="font-normal text-gray-400 ml-2">
                                      {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                                    </span>
                                  </p>
                                  <p className="text-sm text-gray-700 leading-relaxed">{c.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Answer input */}
                        {user ? (
                          <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
                            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 text-xs font-bold text-white">
                              {user.username[0].toUpperCase()}
                            </div>
                            <input
                              type="text"
                              placeholder="Write an answer..."
                              value={answerMap[q.id] ?? ''}
                              onChange={e => setAnswerMap(m => ({ ...m, [q.id]: e.target.value }))}
                              onKeyDown={e => { if (e.key === 'Enter') submitAnswer(q.id) }}
                              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-400 bg-white"
                            />
                            <button
                              onClick={() => submitAnswer(q.id)}
                              disabled={!answerMap[q.id]?.trim()}
                              className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 text-white rounded-lg transition-colors"
                            >
                              <Send size={14} />
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 px-5 py-3">
                            <Link to="/login" className="text-indigo-600 hover:underline font-medium">Sign in</Link> to post an answer
                          </p>
                        )}
                      </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
