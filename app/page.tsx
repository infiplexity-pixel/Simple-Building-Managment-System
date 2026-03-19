'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Building, BarChart3, AlertTriangle, CheckCircle2, Upload as UploadIcon, FileText } from 'lucide-react';
import Link from 'next/link';
import BuildingsOverview from '@/components/dashboard/buildings-overview';
import RoomConditionDashboard from '@/components/dashboard/room-condition-dashboard';
import AssessmentTimeline from '@/components/dashboard/assessment-timeline';
import MaintenancePriorities from '@/components/dashboard/maintenance-priorities';

export default function Home() {
  const [buildingsData, setBuildingsData] = useState<any[]>([]);
  const [assessmentsData, setAssessmentsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [buildingsRes, assessmentsRes] = await Promise.all([
          fetch('/api/buildings'),
          fetch('/api/assessments'),
        ]);

        const buildings = await buildingsRes.json();
        const assessments = await assessmentsRes.json();

        setBuildingsData(buildings);
        setAssessmentsData(assessments);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const criticalCount = assessmentsData.filter(
    (a) => a.overall_condition === 'critical'
  ).length;

  const excellentCount = assessmentsData.filter(
    (a) => a.overall_condition === 'excellent'
  ).length;

  const avgScore =
    assessmentsData.length > 0
      ? (
          assessmentsData.reduce((sum, a) => sum + (a.overall_score || 0), 0) /
          assessmentsData.length
        ).toFixed(1)
      : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              Building Management System
            </h1>
            <p className="text-slate-600">
              Real-time monitoring and assessment of building conditions
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/upload">
              <Button className="gap-2">
                <UploadIcon className="h-4 w-4" />
                Upload Assessment
              </Button>
            </Link>
            <Link href="/report">
              <Button variant="outline" className="gap-2">
                <FileText className="h-4 w-4" />
                Academic Report
              </Button>
            </Link>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Buildings</CardTitle>
              <Building className="h-4 w-4 text-slate-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{buildingsData.length}</div>
              <p className="text-xs text-slate-600">Active properties</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Health Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgScore}/10</div>
              <p className="text-xs text-slate-600">Overall condition</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
              <p className="text-xs text-slate-600">Require immediate action</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Excellent Rooms</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{excellentCount}</div>
              <p className="text-xs text-slate-600">In perfect condition</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Section */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="conditions">Room Conditions</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <BuildingsOverview buildings={buildingsData} loading={loading} />
          </TabsContent>

          <TabsContent value="conditions" className="space-y-4">
            <RoomConditionDashboard assessments={assessmentsData} loading={loading} />
          </TabsContent>

          <TabsContent value="timeline" className="space-y-4">
            <AssessmentTimeline assessments={assessmentsData} loading={loading} />
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-4">
            <MaintenancePriorities assessments={assessmentsData} loading={loading} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
