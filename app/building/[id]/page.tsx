'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { MapPin, Calendar, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = {
  excellent: '#22c55e',
  good: '#3b82f6',
  fair: '#eab308',
  poor: '#f97316',
  critical: '#ef4444',
};

export default function BuildingDetailPage() {
  const params = useParams();
  const buildingId = params.id as string;
  const [building, setBuilding] = useState<any>(null);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [buildingsRes, assessmentsRes] = await Promise.all([
          fetch('/api/buildings'),
          fetch(`/api/assessments?buildingId=${buildingId}`),
        ]);

        const buildingsData = await buildingsRes.json();
        const building = buildingsData.find((b: any) => b.id === buildingId);
        setBuilding(building);

        const assessmentsData = await assessmentsRes.json();
        setAssessments(assessmentsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [buildingId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="max-w-6xl mx-auto">
          <Card>
            <CardContent className="py-8 text-center text-slate-500">
              Building not found
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const rooms = building.floors?.flatMap((f: any) => f.rooms || []) || [];
  const conditionCounts = {
    excellent: rooms.filter((r: any) => r.condition_status === 'excellent').length,
    good: rooms.filter((r: any) => r.condition_status === 'good').length,
    fair: rooms.filter((r: any) => r.condition_status === 'fair').length,
    poor: rooms.filter((r: any) => r.condition_status === 'poor').length,
    critical: rooms.filter((r: any) => r.condition_status === 'critical').length,
  };

  const conditionData = Object.entries(conditionCounts)
    .map(([condition, count]) => ({
      name: condition.charAt(0).toUpperCase() + condition.slice(1),
      value: count,
      fill: COLORS[condition as keyof typeof COLORS],
    }))
    .filter((d) => d.value > 0);

  const avgScore =
    assessments.length > 0
      ? (assessments.reduce((sum: number, a: any) => sum + (a.overall_score || 0), 0) / assessments.length).toFixed(1)
      : 'N/A';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="outline" className="mb-4">
              ← Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">{building.name}</h1>
              <div className="flex items-center gap-4 text-slate-600">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {building.address}, {building.city}
                </span>
                <Badge variant="outline">{building.status}</Badge>
              </div>
            </div>
            <Link href="/upload">
              <Button>Upload Assessment</Button>
            </Link>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Floors</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{building.total_floors}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Rooms</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{rooms.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Avg Health Score</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">{avgScore}/10</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Assessments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{assessments.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="rooms">Rooms</TabsTrigger>
            <TabsTrigger value="assessments">Assessments</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Room Condition Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={conditionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {conditionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Building Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600">Building Address</p>
                    <p className="font-semibold text-slate-900">{building.address}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">City</p>
                    <p className="font-semibold text-slate-900">{building.city}, {building.postal_code}</p>
                  </div>
                  {building.construction_date && (
                    <div>
                      <p className="text-sm text-slate-600">Built</p>
                      <p className="font-semibold text-slate-900">
                        {new Date(building.construction_date).getFullYear()}
                      </p>
                    </div>
                  )}
                  {building.last_inspection && (
                    <div>
                      <p className="text-sm text-slate-600">Last Inspection</p>
                      <p className="font-semibold text-slate-900">
                        {new Date(building.last_inspection).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Rooms Tab */}
          <TabsContent value="rooms" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Room List</CardTitle>
                <CardDescription>All rooms in this building</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-4 font-semibold">Room</th>
                        <th className="text-left py-2 px-4 font-semibold">Type</th>
                        <th className="text-left py-2 px-4 font-semibold">Condition</th>
                        <th className="text-left py-2 px-4 font-semibold">Area (sqft)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.map((room: any) => (
                        <tr key={room.id} className="border-b hover:bg-slate-50">
                          <td className="py-2 px-4 font-medium">{room.room_number}</td>
                          <td className="py-2 px-4 capitalize">{room.room_type}</td>
                          <td className="py-2 px-4">
                            <Badge
                              className={`${
                                room.condition_status === 'excellent'
                                  ? 'bg-green-600'
                                  : room.condition_status === 'good'
                                  ? 'bg-blue-600'
                                  : room.condition_status === 'fair'
                                  ? 'bg-yellow-600'
                                  : room.condition_status === 'poor'
                                  ? 'bg-orange-600'
                                  : 'bg-red-600'
                              }`}
                            >
                              {room.condition_status}
                            </Badge>
                          </td>
                          <td className="py-2 px-4">{room.area_sqft}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assessments Tab */}
          <TabsContent value="assessments" className="space-y-4">
            {assessments.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-slate-500">
                  No assessments found for this building
                </CardContent>
              </Card>
            ) : (
              assessments.map((assessment: any) => (
                <Card key={assessment.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{assessment.rooms?.room_number || 'Unknown Room'}</CardTitle>
                        <CardDescription>
                          {new Date(assessment.assessment_date).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Badge
                        className={`${
                          assessment.overall_condition === 'excellent'
                            ? 'bg-green-600'
                            : assessment.overall_condition === 'good'
                            ? 'bg-blue-600'
                            : assessment.overall_condition === 'fair'
                            ? 'bg-yellow-600'
                            : assessment.overall_condition === 'poor'
                            ? 'bg-orange-600'
                            : 'bg-red-600'
                        }`}
                      >
                        {assessment.overall_condition}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-slate-600">Health Score</p>
                        <p className="text-2xl font-bold">{assessment.overall_score}/10</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Issues Found</p>
                        <p className="text-2xl font-bold">{assessment.assessment_details?.length || 0}</p>
                      </div>
                    </div>
                    {assessment.inspector_notes && (
                      <div className="bg-slate-50 p-3 rounded">
                        <p className="text-sm font-semibold text-slate-900 mb-1">Notes</p>
                        <p className="text-sm text-slate-700">{assessment.inspector_notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
