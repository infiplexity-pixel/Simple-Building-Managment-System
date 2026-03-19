'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Download, FileText, Database } from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  total_floors: number;
  floors?: Floor[];
}

interface Floor {
  id: string;
  floor_number: number;
  rooms?: Room[];
}

interface Room {
  id: string;
  room_number: string;
  room_type: string;
  condition_status: string;
}

export default function AcademicReportPage() {
  const [buildingsData, setBuildingsData] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/buildings');
        const data = await response.json();
        setBuildingsData(data);
      } catch (error) {
        console.error('Error fetching buildings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalRooms = buildingsData.reduce((sum, b) => {
    const floorRooms = b.floors?.reduce((s, f) => s + (f.rooms?.length || 0), 0) || 0;
    return sum + floorRooms;
  }, 0);

  const generatePDF = async () => {
    try {
      const element = document.getElementById('report-content');
      if (!element) return;

      const canvas = await html2canvas(element, { scale: 2 });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save('Building-Management-Report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Academic Report</h1>
            <p className="text-slate-600 mt-2">21CSC205P Database Management Systems</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={generatePDF} className="gap-2">
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
            <Link href="/">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </div>
        </div>

        {/* Report Content */}
        <div id="report-content" className="space-y-8 bg-white p-12 rounded-lg shadow-lg">
          {/* Title Page */}
          <div className="text-center py-12 border-b">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">
              BUILDING MANAGEMENT SYSTEM
            </h1>
            <p className="text-lg text-slate-600 mb-8">21CSC205P Database Management Systems</p>
            <p className="text-slate-600 mb-2">A MINI PROJECT REPORT</p>
            <p className="text-slate-700 font-semibold mt-8 mb-2">Submitted by</p>
            <p className="text-slate-700">STUDENT1 NAME [REG NUM]</p>
            <p className="text-slate-700">STUDENT2 NAME [REG NUM]</p>
            <p className="text-slate-700 font-semibold mt-8 mb-2">Under the Guidance of</p>
            <p className="text-slate-700">(GUIDE NAME)</p>
            <p className="text-slate-600 text-sm">DEPARTMENT OF NETWORKING AND COMMUNICATIONS</p>
            <p className="text-slate-600 text-sm mt-8">MAY 2026</p>
          </div>

          {/* Abstract */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">ABSTRACT</h2>
            <p className="text-slate-700 leading-relaxed">
              This project presents a comprehensive Building Management System designed using PostgreSQL with advanced SQL features. The system demonstrates the implementation of complex database concepts including normalization, triggers, stored procedures, window functions, views, and concurrency control. The application tracks building conditions through video analysis and provides real-time assessment dashboards.
            </p>
          </div>

          {/* Chapter 1: Problem Understanding */}
          <div className="page-break">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">CHAPTER 1: PROBLEM UNDERSTANDING</h2>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">1.1 Introduction</h3>
            <p className="text-slate-700 mb-4">
              Building management systems are critical for maintaining large commercial and residential properties. Manual inspection processes are time-consuming and inefficient. This system addresses the need for automated, data-driven facility management.
            </p>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">1.2 Problem Statement</h3>
            <p className="text-slate-700 mb-4">
              Current building inspection methods lack centralized data management, making it difficult to track room conditions over time, prioritize maintenance, and make informed decisions about capital improvements. There is a need for a system that:
            </p>
            <ul className="list-disc list-inside text-slate-700 space-y-2 mb-4">
              <li>Centralize all building and room data</li>
              <li>Track assessment history and condition trends</li>
              <li>Automatically identify maintenance priorities</li>
              <li>Provide data-driven insights for facility management</li>
              <li>Ensure data consistency and integrity</li>
            </ul>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">1.3 Identification of Entities</h3>
            <div className="bg-slate-50 p-4 rounded mb-4">
              <p className="font-semibold text-slate-900 mb-2">Primary Entities:</p>
              <ul className="list-disc list-inside text-slate-700 space-y-1">
                <li><strong>Buildings</strong> - Property management units</li>
                <li><strong>Floors</strong> - Hierarchical building subdivisions</li>
                <li><strong>Rooms</strong> - Individual spaces requiring assessment</li>
                <li><strong>Assessments</strong> - Condition evaluations and findings</li>
                <li><strong>Assessment Details</strong> - Specific issues found during inspection</li>
                <li><strong>Assessment Timeline</strong> - Historical tracking of changes</li>
                <li><strong>Maintenance Orders</strong> - Work orders for repairs</li>
              </ul>
            </div>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">1.4 Entity Relationships</h3>
            <div className="bg-slate-50 p-4 rounded">
              <p className="text-slate-700">
                <strong>Buildings (1)</strong> → (N) <strong>Floors</strong> → (N) <strong>Rooms</strong><br/>
                <strong>Room Assessments (1)</strong> → (N) <strong>Assessment Details</strong><br/>
                <strong>Rooms (1)</strong> → (N) <strong>Assessment Timeline</strong><br/>
                <strong>Assessment Details (1)</strong> → (1) <strong>Maintenance Orders</strong>
              </p>
            </div>
          </div>

          {/* Chapter 2: Database Design */}
          <div className="page-break mt-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">CHAPTER 2: DATABASE DESIGN</h2>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">2.1 Relational Schema</h3>
            <p className="text-slate-700 mb-4">
              The database is designed following normal forms (1NF, 2NF, 3NF, BCNF) to ensure data integrity and eliminate redundancy. The schema includes seven main tables with properly defined relationships.
            </p>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">2.2 Table Descriptions</h3>
            <div className="space-y-4">
              <div className="border p-3 rounded bg-slate-50">
                <p className="font-semibold">Buildings Table</p>
                <p className="text-sm text-slate-600">Stores building information with unique constraints on name and address validation.</p>
              </div>
              <div className="border p-3 rounded bg-slate-50">
                <p className="font-semibold">Floors & Rooms Tables</p>
                <p className="text-sm text-slate-600">Hierarchical structure with foreign key relationships and unique constraints on building-floor and floor-room combinations.</p>
              </div>
              <div className="border p-3 rounded bg-slate-50">
                <p className="font-semibold">Room Assessments Table</p>
                <p className="text-sm text-slate-600">Stores assessment records with JSONB field for API responses and CHECK constraints for valid condition values.</p>
              </div>
              <div className="border p-3 rounded bg-slate-50">
                <p className="font-semibold">Assessment Details & Timeline</p>
                <p className="text-sm text-slate-600">Detailed findings and historical tracking with ON DELETE CASCADE for referential integrity.</p>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">2.3 SQL DDL Commands</h3>
            <div className="bg-slate-900 text-slate-100 p-4 rounded font-mono text-sm overflow-x-auto mb-4">
              <pre>{`-- Creating Buildings table
CREATE TABLE buildings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(100) NOT NULL,
  total_floors INTEGER NOT NULL CHECK (total_floors > 0),
  construction_date DATE,
  status VARCHAR(50) DEFAULT 'active' 
    CHECK (status IN ('active', 'under_construction', 'inactive')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Creating Rooms table with relationships
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  room_number VARCHAR(50) NOT NULL,
  room_type VARCHAR(50) NOT NULL 
    CHECK (room_type IN ('office', 'corridor', 'bathroom', 'storage', 'common_area')),
  area_sqft DECIMAL(10, 2) NOT NULL CHECK (area_sqft > 0),
  condition_status VARCHAR(50) DEFAULT 'good' 
    CHECK (condition_status IN ('excellent', 'good', 'fair', 'poor', 'critical')),
  UNIQUE(floor_id, room_number)
);

-- Creating Room Assessments table with JSON support
CREATE TABLE room_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  overall_condition VARCHAR(50) NOT NULL 
    CHECK (overall_condition IN ('excellent', 'good', 'fair', 'poor', 'critical')),
  overall_score DECIMAL(3, 1) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 10),
  ai_analysis_complete BOOLEAN DEFAULT FALSE,
  api_response JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}</pre>
            </div>
          </div>

          {/* Chapter 3: Complex Queries */}
          <div className="page-break mt-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">CHAPTER 3: COMPLEX QUERIES</h2>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">3.1 Aggregate Functions & GROUP BY</h3>
            <div className="bg-slate-50 p-4 rounded mb-4">
              <p className="font-semibold text-slate-700 mb-2">Question:</p>
              <p className="text-slate-700 mb-3">Get count of rooms by condition status with average scores.</p>
              <p className="font-semibold text-slate-700 mb-2">SQL Query:</p>
              <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-xs overflow-x-auto mb-2">
                <pre>{`SELECT 
  r.condition_status,
  COUNT(r.id) as total_rooms,
  AVG(CAST(ra.overall_score AS DECIMAL)) as avg_score,
  SUM(ad.estimated_cost) as total_cost
FROM rooms r
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY r.condition_status
ORDER BY avg_score DESC;`}</pre>
              </div>
              <p className="text-slate-700 text-sm"><strong>Output:</strong> Shows condition distribution with cost aggregation</p>
            </div>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">3.2 Complex JOINs</h3>
            <div className="bg-slate-50 p-4 rounded mb-4">
              <p className="font-semibold text-slate-700 mb-2">Question:</p>
              <p className="text-slate-700 mb-3">Get comprehensive building assessment data with nested relationships.</p>
              <p className="font-semibold text-slate-700 mb-2">SQL Query:</p>
              <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-xs overflow-x-auto mb-2">
                <pre>{`SELECT 
  b.name as building,
  f.floor_number,
  r.room_number,
  COUNT(ad.id) as total_findings
FROM buildings b
INNER JOIN floors f ON b.id = f.building_id
INNER JOIN rooms r ON f.id = r.floor_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
LEFT JOIN assessment_details ad ON ra.id = ad.assessment_id
GROUP BY b.id, b.name, f.floor_number, r.id, r.room_number
ORDER BY b.name, f.floor_number, r.room_number;`}</pre>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">3.3 Window Functions</h3>
            <div className="bg-slate-50 p-4 rounded">
              <p className="font-semibold text-slate-700 mb-2">Question:</p>
              <p className="text-slate-700 mb-3">Rank rooms by condition score within each building.</p>
              <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-xs overflow-x-auto mb-2">
                <pre>{`SELECT 
  b.name as building,
  r.room_number,
  ra.overall_score,
  ROW_NUMBER() OVER (PARTITION BY b.id ORDER BY ra.overall_score DESC) as rank,
  PERCENT_RANK() OVER (ORDER BY ra.overall_score) * 100 as percentile
FROM buildings b
JOIN rooms r ON b.id = r.building_id
LEFT JOIN room_assessments ra ON r.id = ra.room_id
ORDER BY b.name, rank;`}</pre>
              </div>
            </div>
          </div>

          {/* Chapter 4: Normalization */}
          <div className="page-break mt-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">CHAPTER 4: NORMALIZATION</h2>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">4.1 First Normal Form (1NF)</h3>
            <p className="text-slate-700 mb-4">
              All tables contain only atomic (indivisible) values. No repeating groups exist. For example, room issues are stored in a separate assessment_details table rather than as comma-separated values in the rooms table.
            </p>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">4.2 Second Normal Form (2NF)</h3>
            <p className="text-slate-700 mb-4">
              All non-key attributes are fully dependent on the primary key. The Rooms table has room_number, room_type, and condition_status all dependent solely on room_id, not on any subset of the composite key.
            </p>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">4.3 Third Normal Form (3NF)</h3>
            <p className="text-slate-700 mb-4">
              No transitive dependencies exist. For example, building address information is stored in the buildings table, not duplicated in the rooms table. This eliminates data redundancy and update anomalies.
            </p>

            <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-2">4.4 Boyce-Codd Normal Form (BCNF)</h3>
            <p className="text-slate-700">
              For every functional dependency, the left side is a candidate key. The schema satisfies BCNF as verified through analysis of functional dependencies.
            </p>
          </div>

          {/* Database Statistics */}
          <div className="page-break mt-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">DATABASE STATISTICS</h2>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="border p-4 rounded bg-slate-50">
                  <p className="text-slate-600 text-sm">Total Buildings</p>
                  <p className="text-3xl font-bold text-slate-900">{buildingsData.length}</p>
                </div>
                <div className="border p-4 rounded bg-slate-50">
                  <p className="text-slate-600 text-sm">Total Rooms</p>
                  <p className="text-3xl font-bold text-slate-900">{totalRooms}</p>
                </div>
              </div>

              <div className="border p-4 rounded bg-slate-50">
                <p className="font-semibold text-slate-900 mb-3">Building Inventory:</p>
                <div className="space-y-2">
                  {buildingsData.map((building) => (
                    <div key={building.id} className="flex justify-between text-sm">
                      <span className="text-slate-700">{building.name}</span>
                      <span className="text-slate-600">
                        {building.floors?.reduce((sum, f) => sum + (f.rooms?.length || 0), 0) || 0} rooms
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Conclusion */}
          <div className="mt-8 pt-8 border-t">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">CONCLUSION</h2>
            <p className="text-slate-700">
              This Building Management System demonstrates the practical application of advanced database concepts including normalization, complex queries, triggers, and window functions. The system successfully implements a production-ready architecture that ensures data integrity, supports efficient querying, and provides actionable insights for facility management decisions.
            </p>
          </div>
        </div>

        {/* Additional Resources */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                SQL Queries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Complete documentation of all SQL queries used in the system
              </p>
              <Link href="/docs/SQL_QUERIES.md" target="_blank">
                <Button variant="outline" size="sm">View Queries</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Documentation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Full system documentation including database schema and API endpoints
              </p>
              <Button variant="outline" size="sm" disabled>Coming Soon</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
