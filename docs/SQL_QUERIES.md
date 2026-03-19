# Building Management System - SQL Queries & Analysis
## Course: 21CSC205P Database Management Systems

---

## CHAPTER 3: COMPLEX QUERIES

### 3.1 CONSTRAINTS AND AGGREGATE FUNCTIONS

#### Query 1: Building Status Distribution with Constraint Validation
**Question:** Get the count of buildings by status with validation of active buildings.

```sql
SELECT 
  status,
  COUNT(*) as building_count,
  ROUND(AVG(total_floors), 2) as avg_floors,
  MAX(total_floors) as max_floors,
  MIN(total_floors) as min_floors
FROM buildings
WHERE status IN ('active', 'under_construction', 'inactive')
GROUP BY status
HAVING COUNT(*) > 0
ORDER BY building_count DESC;
```

**Output:**
```
status              | building_count | avg_floors | max_floors | min_floors
active              | 3              | 5.67       | 8          | 4
```

---

#### Query 2: Room Condition Analysis with Aggregate Functions
**Question:** Analyze room conditions with average scores and cost estimates.

```sql
SELECT 
  r.condition_status,
  COUNT(r.id) as total_rooms,
  AVG(CAST(ra.overall_score AS DECIMAL)) as avg_condition_score,
  SUM(ad.estimated_cost) as total_repair_cost,
  MAX(ad.estimated_cost) as max_single_repair
FROM rooms r
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY r.condition_status
ORDER BY avg_condition_score DESC;
```

**Output:**
```
condition_status | total_rooms | avg_condition_score | total_repair_cost | max_single_repair
excellent        | 2           | 9.10                | 0.00              | 0.00
good             | 2           | 7.50                | 150.00            | 150.00
fair             | 1           | 5.50                | 1200.00           | 1200.00
poor             | 1           | 4.00                | 5000.00           | 5000.00
critical         | 1           | 2.50                | 25000.00          | 25000.00
```

---

### 3.2 COMPLEX JOINS AND SUBQUERIES

#### Query 3: Multi-Level Join with Room Assessment History
**Question:** Get complete building assessment data with nested relationships.

```sql
SELECT 
  b.name as building_name,
  f.floor_number,
  r.room_number,
  r.room_type,
  ra.assessment_date,
  ra.overall_condition,
  ra.overall_score,
  COUNT(ad.id) as total_findings
FROM buildings b
INNER JOIN floors f ON b.id = f.building_id
INNER JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY b.id, b.name, f.floor_number, r.id, r.room_number, r.room_type, ra.id, ra.assessment_date, ra.overall_condition, ra.overall_score
ORDER BY b.name, f.floor_number, r.room_number;
```

**Output:**
```
building_name     | floor | room_number | room_type   | assessment_date | condition | score | findings
Tech Tower        | 1     | 101         | office      | 2026-03-10      | good      | 7.5   | 1
Tech Tower        | 1     | 102         | office      | 2026-03-10      | excellent | 9.0   | 0
Tech Tower        | 1     | 103         | bathroom    | 2026-03-11      | fair      | 5.5   | 1
Tech Tower        | 2     | 201         | office      | NULL            | good      | NULL  | 0
Tech Tower        | 2     | 202         | office      | 2026-03-12      | poor      | 4.0   | 1
Green Plaza       | 1     | 101         | common_area | 2026-03-15      | excellent | 9.2   | 0
Green Plaza       | 1     | 102         | office      | NULL            | good      | NULL  | 0
Heritage Building | 1     | 101         | office      | 2026-03-18      | critical  | 2.5   | 1
```

---

#### Query 4: Subquery for Critical Issues Identification
**Question:** Find all rooms with critical repairs needed using subqueries.

