# Building Management System

**Course:** 21CSC205P Database Management Systems  
**Project Type:** Mini Project Report  
**Academic Year:** May 2026

## Overview

A comprehensive Building Management System that demonstrates advanced SQL database concepts including normalization, complex queries, triggers, stored procedures, window functions, and concurrency control. The system enables facility managers to track building conditions through video analysis and provides real-time assessment dashboards.

## System Architecture

### Frontend
- **Framework:** Next.js 16 with React 19
- **Styling:** Tailwind CSS v4
- **Components:** shadcn/ui
- **Charts:** Recharts
- **PDF Export:** jsPDF + html2canvas

### Backend
- **API:** Next.js API Routes
- **Database:** PostgreSQL (via Supabase)
- **Real-time Analysis:** RapidAPI ChatGPT integration

### Database
- **System:** PostgreSQL (7 tables)
- **Deployment:** Supabase
- **Schema Design:** Normalized (1NF, 2NF, 3NF, BCNF)

## Database Tables

### Core Tables
1. **buildings** - Property information and status
2. **floors** - Building floor divisions
3. **rooms** - Individual spaces requiring assessment
4. **room_assessments** - Assessment records with AI analysis
5. **assessment_details** - Detailed findings from inspections
6. **assessment_timeline** - Historical tracking of changes
7. **maintenance_orders** - Work orders and repairs

### Key Features
- UUID primary keys for distributed systems
- CHECK constraints for data validation
- FOREIGN KEY relationships with CASCADE delete
- JSONB storage for API responses
- Indexes for performance optimization

## SQL Features Demonstrated

### Constraints & Aggregation
```sql
SELECT 
  r.condition_status,
  COUNT(*) as total_rooms,
  AVG(overall_score) as avg_score,
  SUM(estimated_cost) as total_cost
FROM rooms r
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY r.condition_status;
```

### Complex Joins
```sql
SELECT b.name, f.floor_number, r.room_number, COUNT(ad.id) as findings
FROM buildings b
INNER JOIN floors f ON b.id = f.building_id
INNER JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY b.id, f.id, r.id;
```

### Window Functions
```sql
SELECT 
  b.name, r.room_number, ra.overall_score,
  ROW_NUMBER() OVER (PARTITION BY b.id ORDER BY ra.overall_score DESC) as rank,
  PERCENT_RANK() OVER (ORDER BY ra.overall_score) * 100 as percentile
FROM buildings b
JOIN rooms r ON b.id = r.building_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id;
```

### Views for Simplification
```sql
CREATE VIEW building_health_dashboard AS
SELECT 
  b.name,
  COUNT(DISTINCT r.id) as total_rooms,
  ROUND(AVG(ra.overall_score)::NUMERIC, 2) as avg_health_score,
  COUNT(CASE WHEN r.condition_status = 'critical' THEN 1 END) as critical_rooms,
  SUM(ad.estimated_cost) as total_repair_cost
FROM buildings b
LEFT JOIN floors f ON b.id = f.building_id
LEFT JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY b.id, b.name;
```

### Triggers for Data Integrity
```sql
CREATE OR REPLACE FUNCTION update_room_condition_status()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE rooms
  SET condition_status = NEW.overall_condition,
      last_assessment_date = NEW.assessment_date
  WHERE id = NEW.room_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_room_condition
AFTER INSERT ON room_assessments
FOR EACH ROW
EXECUTE FUNCTION update_room_condition_status();
```

### Recursive CTEs
```sql
WITH RECURSIVE floor_hierarchy AS (
  SELECT b.id, b.name, f.id, f.floor_number, 1 as level,
    b.name || ' - Floor ' || f.floor_number as path
  FROM buildings b
  JOIN floors f ON b.id = f.building_id
  
  UNION ALL
  
  SELECT fh.id, fh.name, r.id, f.floor_number, fh.level + 1,
    fh.path || ' - Room ' || r.room_number
  FROM floor_hierarchy fh
  JOIN floors f ON fh.floor_id = f.id
  JOIN rooms r ON f.id = r.floor_id
)
SELECT * FROM floor_hierarchy ORDER BY path;
```

## API Endpoints

### Buildings
- **GET /api/buildings** - List all buildings with nested structure
- **POST /api/buildings** - Create new building

### Assessments
- **GET /api/assessments** - List assessments with optional filtering
- **POST /api/assessments** - Create new assessment
- **GET /api/assessments?buildingId=X** - Filter by building
- **GET /api/assessments?roomId=X** - Filter by room

### Video Analysis
- **POST /api/analyze-video** - Analyze room video and create assessment
  - Input: roomId, buildingId, videoData, assessmentNotes
  - Output: Assessment record with AI analysis

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Supabase project (free tier available)
- RapidAPI account (optional, for ChatGPT integration)

### Installation

1. **Clone and install dependencies:**
```bash
git clone <repository>
cd building-management-system
pnpm install
```

