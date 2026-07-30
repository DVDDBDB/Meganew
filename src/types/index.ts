export interface Contact {
  id: string
  name: string
  email: string
  phone: string
  company: string
  status: 'lead' | 'active' | 'inactive'
  value: number
  created_at: string
}

export interface InventoryItem {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  price: number
  reorder_level: number
  created_at: string
}

export interface Activity {
  id: string
  type: 'call' | 'email' | 'meeting' | 'note'
  title: string
  description: string
  contact_id: string | null
  created_at: string
}

export type ContactStatus = 'lead' | 'active' | 'inactive'
export type ActivityType = 'call' | 'email' | 'meeting' | 'note'
