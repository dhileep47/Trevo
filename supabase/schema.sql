-- Enable UUID extension for table-generated IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Function to check if current user is admin (using JWT claims)
CREATE OR REPLACE FUNCTION public.is_admin_current_user() RETURNS boolean AS $$
  SELECT current_setting('request.jwt.claim.role', true) = 'ADMIN';
$$ LANGUAGE sql IMMUTABLE SET search_path = public;

-- Drop tables if they exist
DROP TABLE IF EXISTS suggestions CASCADE;
DROP TABLE IF EXISTS portfolio_items CASCADE;
DROP TABLE IF EXISTS recommendations CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =====================
-- Users table
-- =====================
CREATE TABLE users (
  id TEXT PRIMARY KEY, -- Clerk user_id (e.g. "user_2XHzMJvwE90...")
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================
-- Recommendations table
-- =====================
CREATE TABLE recommendations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  ticker TEXT NOT NULL,
  name TEXT NOT NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('STOCK', 'MUTUAL_FUND')),
  recommended_price DECIMAL NOT NULL,
  recommended_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_by TEXT, -- Clerk user_id
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================
-- Portfolio items table
-- =====================
CREATE TABLE portfolio_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT NOT NULL, -- Clerk user_id
  ticker TEXT NOT NULL,
  name TEXT, -- Stock company name for display (newly added)
  asset_type TEXT NOT NULL DEFAULT 'STOCK' CHECK (asset_type IN ('STOCK', 'MUTUAL_FUND')),
  buy_date DATE NOT NULL,
  buy_price DECIMAL NOT NULL,
  quantity INTEGER NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================
-- Suggestions table
-- =====================
CREATE TABLE suggestions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_item_id UUID NOT NULL REFERENCES portfolio_items(id) ON DELETE CASCADE,
  admin_id TEXT, -- Clerk user_id
  suggestion TEXT NOT NULL CHECK (suggestion IN ('BUY', 'SELL', 'HOLD')),
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================
-- Enable Row Level Security
-- =====================
ALTER TABLE users DISABLE ROW LEVEL SECURITY; -- Disabled for simplicity
ALTER TABLE recommendations DISABLE ROW LEVEL SECURITY; -- Disabled for simplicity
ALTER TABLE portfolio_items DISABLE ROW LEVEL SECURITY; -- Disabled for simplicity
ALTER TABLE suggestions DISABLE ROW LEVEL SECURITY; -- Disabled for simplicity

-- =====================
-- RLS Policies (Clerk)
-- =====================

-- Users policies
CREATE POLICY "Users can view their own data"
  ON users
  FOR SELECT
  USING (
    current_setting('request.jwt.claim.sub', true) = id
    OR public.is_admin_current_user()
  );

CREATE POLICY "Users can update their own data"
  ON users
  FOR UPDATE
  USING (current_setting('request.jwt.claim.sub', true) = id);

-- Recommendations policies
CREATE POLICY "Everyone can read recommendations"
  ON recommendations
  FOR SELECT
  USING (true);

CREATE POLICY "Only admins can create recommendations"
  ON recommendations
  FOR INSERT
  WITH CHECK (public.is_admin_current_user());

CREATE POLICY "Only admins can update recommendations"
  ON recommendations
  FOR UPDATE
  USING (public.is_admin_current_user());

CREATE POLICY "Only admins can delete recommendations"
  ON recommendations
  FOR DELETE
  USING (public.is_admin_current_user());

-- Portfolio items policies
CREATE POLICY "Users can view their own portfolio items"
  ON portfolio_items
  FOR SELECT
  USING (
    current_setting('request.jwt.claim.sub', true) = user_id
    OR public.is_admin_current_user()
  );

CREATE POLICY "Users can create their own portfolio items"
  ON portfolio_items
  FOR INSERT
  WITH CHECK (current_setting('request.jwt.claim.sub', true) = user_id);

CREATE POLICY "Users can update their own portfolio items"
  ON portfolio_items
  FOR UPDATE
  USING (current_setting('request.jwt.claim.sub', true) = user_id);

CREATE POLICY "Users can delete their own portfolio items"
  ON portfolio_items
  FOR DELETE
  USING (current_setting('request.jwt.claim.sub', true) = user_id);

-- Suggestions policies
CREATE POLICY "Only admins can create suggestions"
  ON suggestions
  FOR INSERT
  WITH CHECK (public.is_admin_current_user());

CREATE POLICY "Users can view suggestions on their portfolio items"
  ON suggestions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM portfolio_items
      WHERE portfolio_items.id = portfolio_item_id
      AND (
        portfolio_items.user_id = current_setting('request.jwt.claim.sub', true)
        OR public.is_admin_current_user()
      )
    )
  );

CREATE POLICY "Only admins can update suggestions"
  ON suggestions
  FOR UPDATE
  USING (public.is_admin_current_user());

CREATE POLICY "Only admins can delete suggestions"
  ON suggestions
  FOR DELETE
  USING (public.is_admin_current_user());

-- =====================
-- Indexes
-- =====================
CREATE INDEX idx_recommendations_created_at ON recommendations(created_at DESC);
CREATE INDEX idx_portfolio_items_user_id ON portfolio_items(user_id);
CREATE INDEX idx_suggestions_portfolio_item_id ON suggestions(portfolio_item_id);
CREATE INDEX idx_users_role ON users(role);

-- =====================
-- Example admin user (replace with actual Clerk user_id + email)
-- =====================
INSERT INTO users (id, email, role)
VALUES ('user_admin_0001', 'admin@example.com', 'ADMIN');

-- =====================
-- Migration: Add name column to portfolio_items (if upgrading existing database)
-- Run this separately if you have existing data:
-- ALTER TABLE portfolio_items ADD COLUMN IF NOT EXISTS name TEXT;
-- UPDATE portfolio_items SET name = ticker WHERE name IS NULL;
-- =====================