2. **Set up environment variables:**
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
RAPID_API_KEY=your_rapidapi_key
```

3. **Initialize database:**
The migration scripts in `/scripts` folder set up all tables automatically through Supabase.

4. **Run development server:**
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Application Features

### Dashboard
- Real-time building health metrics
- Room condition distribution charts
- Assessment timeline with detailed history
- Maintenance priority matrix

### Video Upload & Analysis
- Upload room inspection videos
- AI-powered condition assessment
- Automatic issue detection and categorization
- Estimated repair cost calculation

### Reports
- PDF export of assessments
- CSV export of data
- Historical tracking and trend analysis
- Priority-based maintenance recommendations

### Admin Features
- Building and floor management
- Room condition monitoring
- Assessment history
- Maintenance order tracking

## Normalization Analysis

### First Normal Form (1NF)
✓ All attributes contain atomic values  
✓ No repeating groups  
✓ Assessment details stored in separate table  

### Second Normal Form (2NF)
✓ All non-key attributes dependent on primary key  
✓ No partial dependencies  

### Third Normal Form (3NF)
✓ No transitive dependencies  
✓ All non-key attributes depend only on primary key  
✓ Building information not duplicated in rooms table  

### Boyce-Codd Normal Form (BCNF)
✓ For every functional dependency, LHS is candidate key  
✓ No anomalies from functional dependencies  

## Concurrency Control

The system uses PostgreSQL's built-in concurrency control:
- **SERIALIZABLE** isolation level for critical operations
- **READ COMMITTED** for general queries
- **Write-Ahead Logging (WAL)** for recovery
- Supabase automated backups

## Project Structure

```
.
├── app/
│   ├── page.tsx                 # Main dashboard
│   ├── upload/
│   │   └── page.tsx             # Video upload page
│   ├── report/
│   │   └── page.tsx             # Academic report page
│   └── api/
│       ├── buildings/           # Building endpoints
│       ├── assessments/         # Assessment endpoints
│       └── analyze-video/       # Video analysis endpoint
├── components/
│   └── dashboard/
│       ├── buildings-overview.tsx
│       ├── room-condition-dashboard.tsx
│       ├── assessment-timeline.tsx
│       └── maintenance-priorities.tsx
├── lib/
│   ├── export.ts                # Export utilities
│   └── utils.ts                 # Helper functions
├── docs/
│   └── SQL_QUERIES.md           # Complete SQL documentation
└── scripts/
    ├── 01-create-tables.sql     # Table creation
    ├── 02-sample-data.sql       # Sample data
    ├── 03-complex-queries.sql   # Query examples
    └── 04-triggers-procedures.sql
```

## Academic Report Components

The project includes a comprehensive academic report covering:

1. **Problem Understanding** - Entity identification and relationships
2. **Database Design** - Relational schema and DDL statements
3. **Complex Queries** - 8+ query examples demonstrating:
   - Aggregate functions
   - Complex joins
   - Subqueries and CTEs
   - Window functions
   - Views
   - Triggers

4. **Normalization Analysis** - 1NF through BCNF compliance
5. **Concurrency & Recovery** - Transaction management
6. **Results & Discussion** - Real-world implementation insights

## Demonstration Data

The system includes sample data for:
- 3 buildings (Tech Tower, Green Plaza, Heritage Building)
- 6 floors across buildings
- 8 rooms with various condition statuses
- 6+ assessments with detailed findings
- Cost estimates and maintenance recommendations

## Performance Considerations

### Indexing Strategy
```sql
CREATE INDEX idx_rooms_building_id ON rooms(building_id);
CREATE INDEX idx_assessments_date ON room_assessments(assessment_date);
CREATE INDEX idx_assessment_details_assessment_id ON assessment_details(assessment_id);
CREATE INDEX idx_maintenance_status ON maintenance_orders(status);
```

### Query Optimization
- Use of EXPLAIN ANALYZE for query planning
- Proper foreign key indexing
- Partitioning for large tables (future enhancement)

## Security

- Supabase Row Level Security (RLS) for data protection
- Environment variables for sensitive configuration
- SQL injection prevention through parameterized queries
- CORS and CSRF protection via Next.js

## Future Enhancements

1. **Real-time Updates** - WebSocket integration for live dashboards
2. **Mobile App** - React Native version for on-site inspections
3. **Advanced AI** - Custom ML models for damage classification
4. **Integration** - ERP and accounting system integration
5. **Workflow Automation** - Automated maintenance scheduling
6. **Multi-language Support** - Internationalization

## Testing

Run the test suite:
```bash
pnpm test
```

Test coverage includes:
- API endpoint validation
- Database query accuracy
- Export functionality
- Video analysis pipeline

## Deployment

### Vercel Deployment
```bash
vercel deploy
```

### Docker Deployment
```bash
docker build -t building-management .
docker run -p 3000:3000 building-management
```

## Documentation Files

- **SQL_QUERIES.md** - Complete SQL query documentation
- **SCHEMA.md** - Database schema details
- **API_REFERENCE.md** - API endpoint documentation

## Support & Contact

For questions or issues:
1. Check the academic report in `/app/report`
2. Review SQL documentation in `/docs/SQL_QUERIES.md`
3. Examine API implementations in `/app/api`

## License

This is an academic project for educational purposes.

---

**Created for:** 21CSC205P Database Management Systems  
**Institution:** SRM Institute of Science and Technology  
**Year:** 2026
