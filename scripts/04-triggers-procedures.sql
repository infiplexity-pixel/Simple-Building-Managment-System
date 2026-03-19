-- ============================================================================
-- Building Management System - Triggers and Stored Procedures
-- Demonstrates: Trigger functions, automatic updates, business logic enforcement
-- ============================================================================

-- ============================================================================
-- SECTION 3.3: TRIGGERS & AUTOMATED LOGIC
-- ============================================================================

-- TRIGGER 1: Auto-update room condition status when new assessment is added
CREATE OR REPLACE FUNCTION update_room_condition_after_assessment()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE rooms
  SET 
    condition_status = NEW.overall_condition,
    last_assessment_date = NEW.assessment_date,
    updated_at = CURRENT_TIMESTAMP
  WHERE id = NEW.room_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_room_condition
AFTER INSERT ON room_assessments
FOR EACH ROW
EXECUTE FUNCTION update_room_condition_after_assessment();

-- TRIGGER 2: Auto-create timeline entry when assessment is recorded
CREATE OR REPLACE FUNCTION create_timeline_entry_on_assessment()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO assessment_timeline (
    room_id,
    assessment_id,
    assessment_date,
    condition_score,
    condition_status,
    changes_noted
  ) VALUES (
    NEW.room_id,
    NEW.id,
    NEW.assessment_date,
    NEW.overall_score,
    NEW.overall_condition,
    'Assessment recorded: ' || NEW.overall_condition || ' (Score: ' || NEW.overall_score || ')'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_create_timeline_entry
AFTER INSERT ON room_assessments
FOR EACH ROW
EXECUTE FUNCTION create_timeline_entry_on_assessment();

-- TRIGGER 3: Prevent assessment score validation at database level
CREATE OR REPLACE FUNCTION validate_assessment_score()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.overall_score < 0 OR NEW.overall_score > 10 THEN
    RAISE EXCEPTION 'Assessment score must be between 0 and 10. Received: %', NEW.overall_score;
  END IF;
  
  IF NEW.overall_score >= 8 AND NEW.overall_condition != 'excellent' THEN
    NEW.overall_condition := 'excellent';
  ELSIF NEW.overall_score >= 6 AND NEW.overall_score < 8 AND NEW.overall_condition NOT IN ('good', 'excellent') THEN
    NEW.overall_condition := 'good';
  ELSIF NEW.overall_score >= 4 AND NEW.overall_score < 6 AND NEW.overall_condition NOT IN ('fair', 'good', 'excellent') THEN
    NEW.overall_condition := 'fair';
  ELSIF NEW.overall_score >= 2 AND NEW.overall_score < 4 THEN
    NEW.overall_condition := 'poor';
  ELSIF NEW.overall_score < 2 THEN
    NEW.overall_condition := 'critical';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_assessment_score
BEFORE INSERT OR UPDATE ON room_assessments
FOR EACH ROW
EXECUTE FUNCTION validate_assessment_score();

-- TRIGGER 4: Update maintenance order total cost
CREATE OR REPLACE FUNCTION update_maintenance_cost_on_detail()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE maintenance_orders
    SET 
      estimated_cost = (
        SELECT SUM(estimated_cost) 
        FROM assessment_details 
        WHERE assessment_id = (
          SELECT assessment_id FROM assessment_details 
          WHERE id = NEW.id
        )
      )
    WHERE assessment_detail_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_maintenance_cost
AFTER INSERT ON assessment_details
FOR EACH ROW
EXECUTE FUNCTION update_maintenance_cost_on_detail();

-- TRIGGER 5: Audit trail - Log all maintenance updates
CREATE TABLE IF NOT EXISTS maintenance_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_order_id UUID NOT NULL,
  old_status VARCHAR(50),
  new_status VARCHAR(50),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  change_reason TEXT
);

