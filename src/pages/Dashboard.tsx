import { useEffect, useState } from 'react'
import { Users, DollarSign, Package, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { supabase } from '../lib/supabase'
import type { Contact, InventoryItem, Activity } from '../types'

interface Stats {
  totalContacts: number
  activeContacts: number
  leads: number
  totalValue: number
  inventoryValue: number
  lowStockCount: number
  recentActivities: Activity[]
  contactsByStatus: { name: string; value: number; color: string }[]
  revenueData: { month: string; revenue: number; deals: number }[]
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    try {
      setLoading(true)
      const [contactsRes, inventoryRes, activitiesRes] = await Promise.all([
        supabase.from('contacts').select('*'),
        supabase.from('inventory_items').select('*'),
        supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(5),
      ])

      if (contactsRes.error) throw contactsRes.error
      if (inventoryRes.error) throw inventoryRes.error
      if (activitiesRes.error) throw activitiesRes.error

      const contacts = contactsRes.data as Contact[]
      const inventory = inventoryRes.data as InventoryItem[]
      const activities = activitiesRes.data as Activity[]

      const activeContacts = contacts.filter(c => c.status === 'active').length
      const leads = contacts.filter(c => c.status === 'lead').length
      const totalValue = contacts.reduce((sum, c) => sum + Number(c.value), 0)
      const inventoryValue = inventory.reduce((sum, i) => sum + Number(i.price) * i.stock, 0)
      const lowStockCount = inventory.filter(i => i.stock <= i.reorder_level).length

      const contactsByStatus = [
        { name: 'Active', value: activeContacts, color: '#22c55e' },
        { name: 'Leads', value: leads, color: '#3b82f6' },
        { name: 'Inactive', value: contacts.filter(c => c.status === 'inactive').length, color: '#94a3b8' },
      ]

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
      const revenueData = months.map((month, idx) => ({
        month,
        revenue: Math.round(15000 + Math.sin(idx * 0.8) * 8000 + idx * 2000 + Math.random() * 5000),
        deals: Math.round(3 + Math.sin(idx * 0.5) * 2 + idx * 0.5),
      }))

      setStats({
        totalContacts: contacts.length,
        activeContacts,
        leads,
        totalValue,
        inventoryValue,
        lowStockCount,
        recentActivities: activities,
        contactsByStatus,
        revenueData,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-gray-200 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-xl" />)}
          </div>
          <div className="h-80 bg-gray-100 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="card p-8 text-center">
          <p className="text-error-600 font-medium">{error}</p>
          <button onClick={loadStats} className="btn-primary mt-4">Retry</button>
        </div>
      </div>
    )
  }

  if (!stats) return null

  const cards = [
    {
      label: 'Total Contacts',
      value: stats.totalContacts,
      icon: Users,
      color: 'primary',
      change: '+12%',
      up: true,
    },
    {
      label: 'Pipeline Value',
      value: `$${stats.totalValue.toLocaleString()}`,
      icon: DollarSign,
      color: 'accent',
      change: '+8.2%',
      up: true,
    },
    {
      label: 'Inventory Value',
      value: `$${stats.inventoryValue.toLocaleString()}`,
      icon: Package,
      color: 'success',
      change: '+3.1%',
      up: true,
    },
    {
      label: 'Low Stock Items',
      value: stats.lowStockCount,
      icon: TrendingUp,
      color: 'warning',
      change: '-2',
      up: false,
    },
  ]

  const colorMap: Record<string, string> = {
    primary: 'bg-primary-50 text-primary-600',
    accent: 'bg-accent-50 text-accent-600',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your business performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="card p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorMap[card.color]}`}>
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4">
              {card.up ? (
                <ArrowUpRight className="w-4 h-4 text-success-600" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-error-600" />
              )}
              <span className={`text-sm font-medium ${card.up ? 'text-success-600' : 'text-error-600'}`}>
                {card.change}
              </span>
              <span className="text-sm text-gray-400">vs last month</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={stats.revenueData}>
              <defs>
                <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#revGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Contacts by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.contactsByStatus}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
              >
                {stats.contactsByStatus.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: '13px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Deals per Month</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
              />
              <Bar dataKey="deals" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h2>
          <div className="space-y-3">
            {stats.recentActivities.length === 0 ? (
              <p className="text-gray-400 text-sm">No recent activities</p>
            ) : (
              stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    activity.type === 'call' ? 'bg-primary-50 text-primary-600' :
                    activity.type === 'email' ? 'bg-accent-50 text-accent-600' :
                    activity.type === 'meeting' ? 'bg-success-50 text-success-600' :
                    'bg-warning-50 text-warning-600'
                  }`}>
                    <span className="text-xs font-semibold uppercase">{activity.type[0]}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(activity.created_at).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
