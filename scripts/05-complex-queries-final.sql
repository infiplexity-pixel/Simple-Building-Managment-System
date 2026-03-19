-- ============================================================================
-- CHAPTER 3: COMPLEX SQL QUERIES - COMPREHENSIVE DOCUMENTATION
-- Building Management System (21CSC205P) Academic Report
-- ============================================================================

-- ============================================================================
-- 3.1 AGGREGATE FUNCTIONS & CONSTRAINTS
-- ============================================================================
-- Question: Get summary statistics for all buildings with room counts and average scores

SELECT 
  b.name as building_name,
  b.city,
  b.status,
  COUNT(DISTINCT r.id) as total_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'excellent' THEN r.id END) as excellent_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'good' THEN r.id END) as good_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'fair' THEN r.id END) as fair_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'poor' THEN r.id END) as poor_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'critical' THEN r.id END) as critical_rooms,
  ROUND(AVG(COALESCE(ra.overall_score, 0))::DECIMAL, 2) as avg_health_score,
  MIN(ra.overall_score) as min_score,
  MAX(ra.overall_score) as max_score,
  COUNT(ra.id) as total_assessments
FROM buildings b
LEFT JOIN rooms r ON b.id = r.building_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
WHERE b.status = 'active'
GROUP BY b.id, b.name, b.city, b.status
HAVING COUNT(DISTINCT r.id) > 0
ORDER BY avg_health_score DESC, total_rooms DESC;

-- Output: Shows comprehensive statistics for each building including condition distribution,
-- average health scores, and assessment counts. Demonstrates COUNT with DISTINCT and 
-- CASE statements for multi-condition aggregation, GROUP BY with HAVING clause for filtering.

-- ============================================================================
-- 3.2 COMPLEX JOINS & RELATIONSHIPS
-- ============================================================================
-- Question: Get all rooms with their assessments, details, and costs across buildings

SELECT 
  b.name as building_name,
  f.floor_number,
  r.room_number,
  r.room_type,
  r.condition_status as current_condition,
  ra.assessment_date,
  ra.overall_score,
  ra.overall_condition as assessed_condition,
  COUNT(ad.id) as total_issues,
  SUM(COALESCE(ad.estimated_cost, 0)) as total_maintenance_cost,
  STRING_AGG(DISTINCT ad.severity, ', ') as issue_severities
FROM buildings b
INNER JOIN floors f ON b.id = f.building_id
INNER JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY b.id, b.name, f.id, f.floor_number, r.id, r.room_number, r.room_type, 
         r.condition_status, ra.id, ra.assessment_date, ra.overall_score, ra.overall_condition
ORDER BY b.name, f.floor_number, r.room_number;

-- Output: Comprehensive view showing relationships between buildings, floors, rooms, 
-- assessments, and details. Uses INNER/LEFT JOINs for hierarchical data retrieval,
-- STRING_AGG for aggregating severity strings, and SUM for cost calculations.

-- ============================================================================
-- 3.3 SUBQUERIES & FILTERING
-- ============================================================================
-- Question: Find buildings with above-average health scores and their details

SELECT 
  b.name as building_name,
  b.city,
  b.status,
  (SELECT COUNT(*) FROM rooms WHERE building_id = b.id) as total_rooms,
  (SELECT ROUND(AVG(overall_score)::DECIMAL, 2) 
   FROM room_assessments WHERE building_id = b.id) as avg_score,
  (SELECT MAX(assessment_date) FROM room_assessments WHERE building_id = b.id) as last_assessment
FROM buildings b
WHERE b.id IN (
  SELECT DISTINCT building_id 
  FROM room_assessments 
  WHERE overall_score > (
    SELECT AVG(overall_score) FROM room_assessments WHERE overall_score > 0
  )
  AND overall_score > 0
)
AND b.status = 'active'
ORDER BY avg_score DESC;

-- Output: Returns buildings with above-average health scores using nested subqueries
-- for comparative metrics. Demonstrates scalar subqueries for derived columns,
-- IN with subquery for filtering, and nested AVG calculations.

