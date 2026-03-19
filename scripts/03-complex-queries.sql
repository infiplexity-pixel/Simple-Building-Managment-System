-- ============================================================================
-- Building Management System - Complex SQL Queries for Report
-- Demonstrating: Constraints, Aggregates, Joins, Views, Subqueries, Triggers, 
-- Window Functions, and Normalization concepts
-- ============================================================================

-- ============================================================================
-- SECTION 3.1: AGGREGATE FUNCTIONS & CONSTRAINTS
-- ============================================================================

-- QUERY 1: Count total rooms per building with condition analysis
-- Demonstrates: COUNT, GROUP BY, HAVING, JOINS
SELECT 
  b.name AS building_name,
  COUNT(r.id) AS total_rooms,
  COUNT(CASE WHEN r.condition_status = 'excellent' THEN 1 END) AS excellent_rooms,
  COUNT(CASE WHEN r.condition_status = 'good' THEN 1 END) AS good_rooms,
  COUNT(CASE WHEN r.condition_status IN ('fair', 'poor', 'critical') THEN 1 END) AS needs_repair,
  ROUND(AVG(CAST(r.area_sqft AS NUMERIC)), 2) AS avg_room_area,
  SUM(r.area_sqft) AS total_building_area
FROM buildings b
LEFT JOIN floors f ON b.id = f.building_id
LEFT JOIN rooms r ON f.id = r.floor_id
GROUP BY b.id, b.name
HAVING COUNT(r.id) > 0
ORDER BY total_rooms DESC;

-- QUERY 2: Average assessment score per room type
-- Demonstrates: AVG, STDDEV (statistical function), GROUP BY
SELECT 
  r.room_type,
  COUNT(DISTINCT r.id) AS total_rooms,
  ROUND(AVG(ra.overall_score)::NUMERIC, 2) AS avg_score,
  ROUND(STDDEV_POP(ra.overall_score)::NUMERIC, 2) AS score_stddev,
  MIN(ra.overall_score) AS min_score,
  MAX(ra.overall_score) AS max_score
FROM rooms r
LEFT JOIN room_assessments ra ON r.id = ra.room_id
GROUP BY r.room_type
ORDER BY avg_score DESC;

-- QUERY 3: Total estimated costs by severity level
-- Demonstrates: SUM, CASE, GROUP BY with aggregates
SELECT 
  ad.severity,
  COUNT(ad.id) AS issue_count,
  SUM(ad.estimated_cost) AS total_cost,
  AVG(ad.estimated_cost) AS avg_cost_per_issue,
  MAX(ad.estimated_cost) AS max_cost
FROM assessment_details ad
WHERE ad.estimated_cost IS NOT NULL
GROUP BY ad.severity
ORDER BY total_cost DESC;

-- ============================================================================
-- SECTION 3.2: COMPLEX QUERIES - SUBQUERIES & JOINS
-- ============================================================================

-- QUERY 4: Rooms with above-average assessment scores
-- Demonstrates: Subqueries, comparison operators
SELECT 
  r.room_number,
  f.floor_number,
  b.name AS building_name,
  ra.overall_score,
  ra.assessment_date,
  (SELECT AVG(overall_score) FROM room_assessments) AS avg_building_score
FROM rooms r
JOIN floors f ON r.floor_id = f.id
JOIN buildings b ON f.building_id = b.id
JOIN room_assessments ra ON r.id = ra.room_id
WHERE ra.overall_score > (SELECT AVG(overall_score) FROM room_assessments)
ORDER BY ra.overall_score DESC;

-- QUERY 5: Buildings with multiple assessment issues
-- Demonstrates: Nested subqueries, HAVING with subquery
SELECT 
  b.name,
  b.address,
  (SELECT COUNT(DISTINCT r.id) FROM rooms r WHERE r.building_id = b.id) AS total_rooms,
  (SELECT COUNT(ad.id) FROM assessment_details ad 
   JOIN room_assessments ra ON ad.assessment_id = ra.id
   WHERE ra.building_id = b.id AND ad.severity IN ('high', 'critical')) AS critical_issues,
  (SELECT SUM(ad.estimated_cost) FROM assessment_details ad 
   JOIN room_assessments ra ON ad.assessment_id = ra.id
   WHERE ra.building_id = b.id) AS total_repair_cost
