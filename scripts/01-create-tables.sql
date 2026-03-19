-- ============================================================================
-- Building Management System - Database Creation Script
-- Course: 21CSC205P Database Management Systems
-- ============================================================================

-- DROP existing tables if they exist (for clean migration)
DROP TABLE IF EXISTS assessment_details CASCADE;
DROP TABLE IF EXISTS room_assessments CASCADE;
DROP TABLE IF EXISTS assessment_timeline CASCADE;
DROP TABLE IF EXISTS maintenance_orders CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS floors CASCADE;
DROP TABLE IF EXISTS buildings CASCADE;

-- ============================================================================
-- 1. BUILDINGS TABLE
-- ============================================================================
CREATE TABLE buildings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(100) NOT NULL,
  total_floors INTEGER NOT NULL CHECK (total_floors > 0),
  construction_date DATE,
  last_inspection DATE,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'under_construction', 'inactive')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 2. FLOORS TABLE
-- ============================================================================
CREATE TABLE floors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  floor_number INTEGER NOT NULL CHECK (floor_number >= 0),
  total_rooms INTEGER NOT NULL CHECK (total_rooms > 0),
  area_sqft DECIMAL(10, 2) NOT NULL CHECK (area_sqft > 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(building_id, floor_number)
);

-- ============================================================================
-- 3. ROOMS TABLE
-- ============================================================================
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  room_number VARCHAR(50) NOT NULL,
  room_type VARCHAR(50) NOT NULL CHECK (room_type IN ('office', 'corridor', 'bathroom', 'storage', 'common_area', 'other')),
  area_sqft DECIMAL(10, 2) NOT NULL CHECK (area_sqft > 0),
  condition_status VARCHAR(50) DEFAULT 'good' CHECK (condition_status IN ('excellent', 'good', 'fair', 'poor', 'critical')),
  last_assessment_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(floor_id, room_number)
);

-- ============================================================================
-- 4. ROOM_ASSESSMENTS TABLE - Main assessment records
-- ============================================================================
CREATE TABLE room_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  video_url TEXT,
  overall_condition VARCHAR(50) NOT NULL CHECK (overall_condition IN ('excellent', 'good', 'fair', 'poor', 'critical')),
  overall_score DECIMAL(3, 1) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 10),
  inspector_notes TEXT,
  ai_analysis_complete BOOLEAN DEFAULT FALSE,
  api_response JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 5. ASSESSMENT_DETAILS TABLE - Detailed findings from AI analysis
-- ============================================================================
CREATE TABLE assessment_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES room_assessments(id) ON DELETE CASCADE,
  detail_type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  severity VARCHAR(50) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  location_in_room VARCHAR(200),
  recommended_action TEXT,
  estimated_cost DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 6. ASSESSMENT_TIMELINE TABLE - Historical tracking
-- ============================================================================
CREATE TABLE assessment_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES room_assessments(id) ON DELETE SET NULL,
  assessment_date DATE NOT NULL,
  condition_score DECIMAL(3, 1) NOT NULL,
  condition_status VARCHAR(50) NOT NULL,
  changes_noted TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 7. MAINTENANCE_ORDERS TABLE
-- ============================================================================
CREATE TABLE maintenance_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_detail_id UUID REFERENCES assessment_details(id) ON DELETE SET NULL,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  priority VARCHAR(50) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  work_description TEXT NOT NULL,
  estimated_cost DECIMAL(10, 2),
  actual_cost DECIMAL(10, 2),
  completion_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================
CREATE INDEX idx_rooms_building_id ON rooms(building_id);
CREATE INDEX idx_rooms_floor_id ON rooms(floor_id);
CREATE INDEX idx_rooms_condition_status ON rooms(condition_status);
CREATE INDEX idx_assessments_room_id ON room_assessments(room_id);
CREATE INDEX idx_assessments_date ON room_assessments(assessment_date);
CREATE INDEX idx_assessments_building_id ON room_assessments(building_id);
CREATE INDEX idx_assessment_details_assessment_id ON assessment_details(assessment_id);
CREATE INDEX idx_assessment_timeline_room_id ON assessment_timeline(room_id);
CREATE INDEX idx_maintenance_room_id ON maintenance_orders(room_id);
CREATE INDEX idx_maintenance_status ON maintenance_orders(status);
CREATE INDEX idx_floors_building_id ON floors(building_id);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY (RLS) for Supabase
-- ============================================================================
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE floors ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_orders ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies (allowing all authenticated users for now)
CREATE POLICY "Enable read access for all authenticated users" ON buildings FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON buildings FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON buildings FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all authenticated users" ON floors FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON floors FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON floors FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all authenticated users" ON rooms FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON rooms FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all authenticated users" ON room_assessments FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON room_assessments FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON room_assessments FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all authenticated users" ON assessment_details FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON assessment_details FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable read access for all authenticated users" ON assessment_timeline FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON assessment_timeline FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable read access for all authenticated users" ON maintenance_orders FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users" ON maintenance_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON maintenance_orders FOR UPDATE USING (true);