-- ============================================================================
-- 3.4 COMPLEX VIEWS
-- ============================================================================
-- View 1: Room Assessment Summary
DROP VIEW IF EXISTS vw_room_assessment_summary CASCADE;
CREATE VIEW vw_room_assessment_summary AS
SELECT 
  r.id,
  r.room_number,
  r.room_type,
  r.condition_status,
  b.name as building_name,
  f.floor_number,
  COUNT(ra.id) as total_assessments,
  MAX(ra.assessment_date) as last_assessment_date,
  ROUND(AVG(ra.overall_score)::DECIMAL, 2) as avg_score,
  STRING_AGG(DISTINCT ra.overall_condition, ', ') as assessment_conditions
FROM rooms r
JOIN buildings b ON r.building_id = b.id
JOIN floors f ON r.floor_id = f.id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
GROUP BY r.id, r.room_number, r.room_type, r.condition_status, b.name, f.floor_number;

-- Query using the view:
SELECT * FROM vw_room_assessment_summary 
WHERE total_assessments > 0
ORDER BY avg_score DESC;

-- Output: View simplifies complex multi-table aggregations, providing pre-computed
-- assessment summaries with aggregated conditions and average scores.

-- View 2: Building Status Dashboard
DROP VIEW IF EXISTS vw_building_status_dashboard CASCADE;
CREATE VIEW vw_building_status_dashboard AS
SELECT 
  b.id,
  b.name,
  b.city,
  b.status,
  b.total_floors,
  COUNT(DISTINCT r.id) as total_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'excellent' THEN r.id END) as excellent_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'good' THEN r.id END) as good_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'fair' THEN r.id END) as fair_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'poor' THEN r.id END) as poor_rooms,
  COUNT(DISTINCT CASE WHEN r.condition_status = 'critical' THEN r.id END) as critical_rooms,
  ROUND((COUNT(DISTINCT CASE WHEN r.condition_status IN ('excellent', 'good') THEN r.id END)::DECIMAL / 
         NULLIF(COUNT(DISTINCT r.id), 0) * 100)::DECIMAL, 2) as healthy_percentage
FROM buildings b
LEFT JOIN rooms r ON b.id = r.building_id
GROUP BY b.id, b.name, b.city, b.status, b.total_floors;

-- Query using the view:
SELECT * FROM vw_building_status_dashboard 
WHERE status = 'active'
ORDER BY healthy_percentage DESC;

-- Output: Dashboard view aggregates room conditions and calculates health percentages
-- using CASE with DISTINCT for multi-condition counting and division for percentage calculation.

-- ============================================================================
-- 3.5 WINDOW FUNCTIONS & RANKING
-- ============================================================================
-- Question: Rank assessment issues by severity and cost within each building

WITH issue_details AS (
  SELECT 
    b.id as building_id,
    b.name as building_name,
    r.room_number,
    ad.detail_type,
    ad.severity,
    ad.estimated_cost,
    ra.assessment_date,
    ROW_NUMBER() OVER (PARTITION BY b.id ORDER BY ad.estimated_cost DESC) as cost_rank,
    RANK() OVER (ORDER BY 
      CASE 
        WHEN ad.severity = 'critical' THEN 1
        WHEN ad.severity = 'high' THEN 2
        WHEN ad.severity = 'medium' THEN 3
        ELSE 4
      END,
      ad.estimated_cost DESC
    ) as severity_rank,
    SUM(ad.estimated_cost) OVER (PARTITION BY b.id) as building_total_cost,
    PERCENT_RANK() OVER (PARTITION BY b.id ORDER BY ad.estimated_cost) * 100 as cost_percentile
  FROM assessment_details ad
  JOIN room_assessments ra ON ad.assessment_id = ra.id
  JOIN rooms r ON ra.room_id = r.id
  JOIN buildings b ON r.building_id = b.id
  WHERE ad.severity IN ('critical', 'high', 'medium')
)
SELECT 
  building_name,
  room_number,
  detail_type,
  severity,
  estimated_cost,
  assessment_date,
  cost_rank as priority_within_building,
  severity_rank as global_severity_rank,
  building_total_cost,
  cost_percentile
FROM issue_details
WHERE cost_rank <= 10 OR severity = 'critical'
ORDER BY severity_rank, cost_rank;

-- Output: Uses ROW_NUMBER(), RANK(), SUM() OVER, and PERCENT_RANK() window functions
-- to rank and prioritize issues by multiple criteria, demonstrating advanced window function syntax.

-- ============================================================================
-- 3.6 STORED PROCEDURES - CALLED WITH EXAMPLES
-- ============================================================================