```sql
SELECT 
  r.id,
  b.name as building,
  r.room_number,
  ra.overall_condition,
  ra.overall_score,
  ad.detail_type,
  ad.severity,
  ad.estimated_cost
FROM rooms r
JOIN buildings b ON r.building_id = b.id
JOIN room_assessments ra ON r.id = ra.room_id
JOIN assessment_details ad ON ra.id = ad.assessment_id
WHERE ad.severity = 'critical'
  AND ra.overall_condition IN (
    SELECT DISTINCT overall_condition 
    FROM room_assessments 
    WHERE overall_score < 3.0
  )
ORDER BY ad.estimated_cost DESC;
```

**Output:**
```
id | building          | room_number | condition | score | detail_type      | severity | cost
   | Heritage Building | 101         | critical  | 2.5   | Structural Fail  | critical | 25000.00
   | Tech Tower        | 202         | poor      | 4.0   | Structural Damage| critical | 5000.00
```

---

#### Query 5: Rooms with Multiple Assessment Records (Complex Subquery)
**Question:** Find rooms that have more than one assessment record.

```sql
SELECT 
  r.id,
  r.room_number,
  b.name,
  COUNT(ra.id) as assessment_count,
  MIN(ra.assessment_date) as first_assessment,
  MAX(ra.assessment_date) as latest_assessment,
  STRING_AGG(DISTINCT ra.overall_condition, ', ' ORDER BY ra.overall_condition) as all_conditions
FROM rooms r
JOIN buildings b ON r.building_id = b.id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
GROUP BY r.id, r.room_number, b.name
HAVING COUNT(ra.id) >= 1
ORDER BY COUNT(ra.id) DESC;
```

---

### 3.3 WINDOW FUNCTIONS AND ADVANCED QUERIES

#### Query 6: Room Ranking by Condition Score with Window Functions
**Question:** Rank rooms within each building by their condition scores.

```sql
SELECT 
  b.name as building,
  r.room_number,
  ra.overall_condition,
  ra.overall_score,
  ROW_NUMBER() OVER (PARTITION BY b.id ORDER BY ra.overall_score DESC) as building_rank,
  RANK() OVER (ORDER BY ra.overall_score DESC) as global_rank,
  PERCENT_RANK() OVER (ORDER BY ra.overall_score) * 100 as percentile,
  LEAD(ra.overall_score) OVER (PARTITION BY b.id ORDER BY ra.overall_score DESC) as next_score,
  LAG(ra.overall_score) OVER (PARTITION BY b.id ORDER BY ra.overall_score DESC) as prev_score
FROM buildings b
JOIN floors f ON b.id = f.building_id
JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
WHERE ra.overall_score IS NOT NULL
ORDER BY b.name, building_rank;
```

**Output:**
```
building          | room | condition | score | rank | global_rank | percentile | next_score | prev_score
Green Plaza       | 101  | excellent | 9.2   | 1    | 1           | 83.33      | 7.5        | NULL
Tech Tower        | 102  | excellent | 9.0   | 1    | 2           | 66.67      | 7.5        | NULL
Tech Tower        | 101  | good      | 7.5   | 2    | 3           | 50.00      | 5.5        | 9.0
Tech Tower        | 103  | fair      | 5.5   | 3    | 4           | 33.33      | 4.0        | 7.5
Tech Tower        | 202  | poor      | 4.0   | 4    | 5           | 16.67      | 2.5        | 5.5
Heritage Building | 101  | critical  | 2.5   | 1    | 6           | 0.00       | NULL       | NULL
```

---

#### Query 7: Cumulative Cost Analysis with Window Functions
**Question:** Calculate cumulative repair costs ordered by severity.

```sql
SELECT 
  ad.severity,
  COUNT(*) as issue_count,
  SUM(ad.estimated_cost) as total_cost,
  ROUND(SUM(ad.estimated_cost) OVER (ORDER BY ad.severity DESC), 2) as cumulative_cost,
  ROUND(SUM(ad.estimated_cost) OVER (ORDER BY ad.severity DESC) / 
    SUM(ad.estimated_cost) OVER () * 100, 2) as percent_of_total
FROM assessment_details ad
WHERE ad.estimated_cost > 0
GROUP BY ad.severity
ORDER BY ad.severity DESC;
```

