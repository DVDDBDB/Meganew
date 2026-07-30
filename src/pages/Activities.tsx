import { useEffect, useState } from 'react'
import { Plus, X, Phone, Mail, Calendar, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Activity, ActivityType, Contact } from '../types'

const typeConfig: Record<ActivityType, { icon: typeof Phone; color: string; bg: string; label: string }> = {
  call: { icon: Phone, color: 'text-primary-600', bg: 'bg-primary-50', label: 'Call' },
  email: { icon: Mail, color: 'text-accent-600', bg: 'bg-accent-50', label: 'Email' },
  meeting: { icon: Calendar, color: 'text-success-600', bg: 'bg-success-50', label: 'Meeting' },
  note: { icon: FileText, color: 'text-warning-600', bg: 'bg-warning-50', label: 'Note' },
}

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ type: 'note' as ActivityType, title: '', description: '', contact_id: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      const [actRes, conRes] = await Promise.all([
        supabase.from('activities').select('*').order('created_at', { ascending: false }),
        supabase.from('contacts').select('id, name').order('name'),
      ])
      if (actRes.error) throw actRes.error
      if (conRes.error) throw conRes.error
      setActivities(actRes.data as Activity[])
      setContacts(conRes.data as Contact[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load activities')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title) return
    try {
      setSaving(true)
      const payload = {
        type: form.type,
        title: form.title,
        description: form.description,
        contact_id: form.contact_id || null,
      }
      const { error } = await supabase.from('activities').insert(payload)
      if (error) throw error
      setShowModal(false)
      setForm({ type: 'note', title: '', description: '', contact_id: '' })
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save activity')
    } finally {
      setSaving(false)
    }
  }

  const contactName = (id: string | null) => {
    if (!id) return null
    const c = contacts.find(c => c.id === id)
    return c?.name ?? null
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-200 rounded" />
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl" />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activities</h1>
          <p className="text-gray-500 mt-1">Timeline of calls, emails, meetings, and notes</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Log Activity
        </button>
      </div>

      {error && (
        <div className="card p-4 border-error-200 bg-error-50">
          <p className="text-error-600 text-sm">{error}</p>
          <button onClick={() => setError(null)} className="text-error-600 text-xs underline mt-1">Dismiss</button>
        </div>
      )}

      {activities.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No activities logged yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map(activity => {
            const config = typeConfig[activity.type]
            const Icon = config.icon
            return (
              <div key={activity.id} className="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${config.bg}`}>
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`badge ${config.bg} ${config.color}`}>{config.label}</span>
                    <h3 className="text-sm font-semibold text-gray-900">{activity.title}</h3>
                  </div>
                  {activity.description && (
                    <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <p className="text-xs text-gray-400">
                      {new Date(activity.created_at).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })} at {' '}
                      {new Date(activity.created_at).toLocaleTimeString('en-US', {
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                    {contactName(activity.contact_id) && (
                      <p className="text-xs text-primary-600 font-medium">
                        {contactName(activity.contact_id)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Log Activity</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(typeConfig) as ActivityType[]).map(t => {
                    const config = typeConfig[t]
                    const Icon = config.icon
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm({ ...form, type: t })}
                        className={`flex flex-col items-center gap-1 py-3 rounded-lg border transition-colors ${
                          form.type === t
                            ? `${config.bg} border-transparent`
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${form.type === t ? config.color : 'text-gray-400'}`} />
                        <span className={`text-xs font-medium ${form.type === t ? config.color : 'text-gray-500'}`}>
                          {config.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="input"
                  placeholder="What happened?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="input min-h-[80px] resize-y"
                  placeholder="Add details..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Linked Contact</label>
                <select
                  value={form.contact_id}
                  onChange={e => setForm({ ...form, contact_id: e.target.value })}
                  className="input"
                >
                  <option value="">None</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Log Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
