/*
# Create initial CRM schema

1. New Tables
- `contacts` — Stores customer/lead information with name, email, phone, company, status, and deal value.
- `inventory_items` — Stores product inventory with name, SKU, category, stock level, price, and reorder threshold.
- `activities` — Stores activity logs (calls, emails, meetings, notes) linked to contacts.

2. Security
- This is a single-tenant app with no sign-in screen.
- RLS enabled on all tables.
- All policies use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)` because the data is intentionally shared/public.

3. Seed Data
- Inserts sample contacts, inventory items, and activities so the dashboard is populated on first load.
*/

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'lead' CHECK (status IN ('lead', 'active', 'inactive')),
  value numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_contacts" ON contacts;
CREATE POLICY "anon_select_contacts" ON contacts FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_contacts" ON contacts;
CREATE POLICY "anon_insert_contacts" ON contacts FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_contacts" ON contacts;
CREATE POLICY "anon_update_contacts" ON contacts FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_contacts" ON contacts;
CREATE POLICY "anon_delete_contacts" ON contacts FOR DELETE
  TO anon, authenticated USING (true);

-- Inventory items table
CREATE TABLE IF NOT EXISTS inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text NOT NULL,
  category text NOT NULL DEFAULT '',
  stock integer NOT NULL DEFAULT 0,
  price numeric NOT NULL DEFAULT 0,
  reorder_level integer NOT NULL DEFAULT 10,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_inventory" ON inventory_items;
CREATE POLICY "anon_select_inventory" ON inventory_items FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_inventory" ON inventory_items;
CREATE POLICY "anon_insert_inventory" ON inventory_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_inventory" ON inventory_items;
CREATE POLICY "anon_update_inventory" ON inventory_items FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_inventory" ON inventory_items;
CREATE POLICY "anon_delete_inventory" ON inventory_items FOR DELETE
  TO anon, authenticated USING (true);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'note' CHECK (type IN ('call', 'email', 'meeting', 'note')),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_activities" ON activities;
CREATE POLICY "anon_select_activities" ON activities FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_activities" ON activities;
CREATE POLICY "anon_insert_activities" ON activities FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_activities" ON activities;
CREATE POLICY "anon_update_activities" ON activities FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_activities" ON activities;
CREATE POLICY "anon_delete_activities" ON activities FOR DELETE
  TO anon, authenticated USING (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);
CREATE INDEX IF NOT EXISTS idx_inventory_items_category ON inventory_items(category);
CREATE INDEX IF NOT EXISTS idx_activities_contact_id ON activities(contact_id);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);

-- Seed data: contacts
INSERT INTO contacts (name, email, phone, company, status, value) VALUES
  ('Sarah Chen', 'sarah.chen@techflow.io', '+1-555-0142', 'TechFlow Inc', 'active', 45000),
  ('Marcus Johnson', 'm.johnson@apexcorp.com', '+1-555-0188', 'Apex Corp', 'active', 78000),
  ('Elena Rodriguez', 'elena.r@brightlabs.co', '+1-555-0231', 'Bright Labs', 'lead', 12000),
  ('David Kim', 'dkim@quantumtech.io', '+1-555-0317', 'Quantum Tech', 'active', 95000),
  ('Priya Patel', 'priya@innovatehub.com', '+1-555-0420', 'InnovateHub', 'lead', 8500),
  ('James Wilson', 'jwilson@globalmfg.com', '+1-555-0567', 'Global Manufacturing', 'inactive', 32000),
  ('Aisha Okonkwo', 'aisha@datalink.ai', '+1-555-0644', 'DataLink AI', 'active', 56000),
  ('Tom Anderson', 'tom@cloudpeak.com', '+1-555-0712', 'CloudPeak', 'lead', 18000),
  ('Lisa Zhang', 'lisa.z@vertexdigital.com', '+1-555-0899', 'Vertex Digital', 'active', 67000),
  ('Roberto Silva', 'rsilva@meridianfin.com', '+1-555-0933', 'Meridian Financial', 'inactive', 24000)
ON CONFLICT DO NOTHING;

-- Seed data: inventory items
INSERT INTO inventory_items (name, sku, category, stock, price, reorder_level) VALUES
  ('MacBook Pro 16"', 'MBP-16-2024', 'Electronics', 24, 2499.00, 5),
  ('Dell UltraSharp 32" Monitor', 'DELL-U32', 'Electronics', 8, 899.00, 10),
  ('Logitech MX Master 3S', 'LOG-MX3S', 'Accessories', 156, 99.99, 20),
  ('Mechanical Keyboard K8', 'KEY-K8-BT', 'Accessories', 42, 149.00, 15),
  ('USB-C Hub 7-in-1', 'USB-C-7IN1', 'Accessories', 89, 39.99, 25),
  ('Standing Desk Converter', 'DESK-STD-01', 'Furniture', 3, 349.00, 5),
  ('Ergonomic Office Chair', 'CHAIR-ERG-02', 'Furniture', 12, 599.00, 5),
  ('Wireless Headphones Pro', 'AUD-WH-PRO', 'Audio', 67, 299.00, 15),
  ('Webcam 4K Studio', 'CAM-4K-STD', 'Electronics', 5, 199.00, 10),
  ('Thunderbolt 4 Dock', 'TB4-DOCK-01', 'Electronics', 18, 399.00, 8)
ON CONFLICT DO NOTHING;

-- Seed data: activities
INSERT INTO activities (type, title, description, contact_id) VALUES
  ('call', 'Discovery call with Sarah Chen', 'Discussed Q4 infrastructure upgrade plans. Strong interest in enterprise tier.', (SELECT id FROM contacts WHERE email = 'sarah.chen@techflow.io')),
  ('email', 'Proposal sent to Marcus Johnson', 'Sent detailed pricing proposal for 50-seat license package.', (SELECT id FROM contacts WHERE email = 'm.johnson@apexcorp.com')),
  ('meeting', 'Demo with Elena Rodriguez', 'Scheduled product demo for next Tuesday. She wants to see analytics features.', (SELECT id FROM contacts WHERE email = 'elena.r@brightlabs.co')),
  ('call', 'Follow-up with David Kim', 'Closed deal for annual contract. $95k ARR. Onboarding starts Monday.', (SELECT id FROM contacts WHERE email = 'dkim@quantumtech.io')),
  ('note', 'Priya Patel interested in API tier', 'Wants custom pricing for high-volume API usage. Send tiered pricing sheet.', (SELECT id FROM contacts WHERE email = 'priya@innovatehub.com')),
  ('email', 'Check-in with Aisha Okonkwo', 'Sent onboarding resources and documentation links.', (SELECT id FROM contacts WHERE email = 'aisha@datalink.ai')),
  ('meeting', 'Quarterly review with Lisa Zhang', 'Q3 review went well. Renewing for another year with 20% expansion.', (SELECT id FROM contacts WHERE email = 'lisa.z@vertexdigital.com')),
  ('note', 'Tom Anderson pricing inquiry', 'Asked about startup pricing. Qualifying budget - seems early stage.', (SELECT id FROM contacts WHERE email = 'tom@cloudpeak.com'))
ON CONFLICT DO NOTHING;