FROM buildings b
WHERE (SELECT COUNT(ad.id) FROM assessment_details ad 
       JOIN room_assessments ra ON ad.assessment_id = ra.id
       WHERE ra.building_id = b.id) > 0
ORDER BY critical_issues DESC;

-- QUERY 6: Rooms needing maintenance with cost breakdown
-- Demonstrates: LEFT JOIN, IN subquery, CASE expressions
SELECT 
  r.room_number,
  b.name AS building_name,
  r.condition_status,
  ra.overall_score,
  COUNT(mo.id) AS pending_orders,
  SUM(CASE WHEN mo.status = 'pending' THEN mo.estimated_cost ELSE 0 END) AS pending_cost,
  SUM(CASE WHEN mo.status = 'in_progress' THEN mo.estimated_cost ELSE 0 END) AS inprogress_cost,
  SUM(CASE WHEN mo.status = 'completed' THEN mo.actual_cost ELSE 0 END) AS completed_cost
FROM rooms r
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN maintenance_orders mo ON r.id = mo.room_id
LEFT JOIN buildings b ON r.building_id = b.id
WHERE r.id IN (SELECT room_id FROM maintenance_orders WHERE status IN ('pending', 'in_progress'))
GROUP BY r.id, r.room_number, b.name, r.condition_status, ra.overall_score
ORDER BY pending_cost DESC;

-- ============================================================================
-- SECTION 3.2.1: VIEWS - Persistent, Reusable Query Objects
-- ============================================================================

-- VIEW 1: Building Summary View
CREATE OR REPLACE VIEW v_building_summary AS
SELECT 
  b.id,
  b.name,
  b.city,
  COUNT(DISTINCT f.id) AS floor_count,
  COUNT(DISTINCT r.id) AS room_count,
  ROUND(AVG(r.area_sqft)::NUMERIC, 2) AS avg_room_size,
  SUM(r.area_sqft) AS total_area,
  COUNT(DISTINCT CASE WHEN r.condition_status IN ('fair', 'poor', 'critical') THEN r.id END) AS rooms_needing_repair
FROM buildings b
LEFT JOIN floors f ON b.id = f.building_id
LEFT JOIN rooms r ON f.id = r.floor_id
GROUP BY b.id, b.name, b.city;

-- VIEW 2: Room Assessment Summary with Cost Analysis
CREATE OR REPLACE VIEW v_room_assessment_summary AS
SELECT 
  r.id AS room_id,
  r.room_number,
  b.name AS building_name,
  f.floor_number,
  r.room_type,
  ra.overall_score,
  ra.overall_condition,
  ra.assessment_date,
  COUNT(ad.id) AS issue_count,
  SUM(CASE WHEN ad.severity = 'critical' THEN 1 ELSE 0 END) AS critical_issues,
  ROUND(SUM(ad.estimated_cost)::NUMERIC, 2) AS estimated_repair_cost
FROM rooms r
LEFT JOIN buildings b ON r.building_id = b.id
LEFT JOIN floors f ON r.floor_id = f.id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY r.id, r.room_number, b.name, f.floor_number, r.room_type, ra.overall_score, ra.overall_condition, ra.assessment_date;

-- VIEW 3: Maintenance Priority Queue
CREATE OR REPLACE VIEW v_maintenance_priority_queue AS
SELECT 
  mo.id,
  r.room_number,
  b.name AS building_name,
  mo.priority,
  mo.status,
  ad.severity,
  mo.estimated_cost,
  mo.created_at,
  CASE 
    WHEN mo.status = 'pending' AND mo.priority = 'urgent' THEN 1
    WHEN mo.status = 'pending' AND mo.priority = 'high' THEN 2
    WHEN mo.status = 'in_progress' THEN 3
    ELSE 4
  END AS priority_rank
FROM maintenance_orders mo
JOIN rooms r ON mo.room_id = r.id
JOIN buildings b ON r.building_id = b.id
LEFT JOIN assessment_details ad ON mo.assessment_detail_id = ad.id
ORDER BY priority_rank ASC;

