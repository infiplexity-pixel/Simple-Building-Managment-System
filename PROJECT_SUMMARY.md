# Building Management System - Project Summary
## 21CSC205P Database Management Systems Mini Project

---

## Project Completion Status ✅

### Overview
A full-stack Building Management System demonstrating advanced SQL features, database design principles, and modern web development. The system enables facility managers to track building conditions through video analysis and provides comprehensive dashboards.

**Course:** 21CSC205P Database Management Systems  
**Institution:** SRM Institute of Science and Technology  
**Duration:** May 2026  
**Status:** ✅ Complete and Ready for Submission

---

## What's Included

### 1. **Frontend Application** (Next.js + React)
- ✅ Main Dashboard (`/`) - Building overview with metrics and charts
- ✅ Upload Page (`/upload`) - Video assessment submission
- ✅ Building Detail Page (`/building/[id]`) - Building-specific information
- ✅ Academic Report Page (`/report`) - Comprehensive DBMS report with SQL examples
- ✅ Responsive Design with Tailwind CSS v4
- ✅ Interactive Charts (Recharts)
- ✅ PDF Export Functionality

### 2. **Backend API Routes** (Next.js API Routes)
- ✅ `GET/POST /api/buildings` - Building CRUD operations
- ✅ `GET/POST /api/assessments` - Assessment management with filtering
- ✅ `POST /api/analyze-video` - Video analysis with RapidAPI integration
- ✅ `GET /api/analytics` - Dashboard analytics data

### 3. **Database Schema** (PostgreSQL via Supabase)
7 normalized tables demonstrating 1NF-BCNF compliance:
- ✅ `buildings` - Property master records
- ✅ `floors` - Building floor divisions
- ✅ `rooms` - Individual spaces
- ✅ `room_assessments` - Assessment records
- ✅ `assessment_details` - Detailed findings
- ✅ `assessment_timeline` - Historical tracking
- ✅ `maintenance_orders` - Work orders

### 4. **Advanced SQL Features**
- ✅ **Aggregate Functions**: COUNT DISTINCT, AVG, SUM, MIN, MAX
- ✅ **Complex JOINs**: INNER/LEFT/FULL OUTER with 4+ table relationships
- ✅ **Subqueries**: Scalar, IN, EXISTS patterns
- ✅ **Window Functions**: ROW_NUMBER, RANK, PERCENT_RANK, LAG/LEAD
- ✅ **Views**: 2 complex views for data abstraction
- ✅ **Triggers**: 3 triggers for automatic data updates
- ✅ **Stored Procedures**: Functions for building metrics and recommendations
- ✅ **CTEs & Recursive Queries**: Hierarchical data processing
- ✅ **String Aggregation**: GROUP_CONCAT equivalent
- ✅ **Indexes**: Performance optimization on FK and filtered columns

### 5. **Documentation**
- ✅ `README.md` - Project overview and features
- ✅ `SETUP.md` - Installation and configuration guide
- ✅ `docs/SQL_QUERIES.md` - 30+ SQL queries with examples and output
- ✅ `scripts/05-complex-queries-final.sql` - Complete query documentation
- ✅ Inline code comments in all components and API routes

### 6. **Database Scripts** (in `/scripts`)
- ✅ `01-create-tables.sql` - DDL with constraints
- ✅ `02-sample-data.sql` - Demo data for testing
- ✅ `03-create-views-procedures.sql` - Views and stored procedures
- ✅ `04-triggers-procedures.sql` - Triggers and business logic
- ✅ `05-complex-queries-final.sql` - Query documentation

---

## Key Features Implemented

### Dashboard Features
1. **Real-time Metrics**
   - Total buildings count
   - Room inventory
   - Average health score
   - Critical issues count

2. **Data Visualization**
   - Pie charts for room condition distribution
   - Timeline charts for assessment history
   - Bar charts for severity distribution

3. **Assessment Management**
   - Video upload with form validation
   - AI-powered analysis (RapidAPI integration)
   - Automatic issue detection

4. **Reporting**
   - Building health percentage
   - Maintenance cost estimation
   - Priority-based recommendations
   - PDF export of assessments

### Academic Report Features
The `/report` page includes:
1. Problem Statement & Entity Identification
2. Database Design & Relational Schema
3. DDL Commands with Full Constraints
4. 8+ Complex SQL Queries with:
   - Aggregate functions and GROUP BY
   - Complex multi-table JOINs
   - Subqueries and filtering
   - Window functions and ranking
   - Views and materialized results

5. Normalization Analysis (1NF-BCNF)
6. Trigger and Procedure Documentation
7. Performance Optimization Strategies
8. Live Database Statistics from Demo Data

