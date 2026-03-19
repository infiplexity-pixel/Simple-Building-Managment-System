-- ============================================================================
-- Building Management System - Sample Data Insertion (DML)
-- ============================================================================

-- ============================================================================
-- INSERT SAMPLE BUILDINGS
-- ============================================================================
INSERT INTO buildings (name, address, city, postal_code, country, total_floors, construction_date, status)
VALUES 
  ('Tech Tower A', '123 Innovation Drive', 'San Francisco', '94105', 'USA', 5, '2015-03-15', 'active'),
  ('Business Plaza', '456 Commerce Street', 'New York', '10001', 'USA', 8, '2010-06-20', 'active'),
  ('Innovation Hub', '789 Future Lane', 'Austin', '78701', 'USA', 6, '2018-01-10', 'active');

-- ============================================================================
-- INSERT SAMPLE FLOORS
-- ============================================================================
INSERT INTO floors (building_id, floor_number, total_rooms, area_sqft)
SELECT id, floor_num, room_count, area FROM (
  VALUES 
    ((SELECT id FROM buildings WHERE name = 'Tech Tower A'), 1, 12, 5000.00),
    ((SELECT id FROM buildings WHERE name = 'Tech Tower A'), 2, 15, 6500.00),
    ((SELECT id FROM buildings WHERE name = 'Tech Tower A'), 3, 14, 6000.00),
    ((SELECT id FROM buildings WHERE name = 'Business Plaza'), 1, 20, 8000.00),
    ((SELECT id FROM buildings WHERE name = 'Business Plaza'), 2, 18, 7500.00),
    ((SELECT id FROM buildings WHERE name = 'Innovation Hub'), 1, 16, 7000.00),
    ((SELECT id FROM buildings WHERE name = 'Innovation Hub'), 2, 16, 7000.00)
) AS t(building_id, floor_num, room_count, area);

-- ============================================================================
-- INSERT SAMPLE ROOMS
-- ============================================================================
INSERT INTO rooms (floor_id, building_id, room_number, room_type, area_sqft, condition_status)
SELECT f.id, f.building_id, room_num, rtype, area, status FROM floors f
CROSS JOIN LATERAL (
  VALUES 
    ('101', 'office', 250.00, 'good'),
    ('102', 'office', 280.00, 'excellent'),
    ('103', 'corridor', 400.00, 'good'),
    ('104', 'bathroom', 150.00, 'fair'),
    ('105', 'storage', 200.00, 'good'),
    ('106', 'common_area', 500.00, 'good')
) AS rooms_data(room_num, rtype, area, status)
LIMIT 12;

-- ============================================================================
-- INSERT SAMPLE ROOM ASSESSMENTS
-- ============================================================================
INSERT INTO room_assessments (room_id, building_id, assessment_date, overall_condition, overall_score)
SELECT r.id, r.building_id, CURRENT_DATE - (INTERVAL '1 day' * random() * 30)::int, 
       CASE WHEN random() > 0.5 THEN 'good' ELSE 'excellent' END,
       ROUND((CAST(RANDOM() * 2 + 8 AS NUMERIC)), 1)
FROM rooms r LIMIT 20;

-- ============================================================================
-- INSERT SAMPLE ASSESSMENT DETAILS
-- ============================================================================
INSERT INTO assessment_details (assessment_id, detail_type, description, severity, location_in_room, recommended_action, estimated_cost)
SELECT 
  id,
  CASE WHEN random() > 0.7 THEN 'crack' WHEN random() > 0.4 THEN 'stain' ELSE 'wear' END,
  'Sample assessment detail from video analysis',
  CASE WHEN random() > 0.6 THEN 'critical' WHEN random() > 0.4 THEN 'high' ELSE 'medium' END,
  CASE WHEN random() > 0.7 THEN 'ceiling' WHEN random() > 0.4 THEN 'wall' ELSE 'floor' END,
  'Professional repair recommended',
  ROUND((RANDOM() * 5000 + 500)::NUMERIC, 2)
FROM room_assessments
LIMIT 15;

-- ============================================================================
-- INSERT ASSESSMENT TIMELINE DATA
-- ============================================================================
INSERT INTO assessment_timeline (room_id, assessment_id, assessment_date, condition_score, condition_status)
SELECT r.id, ra.id, ra.assessment_date, ra.overall_score, ra.overall_condition
FROM rooms r
JOIN room_assessments ra ON r.id = ra.room_id
ORDER BY ra.assessment_date DESC
LIMIT 20;

-- ============================================================================
-- INSERT MAINTENANCE ORDERS
-- ============================================================================
INSERT INTO maintenance_orders (assessment_detail_id, room_id, priority, status, work_description, estimated_cost)
SELECT ad.id, ra.room_id,
  CASE WHEN ad.severity = 'critical' THEN 'urgent' WHEN ad.severity = 'high' THEN 'high' ELSE 'normal' END,
  CASE WHEN random() > 0.5 THEN 'pending' ELSE 'in_progress' END,
  'Maintenance work based on assessment: ' || ad.description,
  ad.estimated_cost
FROM assessment_details ad
JOIN room_assessments ra ON ad.assessment_id = ra.id
LIMIT 12;