-- QUERY 7: Using views - Get high-priority maintenance items
SELECT * FROM v_maintenance_priority_queue 
WHERE status IN ('pending', 'in_progress')
LIMIT 10;

-- QUERY 8: Using view - Buildings with highest repair costs
SELECT * FROM v_building_summary 
WHERE rooms_needing_repair > 0
ORDER BY total_area DESC;

-- ============================================================================
-- SECTION 3.3: WINDOW FUNCTIONS & ADVANCED ANALYTICS
-- ============================================================================

-- QUERY 9: Room rankings within each floor using window functions
-- Demonstrates: ROW_NUMBER, RANK, DENSE_RANK, PARTITION BY
SELECT 
  f.floor_number,
  r.room_number,
  r.condition_status,
  ra.overall_score,
  ROW_NUMBER() OVER (PARTITION BY f.floor_number ORDER BY ra.overall_score DESC) AS rank_in_floor,
  RANK() OVER (PARTITION BY f.floor_number ORDER BY ra.overall_score DESC) AS rank_with_ties,
  ROUND(AVG(ra.overall_score) OVER (PARTITION BY f.floor_number)::NUMERIC, 2) AS floor_avg_score,
  ROUND((ra.overall_score - AVG(ra.overall_score) OVER (PARTITION BY f.floor_number))::NUMERIC, 2) AS deviation_from_floor_avg
FROM rooms r
JOIN floors f ON r.floor_id = f.id
JOIN room_assessments ra ON r.id = ra.room_id
ORDER BY f.floor_number, rank_in_floor;

