'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Calendar } from 'lucide-react';

interface BuildingsOverviewProps {
  buildings: any[];
  loading: boolean;
}

export default function BuildingsOverview({ buildings, loading }: BuildingsOverviewProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {buildings.map((building) => {
        const rooms = building.floors?.flatMap((f: any) => f.rooms || []) || [];
        const assessments = building.room_assessments || [];
        const avgScore =
          assessments.length > 0
            ? (assessments.reduce((sum: number, a: any) => sum + (a.overall_score || 0), 0) / assessments.length).toFixed(1)
            : 'N/A';

        const conditionCounts = {
          critical: rooms.filter((r: any) => r.condition_status === 'critical').length,
          poor: rooms.filter((r: any) => r.condition_status === 'poor').length,
          fair: rooms.filter((r: any) => r.condition_status === 'fair').length,
          good: rooms.filter((r: any) => r.condition_status === 'good').length,
          excellent: rooms.filter((r: any) => r.condition_status === 'excellent').length,
        };

        const getStatusColor = (status: string) => {
          switch (status) {
            case 'critical':
              return 'bg-red-100 text-red-800';
            case 'poor':
              return 'bg-orange-100 text-orange-800';
            case 'fair':
              return 'bg-yellow-100 text-yellow-800';
            case 'good':
              return 'bg-blue-100 text-blue-800';
            case 'excellent':
              return 'bg-green-100 text-green-800';
            default:
              return 'bg-gray-100 text-gray-800';
          }
        };

        return (
          <Card key={building.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{building.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <MapPin className="h-4 w-4" />
                    {building.address}, {building.city}
                  </CardDescription>
                </div>
                <Badge variant="outline" className={getStatusColor(building.status)}>
                  {building.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <p className="text-sm text-slate-600">Floors</p>
                  <p className="text-2xl font-bold">{building.total_floors}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Rooms</p>
                  <p className="text-2xl font-bold">{rooms.length}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Avg Score</p>
                  <p className="text-2xl font-bold text-blue-600">{avgScore}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Assessed</p>
                  <p className="text-2xl font-bold">{assessments.length}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Built</p>
                  <p className="text-sm font-semibold flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {building.construction_date ? new Date(building.construction_date).getFullYear() : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Room Condition Distribution */}
              <div className="mt-6 pt-6 border-t">
                <p className="text-sm font-semibold mb-3">Room Condition Distribution</p>
                <div className="flex gap-2 flex-wrap">
                  {conditionCounts.excellent > 0 && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Excellent: {conditionCounts.excellent}
                    </Badge>
                  )}
                  {conditionCounts.good > 0 && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      Good: {conditionCounts.good}
                    </Badge>
                  )}
                  {conditionCounts.fair > 0 && (
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                      Fair: {conditionCounts.fair}
                    </Badge>
                  )}
                  {conditionCounts.poor > 0 && (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      Poor: {conditionCounts.poor}
                    </Badge>
                  )}
                  {conditionCounts.critical > 0 && (
                    <Badge variant="secondary" className="bg-red-100 text-red-800">
                      Critical: {conditionCounts.critical}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {buildings.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center h-32 text-slate-600">
            No buildings found. Start by adding a new building.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