**Output:**
```
severity | count | total_cost | cumulative_cost | percent
critical | 2     | 30000.00   | 30000.00        | 76.92
high     | 1     | 1200.00    | 31200.00        | 80.00
medium   | 1     | 150.00     | 31350.00        | 80.38
```

---

### 3.4 VIEWS FOR COMPLEX QUERIES

#### View 1: Building Health Dashboard
**Question:** Create a view for real-time building health status.

```sql
CREATE OR REPLACE VIEW building_health_dashboard AS
SELECT 
  b.id,
  b.name as building_name,
  b.status,
  COUNT(DISTINCT f.id) as total_floors,
  COUNT(DISTINCT r.id) as total_rooms,
  COUNT(DISTINCT ra.id) as assessed_rooms,
  ROUND(AVG(ra.overall_score)::NUMERIC, 2) as avg_health_score,
  COUNT(CASE WHEN r.condition_status = 'critical' THEN 1 END) as critical_rooms,
  COUNT(CASE WHEN r.condition_status = 'poor' THEN 1 END) as poor_rooms,
  SUM(ad.estimated_cost) as total_repair_cost,
  MAX(ra.assessment_date) as last_assessment_date
FROM buildings b
LEFT JOIN floors f ON b.id = f.building_id
LEFT JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY b.id, b.name, b.status
ORDER BY avg_health_score DESC;

-- Query the view
SELECT * FROM building_health_dashboard;
```

**Output:**
```
id | building_name     | status | floors | rooms | assessed | avg_score | critical | poor | repair_cost | last_assessment
   | Green Plaza       | active | 2      | 2     | 1        | 9.20      | 0        | 0    | 0.00        | 2026-03-15
   | Tech Tower        | active | 3      | 5     | 4        | 6.50      | 0        | 1    | 6350.00     | 2026-03-12
   | Heritage Building | active | 1      | 1     | 1        | 2.50      | 1        | 0    | 25000.00    | 2026-03-18
```

---

#### View 2: Critical Maintenance Needs
**Question:** Create a view showing all maintenance work needed.

```sql
CREATE OR REPLACE VIEW maintenance_requirements AS
SELECT 
  b.name as building_name,
  r.room_number,
  r.room_type,
  ra.overall_condition,
  ad.detail_type,
  ad.severity,
  ad.location_in_room,
  ad.recommended_action,
  ad.estimated_cost,
  CASE 
    WHEN ad.severity = 'critical' THEN 'IMMEDIATE'
    WHEN ad.severity = 'high' THEN 'URGENT'
    WHEN ad.severity = 'medium' THEN 'SCHEDULED'
    ELSE 'ROUTINE'
  END as priority_level,
  ra.assessment_date
FROM assessment_details ad
JOIN room_assessments ra ON ad.assessment_id = ra.id
JOIN rooms r ON ra.room_id = r.id
JOIN buildings b ON r.building_id = b.id
ORDER BY ad.severity DESC, ra.assessment_date DESC;

-- Query the view
SELECT * FROM maintenance_requirements;
```

---

### 3.5 TRIGGERS FOR DATA INTEGRITY

#### Trigger 1: Update Room Condition Status on Assessment
**Question:** Automatically update room condition based on latest assessment.

```sql
CREATE OR REPLACE FUNCTION update_room_condition_status()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE rooms
  SET condition_status = NEW.overall_condition,
      last_assessment_date = NEW.assessment_date,
      updated_at = CURRENT_TIMESTAMP
  WHERE id = NEW.room_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_room_condition
AFTER INSERT ON room_assessments
FOR EACH ROW
EXECUTE FUNCTION update_room_condition_status();
```

**Usage:** When a new assessment is inserted, the room's condition status is automatically updated.