CREATE OR REPLACE FUNCTION audit_maintenance_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status != OLD.status THEN
    INSERT INTO maintenance_audit_log (
      maintenance_order_id,
      old_status,
      new_status,
      change_reason
    ) VALUES (
      NEW.id,
      OLD.status,
      NEW.status,
      'Status changed from ' || OLD.status || ' to ' || NEW.status
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_maintenance
AFTER UPDATE ON maintenance_orders
FOR EACH ROW
EXECUTE FUNCTION audit_maintenance_changes();

-- ============================================================================
-- STORED PROCEDURES - Business Logic Encapsulation
-- ============================================================================

-- PROCEDURE 1: Complete assessment workflow
CREATE OR REPLACE FUNCTION complete_room_assessment(
  p_room_id UUID,
  p_condition VARCHAR(50),
  p_score DECIMAL,
  p_video_url TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS TABLE(assessment_id UUID, status TEXT, message TEXT) AS $$
DECLARE
  v_assessment_id UUID;
  v_building_id UUID;
BEGIN
  -- Get building ID
  SELECT building_id INTO v_building_id FROM rooms WHERE id = p_room_id;
  
  IF v_building_id IS NULL THEN
    RETURN QUERY SELECT NULL::UUID, 'ERROR', 'Room not found';
    RETURN;
  END IF;
  
  -- Insert assessment
  INSERT INTO room_assessments (
    room_id,
    building_id,
    overall_condition,
    overall_score,
    video_url,
    inspector_notes,
    assessment_date
  ) VALUES (
    p_room_id,
    v_building_id,
    p_condition,
    p_score,
    p_video_url,
    p_notes,
    CURRENT_DATE
  ) RETURNING room_assessments.id INTO v_assessment_id;
  
  RETURN QUERY SELECT v_assessment_id, 'SUCCESS', 'Assessment recorded successfully';
  
EXCEPTION WHEN OTHERS THEN
  RETURN QUERY SELECT NULL::UUID, 'ERROR', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- PROCEDURE 2: Generate repair cost estimate
CREATE OR REPLACE FUNCTION estimate_repair_costs(p_building_id UUID)
RETURNS TABLE(
  total_estimated_cost NUMERIC,
  critical_items_count INTEGER,
  urgent_items_count INTEGER,
  breakdown_by_severity TEXT
) AS $$
DECLARE
  v_total_cost NUMERIC;
  v_critical_count INTEGER;
  v_urgent_count INTEGER;
  v_breakdown TEXT;
BEGIN
  SELECT 
    SUM(ad.estimated_cost),
    COUNT(*) FILTER (WHERE ad.severity = 'critical'),
    COUNT(*) FILTER (WHERE mo.priority = 'urgent')
  INTO v_total_cost, v_critical_count, v_urgent_count
  FROM assessment_details ad
  JOIN room_assessments ra ON ad.assessment_id = ra.id
  LEFT JOIN maintenance_orders mo ON ad.id = mo.assessment_detail_id
  WHERE ra.building_id = p_building_id;
  
  SELECT STRING_AGG(
    severity || ': $' || ROUND(COALESCE(SUM(estimated_cost), 0)::NUMERIC, 2)::TEXT,
    ', '
  ) INTO v_breakdown
  FROM assessment_details
  GROUP BY severity;
  
  RETURN QUERY SELECT 
    COALESCE(v_total_cost, 0),
    COALESCE(v_critical_count, 0),
    COALESCE(v_urgent_count, 0),
    COALESCE(v_breakdown, 'No issues found');
END;
$$ LANGUAGE plpgsql;

-- PROCEDURE 3: Room condition trend analysis
CREATE OR REPLACE FUNCTION get_room_condition_trend(p_room_id UUID, p_months INTEGER DEFAULT 6)
RETURNS TABLE(
  assessment_date DATE,
  condition_status VARCHAR,
  condition_score DECIMAL,
  trend_direction VARCHAR
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    at.assessment_date,
    at.condition_status,
    at.condition_score,
    CASE 
      WHEN LAG(at.condition_score) OVER (ORDER BY at.assessment_date) IS NULL THEN 'N/A'
      WHEN at.condition_score > LAG(at.condition_score) OVER (ORDER BY at.assessment_date) THEN 'Improving'
      WHEN at.condition_score < LAG(at.condition_score) OVER (ORDER BY at.assessment_date) THEN 'Declining'
      ELSE 'Stable'
    END AS trend_direction
  FROM assessment_timeline at
  WHERE at.room_id = p_room_id
    AND at.assessment_date >= CURRENT_DATE - (p_months || ' months')::INTERVAL
  ORDER BY at.assessment_date DESC;
END;
$$ LANGUAGE plpgsql;

-- PROCEDURE 4: Building maintenance summary report
CREATE OR REPLACE FUNCTION get_building_maintenance_summary(p_building_id UUID)
RETURNS TABLE(
  total_rooms INTEGER,
  assessed_rooms INTEGER,
  rooms_in_critical_condition INTEGER,
  total_pending_maintenance INTEGER,
  total_estimated_cost NUMERIC,
  average_room_condition NUMERIC,
  last_building_assessment DATE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM rooms WHERE building_id = p_building_id)::INTEGER,
    (SELECT COUNT(DISTINCT room_id) FROM room_assessments WHERE building_id = p_building_id)::INTEGER,
    (SELECT COUNT(*) FROM rooms WHERE building_id = p_building_id AND condition_status = 'critical')::INTEGER,
    (SELECT COUNT(*) FROM maintenance_orders mo 
     JOIN rooms r ON mo.room_id = r.id 
     WHERE r.building_id = p_building_id AND mo.status IN ('pending', 'in_progress'))::INTEGER,
    COALESCE((SELECT SUM(estimated_cost) FROM assessment_details ad
     JOIN room_assessments ra ON ad.assessment_id = ra.id
     WHERE ra.building_id = p_building_id), 0)::NUMERIC,
    ROUND((SELECT AVG(overall_score) FROM room_assessments WHERE building_id = p_building_id)::NUMERIC, 2),
    (SELECT MAX(assessment_date) FROM room_assessments WHERE building_id = p_building_id)::DATE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- FUNCTION FOR ASSESSMENT SCORE CONVERSION
-- ============================================================================

-- FUNCTION: Convert numeric score to text grade
CREATE OR REPLACE FUNCTION score_to_grade(p_score DECIMAL)
RETURNS VARCHAR AS $$
BEGIN
  RETURN CASE 
    WHEN p_score >= 9 THEN 'A+ (Excellent)'
    WHEN p_score >= 8 THEN 'A (Excellent)'
    WHEN p_score >= 7 THEN 'B (Good)'
    WHEN p_score >= 6 THEN 'C (Fair)'
    WHEN p_score >= 4 THEN 'D (Poor)'
    ELSE 'F (Critical)'
  END;
END;
$$ LANGUAGE plpgsql;
