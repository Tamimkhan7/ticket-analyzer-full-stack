import { useState, useEffect } from 'react'
import { submitTicket, getTickets, logout } from '../api'

const CATEGORIES = ['general', 'lab', 'billing', 'technical', 'other']

const CATEGORY_ICONS = {
  general: '◎',
  lab: '⬡',
  billing: '◈',
  technical: '◉',
  other: '◇',
}

const SENTIMENT_CONFIG = {
  POSITIVE: { label: 'Positive', bg: '#064e3b', text: '#34d399', dot: '#34d399' },
  NEGATIVE: { label: 'Negative', bg: '#7f1d1d', text: '#f87171', dot: '#f87171' },
  NEUTRAL:  { label: 'Neutral',  bg: '#1e293b', text: '#94a3b8', dot: '#94a3b8' },
}

export default function TicketsPage({ user, setUser }) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('')
  const [tickets, setTickets] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [loadingList, setLoadingList] = useState(true)
  const [formError, setFormError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const fetchTickets = async () => {
    try {
      const res = await getTickets()
      setTickets(res.data)
    } catch {
      setTickets([])
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => { fetchTickets() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSuccessMsg('')
    setSubmitting(true)
    try {
      await submitTicket(title, message, category || null)
      setTitle('')
      setMessage('')
      setCategory('')
      setSuccessMsg('Ticket submitted and analyzed!')
      await fetchTickets()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit ticket.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = async () => {
    try { await logout() } finally { setUser(null) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      {/* Top nav */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/10 px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            T
          </div>
          <span className="text-white font-semibold text-sm tracking-tight">Ticket Analyzer</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-white/80 text-sm font-medium">{user.name}</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-white/60 hover:text-white/90 border border-white/10 hover:border-white/20 rounded-lg px-3 py-1.5 text-sm transition-all"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Submit card */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/10 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white tracking-tight">Submit a ticket</h2>
            <p className="text-blue-300 text-sm">Describe your issue — we'll analyze the sentiment automatically.</p>
          </div>

          {formError && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-sm mb-5 flex items-center gap-2">
              <span>⚠</span> {formError}
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl text-sm mb-5 flex items-center gap-2">
              <span>✓</span> {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                Title
              </label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Short summary of the issue"
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-blue-300/60 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                Message
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Describe the issue in detail..."
                rows={4}
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-blue-300/60 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-y font-inherit"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                Category <span className="font-normal text-blue-300/60 uppercase tracking-normal">(optional)</span>
              </label>
              <div className="relative">
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition appearance-none cursor-pointer"
                >
                  <option value="" className="bg-slate-800">Select category</option>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c} className="bg-slate-800">
                      {CATEGORY_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none">▾</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all ${
                  submitting
                    ? 'bg-blue-500/50 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 active:scale-[0.98]'
                }`}
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <SpinnerIcon /> Analyzing…
                  </span>
                ) : (
                  'Submit ticket →'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Ticket history */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/10 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-white tracking-tight">Ticket history</h2>
              <p className="text-blue-300 text-sm">All your submitted tickets</p>
            </div>
            {tickets.length > 0 && (
              <div className="bg-blue-500/20 border border-blue-500/30 rounded-full px-3 py-1 text-xs font-bold text-blue-400">
                {tickets.length}
              </div>
            )}
          </div>

          {loadingList ? (
            <div className="text-center py-12 text-white/40">
              <SpinnerIcon size={20} /> Loading…
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3 opacity-30">◎</div>
              <p className="text-white/40 text-sm">No tickets yet. Submit one above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map(t => <TicketCard key={t.id} ticket={t} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TicketCard({ ticket }) {
  const sentiment = SENTIMENT_CONFIG[ticket.sentiment] || SENTIMENT_CONFIG.NEUTRAL

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 hover:border-white/20 transition-all">
      <div className="flex justify-between items-start gap-3 mb-2.5">
        <span className="text-white font-medium text-sm leading-relaxed">
          {ticket.title}
        </span>
        <span
          className="flex-shrink-0 text-xs font-bold tracking-wider px-3 py-1 rounded-full flex items-center gap-1.5"
          style={{ background: sentiment.bg, color: sentiment.text }}
        >
          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: sentiment.dot }} />
          {sentiment.label.toUpperCase()}
        </span>
      </div>

      <div className="flex items-center gap-3 flex-wrap text-xs">
        {ticket.category && (
          <span className="text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
            {CATEGORY_ICONS[ticket.category]} {ticket.category}
          </span>
        )}
        <span className="text-white/40">
          {(ticket.confidence * 100).toFixed(1)}% confidence
        </span>
        <span className="text-white/30 ml-auto">
          {new Date(ticket.createdAt).toLocaleString()}
        </span>
      </div>
    </div>
  )
}

function SpinnerIcon({ size = 14 }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round"
      className="animate-spin inline-block"
    >
      <path d="M12 2a10 10 0 0 1 10 10" opacity="0.3" />
      <path d="M12 2a10 10 0 0 1 10 10" strokeDasharray="20 40" />
    </svg>
  )
}