-- QUERY 10: Cumulative cost analysis using window functions
-- Demonstrates: SUM OVER, cumulative window frame
SELECT 
  ad.detail_type,
  ad.severity,
  ad.estimated_cost,
  SUM(ad.estimated_cost) OVER (ORDER BY ad.created_at ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative_cost,
  ROUND(100.0 * ad.estimated_cost / SUM(ad.estimated_cost) OVER ()::NUMERIC, 2) AS percent_of_total
FROM assessment_details ad
WHERE ad.estimated_cost IS NOT NULL
ORDER BY ad.created_at ASC;

-- QUERY 11: Monthly assessment trend with LAG function
-- Demonstrates: LAG, date functions, year-month grouping
SELECT 
  DATE_TRUNC('month', ra.assessment_date)::DATE AS month,
  COUNT(ra.id) AS assessments_count,
  ROUND(AVG(ra.overall_score)::NUMERIC, 2) AS avg_score,
  LAG(ROUND(AVG(ra.overall_score)::NUMERIC, 2)) OVER (ORDER BY DATE_TRUNC('month', ra.assessment_date)) AS prev_month_avg,
  ROUND((AVG(ra.overall_score) - LAG(AVG(ra.overall_score)) OVER (ORDER BY DATE_TRUNC('month', ra.assessment_date)))::NUMERIC, 2) AS month_over_month_change
FROM room_assessments ra
GROUP BY DATE_TRUNC('month', ra.assessment_date)
ORDER BY month DESC;

-- ============================================================================
-- SECTION 3.4: COMMON TABLE EXPRESSIONS (CTEs) - Recursive & Non-Recursive
-- ============================================================================

-- QUERY 12: Using CTEs for hierarchical building analysis
-- Demonstrates: WITH clause, multiple CTEs, JOIN between CTEs
WITH building_stats AS (
  SELECT 
    b.id,
    b.name,
    COUNT(DISTINCT f.id) AS floor_count,
    COUNT(DISTINCT r.id) AS room_count,
    COUNT(DISTINCT r.id) FILTER (WHERE r.condition_status = 'critical') AS critical_rooms
  FROM buildings b
  LEFT JOIN floors f ON b.id = f.building_id
  LEFT JOIN rooms r ON f.id = r.floor_id
  GROUP BY b.id, b.name
),
assessment_costs AS (
  SELECT 
    b.id,
    SUM(ad.estimated_cost) AS total_cost,
    COUNT(ad.id) AS issue_count
  FROM buildings b
  JOIN room_assessments ra ON b.id = ra.building_id
  JOIN assessment_details ad ON ra.id = ad.assessment_id
  GROUP BY b.id
)
SELECT 
  bs.name,
  bs.floor_count,
  bs.room_count,
  bs.critical_rooms,
  COALESCE(ac.total_cost, 0) AS total_repair_cost,
  COALESCE(ac.issue_count, 0) AS total_issues
FROM building_stats bs
LEFT JOIN assessment_costs ac ON bs.id = ac.id
ORDER BY COALESCE(ac.total_cost, 0) DESC;

-- QUERY 13: Recursive CTE - Building hierarchy levels
-- Demonstrates: WITH RECURSIVE, level-based recursion
WITH RECURSIVE floor_hierarchy AS (
  SELECT 
    f.id,
    f.building_id,
    f.floor_number,
    1 AS hierarchy_level
  FROM floors f
  WHERE floor_number = 0
  
  UNION ALL
  
  SELECT 
    f.id,
    f.building_id,
    f.floor_number,
    fh.hierarchy_level + 1
  FROM floors f
  JOIN floor_hierarchy fh ON f.building_id = fh.building_id 
    AND f.floor_number = fh.floor_number + 1
)
SELECT 
  fh.building_id,
  fh.floor_number,
  fh.hierarchy_level,
  COUNT(r.id) AS room_count
FROM floor_hierarchy fh
LEFT JOIN rooms r ON fh.id = r.floor_id
GROUP BY fh.building_id, fh.floor_number, fh.hierarchy_level
ORDER BY fh.building_id, fh.hierarchy_level;

-- ============================================================================
-- SECTION 3.5: UNION & SET OPERATIONS
-- ============================================================================

-- QUERY 14: Combined view of all maintenance and assessment actions
-- Demonstrates: UNION ALL, ORDER BY, type aggregation
SELECT 
  'Assessment' AS action_type,
  r.room_number,
  b.name AS building_name,
  ra.overall_score::TEXT AS detail,
  ra.assessment_date AS action_date,
  NULL::DECIMAL AS cost
FROM room_assessments ra
JOIN rooms r ON ra.room_id = r.id
JOIN buildings b ON r.building_id = b.id

UNION ALL

SELECT 
  'Maintenance',
  r.room_number,
  b.name,
  mo.work_description,
  mo.created_at::DATE,
  mo.estimated_cost
FROM maintenance_orders mo
JOIN rooms r ON mo.room_id = r.id
JOIN buildings b ON r.building_id = b.id

ORDER BY action_date DESC
LIMIT 20;

-- ============================================================================
-- SECTION 4: NORMALIZATION EXAMPLES & ANALYSIS
-- ============================================================================

-- QUERY 15: Data integrity check - Referential integrity validation
-- Demonstrates: ANTI-JOIN pattern for orphaned records
SELECT 
  'Orphaned Rooms' AS integrity_check,
  COUNT(*) AS count
FROM rooms r
WHERE r.floor_id NOT IN (SELECT id FROM floors)

UNION ALL

SELECT 
  'Orphaned Floors',
  COUNT(*)
FROM floors f
WHERE f.building_id NOT IN (SELECT id FROM buildings)

UNION ALL

SELECT 
  'Orphaned Assessments',
  COUNT(*)
FROM room_assessments ra
WHERE ra.room_id NOT IN (SELECT id FROM rooms);

-- ============================================================================
-- SECTION 5: TRANSACTION & CONCURRENCY EXAMPLE
-- ============================================================================

-- QUERY 16: Atomic maintenance cost rollup transaction
-- Demonstrates: Transaction boundaries, consistent state updates
BEGIN TRANSACTION;

-- Create assessment and details as atomic operation
INSERT INTO room_assessments (room_id, building_id, overall_condition, overall_score)
VALUES ((SELECT id FROM rooms LIMIT 1), (SELECT id FROM buildings LIMIT 1), 'good', 7.5)
RETURNING id AS new_assessment_id;

-- Note: In actual implementation, triggers would handle cascading updates
COMMIT;