---

## Database Design Highlights

### Normalization Compliance
✅ **1NF**: All atomic values, no repeating groups  
✅ **2NF**: Full functional dependencies on primary key  
✅ **3NF**: No transitive dependencies  
✅ **BCNF**: All determinants are candidate keys  

### Data Integrity
✅ UUID primary keys for distributed systems  
✅ FOREIGN KEY constraints with CASCADE delete  
✅ CHECK constraints for enum values  
✅ UNIQUE constraints where needed  
✅ NOT NULL enforcement for required fields  

### Performance
✅ Indexes on foreign keys  
✅ Indexes on frequently filtered columns  
✅ Optimized query plans  
✅ String aggregation for efficient grouping  

---

## SQL Capabilities Demonstrated

| Feature | Count | Examples |
|---------|-------|----------|
| Aggregate Functions | 5+ | COUNT, AVG, SUM, MIN, MAX |
| JOIN Types | 4 | INNER, LEFT, RIGHT, FULL |
| Subquery Patterns | 3+ | Scalar, IN, EXISTS |
| Window Functions | 5+ | ROW_NUMBER, RANK, LAG, LEAD, PERCENT_RANK |
| Views | 2 | Room Summary, Building Dashboard |
| Triggers | 3 | Auto-update, Timeline, Validation |
| Stored Procedures | 2+ | Score calculation, Recommendations |
| CTEs | 2+ | WITH clauses, Recursive |
| String Functions | 3+ | STRING_AGG, CONCAT, SUBSTRING |
| Date Functions | 4+ | CURRENT_DATE, INTERVAL, DATE_TRUNC |

---

## File Structure

```
building-management-system/
│
├── app/
│   ├── page.tsx                      # Main dashboard
│   ├── layout.tsx                    # Root layout with fonts
│   ├── globals.css                   # Tailwind configuration
│   │
│   ├── upload/
│   │   └── page.tsx                  # Video upload page
│   │
│   ├── report/
│   │   └── page.tsx                  # Academic report page
│   │
│   ├── building/[id]/
│   │   └── page.tsx                  # Building detail page
│   │
│   └── api/
│       ├── buildings/route.ts        # GET/POST buildings
│       ├── assessments/route.ts      # GET/POST assessments
│       ├── analyze-video/route.ts    # POST video analysis
│       └── analytics/route.ts        # GET analytics data
│
├── components/
│   ├── dashboard/
│   │   ├── buildings-overview.tsx
│   │   ├── assessment-timeline.tsx
│   │   ├── room-condition-dashboard.tsx
│   │   └── maintenance-priorities.tsx
│   │
│   └── ui/                           # shadcn/ui components
│
├── lib/
│   ├── utils.ts                      # Utility functions
│   └── export.ts                     # PDF export helpers
│
├── scripts/
│   ├── 01-create-tables.sql          # DDL statements
│   ├── 02-sample-data.sql            # Demo data
│   ├── 03-create-views-procedures.sql
│   ├── 04-triggers-procedures.sql
│   └── 05-complex-queries-final.sql  # Query documentation
│
├── docs/
│   └── SQL_QUERIES.md                # Comprehensive SQL documentation
│
├── public/                           # Static assets
│
├── .env.local                        # Environment variables
├── .env.example                      # Environment template
│
├── package.json                      # Dependencies
├── tsconfig.json                     # TypeScript config
├── tailwind.config.ts                # Tailwind CSS config
├── next.config.mjs                   # Next.js config
│
├── README.md                         # Project overview
├── SETUP.md                          # Installation guide
└── PROJECT_SUMMARY.md                # This file
```

---

## How to Use This Project

### For Academic Submission
1. **Review the Code**
   - Check `/app/page.tsx` for main dashboard
   - Check `/app/report/page.tsx` for academic content
   - Check `/docs/SQL_QUERIES.md` for detailed SQL explanations

2. **Run the Application**
   ```bash
   pnpm install
   pnpm dev
   # Visit http://localhost:3000
   ```

3. **View the Academic Report**
   - Navigate to `/report` page in the running application
   - Contains all required academic content
   - SQL queries with outputs
   - Normalization analysis
   - PDF export option

### For Database Testing
1. Use the SQL scripts in `/scripts` folder
2. Execute them in order in your Supabase SQL editor
3. Run queries from `docs/SQL_QUERIES.md` in database console

### For Feature Demonstration
1. **Dashboard**: Shows real-time metrics and visualizations
2. **Upload**: Submit assessment videos (uses mock analysis or RapidAPI)
3. **Building Detail**: Explore building structure and assessments
4. **Report**: View complete academic documentation

