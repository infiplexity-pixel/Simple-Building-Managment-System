# Building Management System - Setup Guide

## Quick Start (5 minutes)

### 1. Environment Variables
Create `.env.local` in the project root:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
RAPID_API_KEY=your_rapid_api_key_here  # Optional for video analysis
```

### 2. Install & Run
```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Detailed Setup

### Prerequisites
- Node.js 18+ 
- pnpm package manager
- Supabase account (free at supabase.com)
- RapidAPI account (optional, for AI video analysis)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose a name and region
4. Set a secure password
5. Wait for project to initialize

### Step 2: Get Supabase Credentials

In your Supabase dashboard:
1. Go to **Project Settings** → **API**
2. Copy `Project URL` and `anon public` key
3. Add to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### Step 3: Initialize Database

The database tables will be created automatically when you run the application. All SQL scripts are located in `/scripts` folder:

**Scripts (in order):**
1. `01-create-tables.sql` - Creates all 7 tables
2. `02-sample-data.sql` - Adds demo data
3. `03-create-views-procedures.sql` - Views and stored procedures
4. `04-triggers-procedures.sql` - Triggers and functions
5. `05-complex-queries-final.sql` - Example queries

**To run manually in Supabase SQL Editor:**
1. Go to Supabase dashboard
2. Click "SQL Editor"
3. Click "New Query"
4. Copy content from each script file above
5. Execute in order

### Step 4: (Optional) Set up RapidAPI for Video Analysis

For AI-powered video analysis:

1. Go to [rapidapi.com](https://rapidapi.com)
2. Search for "ChatGPT-42"
3. Click "Subscribe to Test"
4. Go to your API dashboard
5. Copy your API key
6. Add to `.env.local`:
```env
RAPID_API_KEY=your_key_here
```

If not set, the system uses mock analysis instead.

### Step 5: Start Development Server

```bash
pnpm install
pnpm dev
```

The app will start at `http://localhost:3000`

---

## Project Structure

```
building-management-system/
├── app/
│   ├── page.tsx                    # Main dashboard
│   ├── upload/
│   │   └── page.tsx                # Video upload page
│   ├── report/
│   │   └── page.tsx                # Academic report
│   ├── building/
│   │   └── [id]/
│   │       └── page.tsx            # Building detail
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
│       ├── buildings/route.ts      # Buildings API
│       ├── assessments/route.ts    # Assessments API
│       ├── analyze-video/route.ts  # Video analysis API
│       └── analytics/route.ts      # Analytics API
├── components/
│   ├── dashboard/
│   │   ├── buildings-overview.tsx
│   │   ├── assessment-timeline.tsx
│   │   └── maintenance-priorities.tsx
│   └── ui/                         # shadcn components
├── lib/
│   ├── utils.ts
│   └── export.ts
├── scripts/
│   ├── 01-create-tables.sql
│   ├── 02-sample-data.sql
│   ├── 03-create-views-procedures.sql
│   ├── 04-triggers-procedures.sql
│   └── 05-complex-queries-final.sql
├── public/
├── .env.local
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
├── README.md
└── SETUP.md (this file)
```

---

## Database Schema Overview

### Tables
1. **buildings** - Building master records
2. **floors** - Floor divisions within buildings
3. **rooms** - Individual spaces in floors
4. **room_assessments** - Assessment records
5. **assessment_details** - Finding details per assessment
6. **assessment_timeline** - Historical tracking
7. **maintenance_orders** - Work orders

### Views
- `vw_room_assessment_summary` - Aggregated room data
- `vw_building_status_dashboard` - Building health overview

### Triggers
- Auto-update room condition on assessment
- Auto-create timeline entries
- Update building last inspection date

### Stored Procedures
- `calculate_building_score()` - Building metrics
- `get_maintenance_recommendations()` - Priority list
- `process_maintenance_orders()` - Cursor processing

---

## API Endpoints

### Buildings
- **GET** `/api/buildings` - List all buildings with nested floors and rooms
- **POST** `/api/buildings` - Create new building

### Assessments
- **GET** `/api/assessments` - List all assessments
- **GET** `/api/assessments?buildingId=X` - Filter by building
- **GET** `/api/assessments?roomId=X` - Filter by room
- **POST** `/api/assessments` - Create assessment

### Video Analysis
- **POST** `/api/analyze-video` - Analyze room video
  - Input: `{ roomId, buildingId, videoData, assessmentNotes }`
  - Output: Assessment with AI analysis

### Analytics
- **GET** `/api/analytics` - Get dashboard metrics

---

## Features Walkthrough

### 1. Dashboard (`/`)
- Overview of all buildings
- Room condition distribution
- Assessment timeline
- Maintenance priorities
- Quick stats

### 2. Upload Assessment (`/upload`)
- Select building → floor → room
- Upload inspection video
- Add notes
- Submit for AI analysis

### 3. Building Detail (`/building/[id]`)
- Building information
- Floor and room inventory
- Assessment history
- Condition trends

### 4. Academic Report (`/report`)
- Problem statement
- Entity relationships
- Database design
- SQL query examples
- Normalization analysis
- PDF export

---

## Sample Data

Once initialized, the system includes:

**Buildings:**
- Tech Tower (5 floors, 20 rooms)
- Green Plaza (4 floors, 16 rooms)
- Heritage Building (3 floors, 12 rooms)

**Rooms:**
- Various types: office, corridor, bathroom, common area
- Condition statuses: excellent, good, fair, poor, critical
- Area ranges from 50-200 sqft

**Assessments:**
- Multiple assessments per building
- Detailed findings with costs
- Maintenance recommendations

---

## Troubleshooting

### Issue: "Missing Supabase environment variables"
**Solution:** Verify `.env.local` has:
```env
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

### Issue: "Failed to fetch buildings"
**Solution:**
1. Check Supabase project is running
2. Verify API key is correct
3. Ensure tables are created (run SQL scripts)
4. Check browser console for detailed error

### Issue: "Video upload fails"
**Solution:**
1. Ensure room ID and building ID are valid
2. Check RapidAPI key is set (or use mock analysis)
3. Video file size must be < 100MB

### Issue: "Tables not found"
**Solution:**
1. Go to Supabase SQL Editor
2. Run scripts in order: 01 → 02 → 03 → 04
3. Verify all scripts execute without errors

---

## Performance Tips

1. **Indexing**: Indexes are created on foreign keys automatically
2. **Caching**: Use SWR in components for client-side caching
3. **Pagination**: API endpoints support `limit` parameter
4. **Queries**: Use specific SELECT columns, not `SELECT *`

---

## Security Notes

- ✅ Supabase provides authentication
- ✅ Row-Level Security (RLS) can be enabled per table
- ✅ API keys are stored securely in environment
- ✅ SQL injection prevented by parameterized queries
- ✅ CORS handled by Next.js middleware

---

## Development

### Running Tests
```bash
pnpm test
```

### Building for Production
```bash
pnpm build
pnpm start
```

### Code Formatting
```bash
pnpm lint
```

---

## Deployment

### Deploy to Vercel
```bash
vercel deploy
```

Add environment variables in Vercel project settings.

### Deploy to Other Platforms
The system can run anywhere Node.js 18+ is available.

---

## SQL Queries Reference

See `/scripts/05-complex-queries-final.sql` for:
- Aggregate function examples
- Complex JOIN patterns
- Window function usage
- Trigger demonstrations
- Stored procedure examples
- Normalization analysis

---

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Tutorial](https://www.postgresql.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)

---

## Support

1. **For API Issues**: Check `/app/api` for endpoint implementations
2. **For Database Issues**: See `/scripts` for schema definitions
3. **For UI Issues**: Check `/components` for component code
4. **For Academic Report**: Visit `/report` page in app

---

**Last Updated:** May 2026  
**Course:** 21CSC205P Database Management Systems  
**Institution:** SRM Institute of Science and Technology