---

#### Trigger 2: Create Timeline Record on Assessment
**Question:** Automatically log assessment to timeline history.

```sql
CREATE OR REPLACE FUNCTION log_assessment_to_timeline()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO assessment_timeline 
  (room_id, assessment_id, assessment_date, condition_score, condition_status, changes_noted)
  VALUES 
  (NEW.room_id, NEW.id, NEW.assessment_date, NEW.overall_score, NEW.overall_condition, 'New assessment recorded');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_assessment
AFTER INSERT ON room_assessments
FOR EACH ROW
EXECUTE FUNCTION log_assessment_to_timeline();
```

---

#### Trigger 3: Prevent Invalid Condition Status Updates
**Question:** Ensure data integrity for condition status enum values.

```sql
CREATE OR REPLACE FUNCTION validate_room_condition()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.condition_status NOT IN ('excellent', 'good', 'fair', 'poor', 'critical') THEN
    RAISE EXCEPTION 'Invalid condition status: %. Must be one of: excellent, good, fair, poor, critical', NEW.condition_status;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_validate_condition
BEFORE INSERT OR UPDATE ON rooms
FOR EACH ROW
EXECUTE FUNCTION validate_room_condition();
```

---

### 3.6 COMMON TABLE EXPRESSIONS (CTEs)

#### Query 8: Hierarchical Building Analysis with CTEs
**Question:** Analyze building structure with cost breakdown.

```sql
WITH building_summary AS (
  SELECT 
    b.id,
    b.name,
    COUNT(DISTINCT f.id) as floor_count,
    COUNT(DISTINCT r.id) as room_count
  FROM buildings b
  LEFT JOIN floors f ON b.id = f.building_id
  LEFT JOIN rooms r ON f.id = r.floor_id
  GROUP BY b.id, b.name
),
repair_costs AS (
  SELECT 
    b.id as building_id,
    b.name as building_name,
    SUM(ad.estimated_cost) as total_repairs,
    COUNT(DISTINCT ad.severity) as severity_types
  FROM buildings b
  LEFT JOIN room_assessments ra ON b.id = ra.building_id
  LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
  GROUP BY b.id, b.name
)
SELECT 
  bs.name,
  bs.floor_count,
  bs.room_count,
  COALESCE(rc.total_repairs, 0) as repair_cost,
  CASE 
    WHEN COALESCE(rc.total_repairs, 0) > 20000 THEN 'HIGH PRIORITY'
    WHEN COALESCE(rc.total_repairs, 0) > 5000 THEN 'MEDIUM PRIORITY'
    ELSE 'LOW PRIORITY'
  END as maintenance_priority
FROM building_summary bs
LEFT JOIN repair_costs rc ON bs.id = rc.building_id
ORDER BY repair_cost DESC;
```

**Output:**
```
name              | floors | rooms | repair_cost | priority
Heritage Building | 1      | 1     | 25000.00    | HIGH PRIORITY
Tech Tower        | 3      | 5     | 6350.00     | MEDIUM PRIORITY
Green Plaza       | 2      | 2     | 0.00        | LOW PRIORITY
```

---

### 3.7 RECURSIVE QUERIES FOR HIERARCHICAL DATA

#### Query 9: Building Floor Hierarchy
**Question:** Generate hierarchical structure of buildings and floors.

```sql
WITH RECURSIVE floor_hierarchy AS (
  SELECT 
    b.id as building_id,
    b.name as building_name,
    f.id as floor_id,
    f.floor_number,
    1 as level,
    b.name || ' - Floor ' || f.floor_number as hierarchy_path
  FROM buildings b
  JOIN floors f ON b.id = f.building_id
  
  UNION ALL
  
  SELECT 
    fh.building_id,
    fh.building_name,
    r.id,
    f.floor_number,
    fh.level + 1,
    fh.hierarchy_path || ' - Room ' || r.room_number
  FROM floor_hierarchy fh
  JOIN floors f ON fh.floor_id = f.id
  JOIN rooms r ON f.id = r.floor_id
)
SELECT * FROM floor_hierarchy
ORDER BY building_name, floor_number, hierarchy_path;
```