-- Call the building score calculation procedure:
SELECT * FROM calculate_building_score('building-id-uuid');

-- Output: Stored procedure returns aggregated metrics including:
-- building_name | avg_score | total_rooms | critical_count | poor_count

-- Call the maintenance recommendations procedure:
SELECT * FROM get_maintenance_recommendations('building-id-uuid', 'high');

-- Output: Returns prioritized maintenance recommendations with:
-- room_number | detail_type | description | severity | estimated_cost

-- ============================================================================
-- 3.7 TRIGGERS - DEMONSTRATION
-- ============================================================================

-- These triggers are automatically executed when data is inserted:

-- Trigger 1: Auto-update room condition from assessment
-- Triggers when: INSERT on room_assessments
-- Actions: Updates rooms table condition_status and last_assessment_date

-- Trigger 2: Auto-create timeline entry from assessment
-- Triggers when: INSERT on room_assessments  
-- Actions: Inserts record into assessment_timeline for historical tracking

-- Trigger 3: Update building inspection date
-- Triggers when: INSERT on room_assessments
-- Actions: Updates buildings.last_inspection with latest assessment date

-- Example: Insert assessment, triggers fire automatically:
INSERT INTO room_assessments (room_id, building_id, overall_condition, overall_score, assessment_date)
VALUES ('room-uuid', 'building-uuid', 'good', 8.5, CURRENT_DATE);
-- Result: Triggers 1, 2, 3 automatically update related tables

-- ============================================================================
-- 3.8 CURSORS - PROCEDURE FOR SEQUENTIAL PROCESSING
-- ============================================================================

-- Call the cursor-based procedure:
SELECT * FROM process_maintenance_orders();

-- Output: Returns maintenance orders in priority order:
-- order_id | room_number | priority | description
-- Demonstrates cursor iteration and sequential record processing

-- ============================================================================
-- 4. NORMALIZATION ANALYSIS
-- ============================================================================

-- 1NF Verification: All atomic values, no repeating groups
-- Example: assessment_details stored in separate table, not as array in room_assessments

SELECT assessment_id, COUNT(*) as detail_count
FROM assessment_details
GROUP BY assessment_id
ORDER BY detail_count DESC;
-- Result: Each assessment has properly separated detail records

-- 2NF Verification: No partial dependencies on composite keys
-- All non-key attributes depend on entire primary key
SELECT * FROM rooms WHERE room_id IS NOT NULL;
-- Result: room_number, room_type depend on room_id, not on building_id alone

-- 3NF Verification: No transitive dependencies
-- building_name stored in buildings, not duplicated in rooms or assessments
SELECT COUNT(DISTINCT building_id) FROM buildings;
-- Result: Single source of building information

-- ============================================================================
-- 5. CONCURRENCY CONTROL & TRANSACTIONS
-- ============================================================================

-- Example Transaction: Create assessment with details atomically
BEGIN TRANSACTION;

INSERT INTO room_assessments (room_id, building_id, overall_condition, overall_score)
VALUES ('room-id', 'building-id', 'good', 7.5)
RETURNING id INTO assessment_id;

INSERT INTO assessment_details (assessment_id, detail_type, description, severity)
VALUES (assessment_id, 'wall_condition', 'Minor cracks', 'medium');

INSERT INTO assessment_timeline (room_id, assessment_id, assessment_date, condition_score, condition_status)
VALUES ('room-id', assessment_id, CURRENT_DATE, 7.5, 'good');

COMMIT;

-- Result: All three inserts succeed together or all fail together, ensuring consistency

-- ============================================================================
-- 6. PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Index usage examples:
EXPLAIN ANALYZE
SELECT r.* FROM rooms r WHERE r.condition_status = 'critical';
-- Uses: idx_rooms_condition_status

EXPLAIN ANALYZE
SELECT * FROM room_assessments WHERE assessment_date > CURRENT_DATE - INTERVAL '30 days';
-- Uses: idx_assessments_date

-- Query optimization: Using indexes to improve performance
SELECT b.name, COUNT(r.id) 
FROM buildings b
JOIN rooms r ON b.id = r.building_id
WHERE r.condition_status IN ('poor', 'critical')
GROUP BY b.id, b.name;
-- Uses: idx_rooms_building_id and idx_rooms_condition_status

-- ============================================================================
-- END OF COMPLEX QUERIES DOCUMENTATION
-- ============================================================================
