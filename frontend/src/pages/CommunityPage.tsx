import { useEffect, useState } from 'react'
import api from '../hooks/useApi'
import type { Post } from '../types'
import { useAuthStore } from '../store/authStore'
import { MessageSquare, ThumbsUp, Plus, X } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const POST_TYPES = ['discussion', 'question', 'update', 'showcase']

const TYPE_STYLE: Record<string, string> = {
  discussion: 'bg-blue-50 text-blue-600',
  question: 'bg-yellow-50 text-yellow-600',
  update: 'bg-green-50 text-green-600',
  showcase: 'bg-purple-50 text-purple-600',
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', post_type: 'discussion' })
  const { user } = useAuthStore()

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const params = filter ? { post_type: filter } : {}
      const { data } = await api.get('/posts', { params })
      setPosts(data)
    } catch {
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPosts() }, [filter])

  const upvote = async (id: number) => {
    try {
      await api.post(`/posts/${id}/upvote`)
      setPosts(ps => ps.map(p => p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p))
    } catch {
      toast.error('Failed to upvote')
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/posts', form)
      setPosts(ps => [data, ...ps])
      setShowForm(false)
      setForm({ title: '', content: '', post_type: 'discussion' })
      toast.success('Post created!')
    } catch {
      toast.error('Failed to create post')
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Community</h1>
          <p className="text-gray-500 text-sm mt-0.5">Discussions, questions, and project updates</p>
        </div>
        {user && (
          <button
            onClick={() => setShowForm(s => !s)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            {showForm ? <X size={15} /> : <Plus size={15} />}
            {showForm ? 'Cancel' : 'New Post'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-white border border-gray-200 rounded-xl p-5 mb-5 space-y-3">
          <input
            placeholder="Post title"
            required
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full border border-gray-200 text-gray-900 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-400 bg-gray-50"
          />
          <textarea
            placeholder="Write your post..."
            required
            value={form.content}
            rows={4}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            className="w-full border border-gray-200 text-gray-900 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-400 bg-gray-50 resize-none"
          />
          <div className="flex gap-2">
            {POST_TYPES.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setForm(f => ({ ...f, post_type: t }))}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  form.post_type === t
                    ? 'border-blue-500 bg-blue-50 text-blue-600'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
          >
            Publish
          </button>
        </form>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        <button
          onClick={() => setFilter('')}
          className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
            !filter ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-500 hover:border-gray-300'
          }`}
        >
          All
        </button>
        {POST_TYPES.map(t => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
              filter === t ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Loading posts...</div>
      ) : (
        <div className="space-y-3">
          {posts.map(post => (
            <div key={post.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {post.author.username[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-gray-800 text-sm font-medium">{post.author.username}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${TYPE_STYLE[post.post_type] ?? 'bg-gray-100 text-gray-500'}`}>
                      {post.post_type}
                    </span>
                    <span className="text-gray-400 text-xs">
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <h2 className="text-gray-900 font-semibold text-sm mb-1">{post.title}</h2>
                  <p className="text-gray-500 text-xs line-clamp-2">{post.content}</p>
                  <div className="flex items-center gap-4 mt-3">
                    {user && (
                      <button
                        onClick={() => upvote(post.id)}
                        className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        <ThumbsUp size={12} /> {post.upvotes}
                      </button>
                    )}
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <MessageSquare size={12} /> Comments
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {posts.length === 0 && (
            <div className="text-center py-16 text-gray-400 text-sm">
              No posts yet. Be the first to post!
            </div>
          )}
        </div>
      )}
    </div>
  )
}