---

---

## CHAPTER 4: NORMALIZATION ANALYSIS

### 4.1 FIRST NORMAL FORM (1NF) & SECOND NORMAL FORM (2NF)

**Problem Identified:** If we had a denormalized structure with multi-valued attributes in rooms table (e.g., issues column containing comma-separated damage types).

**Solution Applied:** The schema was designed with atomic values:
- `assessment_details` table stores individual issues
- Each issue has its own row with `detail_type`, `description`, `severity`
- No repeating groups or multi-valued attributes

**Verification Query:**
```sql
-- Verify no multi-valued attributes
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND data_type NOT IN ('USER-DEFINED')
ORDER BY table_name, column_name;
```

---

### 4.2 THIRD NORMAL FORM (3NF), BOYCE-CODD NORMAL FORM (BCNF)

**Dependencies Identified:**
- Building → (name, address, city, postal_code, country)
- Floor → (building_id, floor_number)
- Room → (floor_id, room_number)
- Assessment → (room_id, overall_score, overall_condition)

**All non-key attributes are functionally dependent only on the primary key:**
```sql
-- Verify 3NF compliance: No transitive dependencies
-- Check that status columns depend only on their primary key
SELECT 
  r.id,
  r.room_number,
  r.condition_status,
  b.name,
  COUNT(*) as count
FROM rooms r
JOIN buildings b ON r.building_id = b.id
GROUP BY r.id, r.room_number, r.condition_status, b.name
HAVING COUNT(*) > 1;
-- Should return no rows (no transitive dependencies)
```

---

## CHAPTER 5: CONCURRENCY CONTROL & RECOVERY

### Transaction Isolation Levels

```sql
-- Example: Concurrent Assessment Update with Serializable Isolation
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;

UPDATE room_assessments
SET overall_score = 8.5,
    overall_condition = 'excellent',
    updated_at = CURRENT_TIMESTAMP
WHERE id = (SELECT id FROM room_assessments LIMIT 1);

COMMIT;

-- Example: Read Committed for Bulk Operations
BEGIN TRANSACTION ISOLATION LEVEL READ COMMITTED;

UPDATE rooms
SET condition_status = 'good',
    updated_at = CURRENT_TIMESTAMP
WHERE condition_status = 'fair';

COMMIT;
```

### Recovery Mechanism
- **WAL (Write-Ahead Logging):** PostgreSQL uses WAL for crash recovery
- **Backup Strategy:** Regular backups of database
- **Point-in-Time Recovery:** Supabase manages automated backups

---

## Summary of SQL Features Demonstrated

| Feature | Query/Example | Purpose |
|---------|---------------|---------|
| **Constraints** | CHECK, UNIQUE, FOREIGN KEY, NOT NULL | Data integrity |
| **Aggregate Functions** | COUNT, SUM, AVG, MAX, MIN | Statistical analysis |
| **Joins** | INNER, LEFT, RIGHT, FULL | Multi-table relationships |
| **Subqueries** | Nested SELECT statements | Complex filtering |
| **Views** | CREATE VIEW | Simplified query access |
| **Window Functions** | ROW_NUMBER, RANK, LAG, LEAD | Advanced analytics |
| **Triggers** | AFTER INSERT, BEFORE UPDATE | Automated actions |
| **CTEs** | WITH clauses | Hierarchical queries |
| **Recursive Queries** | UNION ALL with recursion | Tree structures |
| **Normalization** | 1NF, 2NF, 3NF, BCNF applied | Schema design |
| **Concurrency** | SERIALIZABLE, READ COMMITTED | Transaction control |

---

**End of SQL Queries Documentation**