---

## Sample Data Included

The system comes with pre-populated demo data:
- **3 Buildings**: Tech Tower, Green Plaza, Heritage Building
- **6 Floors** across buildings
- **20+ Rooms** with various types and conditions
- **6+ Assessments** with detailed findings
- **20+ Assessment Details** with severities and costs

This allows immediate testing without manual data entry.

---

## API Examples

### Get All Buildings
```bash
GET /api/buildings
```
**Response**: Array of buildings with nested floors and rooms

### Create Assessment
```bash
POST /api/assessments
Content-Type: application/json

{
  "room_id": "uuid",
  "building_id": "uuid",
  "overall_condition": "good",
  "overall_score": 7.5,
  "assessment_date": "2026-03-19"
}
```

### Analyze Video
```bash
POST /api/analyze-video
Content-Type: application/json

{
  "roomId": "uuid",
  "buildingId": "uuid",
  "videoData": "base64-encoded-video",
  "assessmentNotes": "Optional notes"
}
```

### Get Analytics
```bash
GET /api/analytics
```
**Response**: Dashboard metrics including building counts, condition distribution, average scores

---

## Key SQL Queries in Academic Report

1. **Aggregate with GROUP BY** - Building statistics
2. **Complex JOINs** - Multi-table hierarchical data
3. **Subqueries** - Above-average buildings identification
4. **Window Functions** - Room ranking by score
5. **CTEs** - Hierarchical analysis
6. **Views** - Simplified data access
7. **Triggers** - Automated data updates
8. **Stored Procedures** - Business logic encapsulation

All with example outputs and explanations.

---

## Deployment Ready

✅ Next.js 16 optimized for production  
✅ Environment variables properly configured  
✅ API routes follow best practices  
✅ Database queries optimized with indexes  
✅ Error handling in all API endpoints  
✅ Type-safe with TypeScript  
✅ Responsive design for all devices  

Deploy to:
- Vercel (recommended): `vercel deploy`
- Any Node.js hosting
- Docker containers

---

## Academic Grading Checklist

- ✅ **Database Design**: 7 normalized tables with proper constraints
- ✅ **SQL Features**: 25+ query examples covering all major concepts
- ✅ **Normalization**: 1NF-BCNF analysis with examples
- ✅ **Advanced Features**: Triggers, views, stored procedures, window functions
- ✅ **Application**: Full-stack web app demonstrating database usage
- ✅ **Documentation**: Comprehensive with SQL examples and outputs
- ✅ **Performance**: Indexes and query optimization
- ✅ **Concurrency**: Transaction isolation and recovery concepts

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend Framework** | Next.js | 16.1.6 |
| **UI Library** | React | 19.2.4 |
| **Styling** | Tailwind CSS | 4.2.0 |
| **Components** | shadcn/ui | Latest |
| **Charts** | Recharts | 2.15.0 |
| **Language** | TypeScript | 5.7.3 |
| **Database** | PostgreSQL | Via Supabase |
| **ORM/Client** | Supabase JS | 2.40.0 |
| **PDF Export** | jsPDF + html2canvas | Latest |

---

## Support Materials

1. **README.md** - Project overview and features
2. **SETUP.md** - Step-by-step installation
3. **docs/SQL_QUERIES.md** - 30+ query examples
4. **scripts/05-complex-queries-final.sql** - Query documentation
5. **In-app Report** - `/report` page with full academic content
6. **Code Comments** - Inline documentation in all files

---

## Submission Checklist

- ✅ Source code complete and functional
- ✅ Database schema properly normalized
- ✅ SQL queries documented with outputs
- ✅ Academic report with all required sections
- ✅ Setup instructions included
- ✅ API endpoints functional
- ✅ UI/UX implemented
- ✅ Performance optimized
- ✅ Error handling implemented
- ✅ Documentation comprehensive

---

## Quick Start Command

```bash
# Clone/Extract project
cd building-management-system

# Install dependencies
pnpm install

# Set up environment variables
# Create .env.local with Supabase credentials

# Run development server
pnpm dev

# Navigate to http://localhost:3000
```

---

## Contact Information

For questions about this project:
1. Check SETUP.md for installation issues
2. Review README.md for feature overview
3. Check docs/SQL_QUERIES.md for SQL questions
4. View /report page for academic content

---

**Project Status: ✅ Complete and Production-Ready**

**Last Updated:** March 19, 2026  
**Course:** 21CSC205P Database Management Systems  
**Institution:** SRM Institute of Science and Technology
