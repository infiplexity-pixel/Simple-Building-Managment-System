'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface RoomConditionDashboardProps {
  assessments: any[];
  loading: boolean;
}

const COLORS = {
  excellent: '#22c55e',
  good: '#3b82f6',
  fair: '#eab308',
  poor: '#f97316',
  critical: '#ef4444',
};

export default function RoomConditionDashboard({ assessments, loading }: RoomConditionDashboardProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  // Prepare data for condition distribution
  const conditionCounts = {
    excellent: assessments.filter((a) => a.overall_condition === 'excellent').length,
    good: assessments.filter((a) => a.overall_condition === 'good').length,
    fair: assessments.filter((a) => a.overall_condition === 'fair').length,
    poor: assessments.filter((a) => a.overall_condition === 'poor').length,
    critical: assessments.filter((a) => a.overall_condition === 'critical').length,
  };

  const conditionData = Object.entries(conditionCounts)
    .map(([condition, count]) => ({
      name: condition.charAt(0).toUpperCase() + condition.slice(1),
      value: count,
      fill: COLORS[condition as keyof typeof COLORS],
    }))
    .filter((d) => d.value > 0);

  // Score distribution
  const scoreRanges = {
    '0-2': 0,
    '2-4': 0,
    '4-6': 0,
    '6-8': 0,
    '8-10': 0,
  };

  assessments.forEach((a) => {
    const score = a.overall_score || 0;
    if (score < 2) scoreRanges['0-2']++;
    else if (score < 4) scoreRanges['2-4']++;
    else if (score < 6) scoreRanges['4-6']++;
    else if (score < 8) scoreRanges['6-8']++;
    else scoreRanges['8-10']++;
  });

  const scoreData = Object.entries(scoreRanges).map(([range, count]) => ({
    range,
    count,
  }));

  // Top issues by severity
  const allDetails = assessments.flatMap((a) => a.assessment_details || []);
  const severityData = {
    critical: allDetails.filter((d: any) => d.severity === 'critical').length,
    high: allDetails.filter((d: any) => d.severity === 'high').length,
    medium: allDetails.filter((d: any) => d.severity === 'medium').length,
    low: allDetails.filter((d: any) => d.severity === 'low').length,
  };

  return (
    <div className="space-y-4">
      {/* Condition Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Room Condition Distribution</CardTitle>
          <CardDescription>Overview of all assessed rooms by condition status</CardDescription>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Score Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Assessment Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={scoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Severity Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Issues by Severity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="font-semibold text-red-900">Critical Issues</span>
                <Badge className="bg-red-600">{severityData.critical}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <span className="font-semibold text-orange-900">High Priority</span>
                <Badge className="bg-orange-600">{severityData.high}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="font-semibold text-yellow-900">Medium Priority</span>
                <Badge className="bg-yellow-600">{severityData.medium}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="font-semibold text-blue-900">Low Priority</span>
                <Badge className="bg-blue-600">{severityData.low}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Assessment Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Assessments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 font-semibold">Room</th>
                  <th className="text-left py-2 px-4 font-semibold">Condition</th>
                  <th className="text-left py-2 px-4 font-semibold">Score</th>
                  <th className="text-left py-2 px-4 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {assessments.slice(0, 10).map((assessment) => (
                  <tr key={assessment.id} className="border-b hover:bg-slate-50">
                    <td className="py-2 px-4 font-medium">{assessment.rooms?.room_number || 'N/A'}</td>
                    <td className="py-2 px-4">
                      <Badge className={`bg-${assessment.overall_condition === 'critical' ? 'red' : assessment.overall_condition === 'poor' ? 'orange' : assessment.overall_condition === 'fair' ? 'yellow' : assessment.overall_condition === 'good' ? 'blue' : 'green'}-600`}>
                        {assessment.overall_condition}
                      </Badge>
                    </td>
                    <td className="py-2 px-4 font-semibold">{assessment.overall_score}/10</td>
                    <td className="py-2 px-4 text-slate-600">
                      {assessment.assessment_date
                        ? new Date(assessment.assessment_date).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
