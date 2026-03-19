'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, DollarSign, Wrench } from 'lucide-react';

interface MaintenancePrioritiesProps {
  assessments: any[];
  loading: boolean;
}

export default function MaintenancePriorities({
  assessments,
  loading,
}: MaintenancePrioritiesProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  // Extract and aggregate all maintenance issues
  const allIssues = assessments.flatMap((a) =>
    (a.assessment_details || []).map((detail: any) => ({
      id: `${a.id}-${detail.id}`,
      detailType: detail.detail_type,
      description: detail.description,
      severity: detail.severity,
      location: detail.location_in_room,
      recommendedAction: detail.recommended_action,
      estimatedCost: detail.estimated_cost || 0,
      room: a.rooms?.room_number || 'N/A',
      building: a.buildings?.name || 'N/A',
      assessmentDate: a.assessment_date,
    }))
  );

  // Group by severity and sort by cost
  const issuesBySeverity = {
    critical: allIssues.filter((i) => i.severity === 'critical').sort((a, b) => b.estimatedCost - a.estimatedCost),
    high: allIssues.filter((i) => i.severity === 'high').sort((a, b) => b.estimatedCost - a.estimatedCost),
    medium: allIssues.filter((i) => i.severity === 'medium').sort((a, b) => b.estimatedCost - a.estimatedCost),
    low: allIssues.filter((i) => i.severity === 'low').sort((a, b) => b.estimatedCost - a.estimatedCost),
  };

  const totalCost = allIssues.reduce((sum, i) => sum + (i.estimatedCost || 0), 0);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{allIssues.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{issuesBySeverity.critical.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Est. Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-600">${totalCost.toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Immediate Action</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-orange-600">
              ${issuesBySeverity.critical.reduce((sum, i) => sum + (i.estimatedCost || 0), 0).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Critical Issues */}
      {issuesBySeverity.critical.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <CardTitle className="text-red-900">
                Critical Issues ({issuesBySeverity.critical.length})
              </CardTitle>
            </div>
            <CardDescription className="text-red-700">
              These issues require immediate attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {issuesBySeverity.critical.map((issue) => (
                <div
                  key={issue.id}
                  className="border border-red-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-slate-900">{issue.detailType}</h4>
                      <p className="text-sm text-slate-600 mt-1">
                        Building: {issue.building} | Room: {issue.room}
                      </p>
                    </div>
                    <Badge className="bg-red-600">{issue.severity}</Badge>
                  </div>
                  <p className="text-sm text-slate-700 mb-2">{issue.description}</p>
                  <div className="bg-slate-50 rounded p-2 mb-2">
                    <p className="text-xs font-semibold text-slate-600">Recommended Action:</p>
                    <p className="text-sm text-slate-800">{issue.recommendedAction}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600">
                      {issue.location && `Location: ${issue.location}`}
                    </span>
                    <div className="flex items-center gap-1 font-semibold">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span>${issue.estimatedCost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* High Priority Issues */}
      {issuesBySeverity.high.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-orange-900">
                High Priority Issues ({issuesBySeverity.high.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {issuesBySeverity.high.map((issue) => (
                <div key={issue.id} className="border border-orange-200 rounded-lg p-3 bg-white">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="font-semibold text-slate-900">{issue.detailType}</h4>
                    <Badge className="bg-orange-600">{issue.severity}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {issue.building} • Room {issue.room}
                  </p>
                  <p className="text-sm text-slate-700 mt-1">{issue.description}</p>
                  <div className="flex justify-between mt-2 text-xs">
                    <span className="text-slate-600">{issue.recommendedAction}</span>
                    <span className="font-semibold">${issue.estimatedCost.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Table for Medium and Low */}
      {(issuesBySeverity.medium.length > 0 || issuesBySeverity.low.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Medium & Low Priority Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4 font-semibold">Issue</th>
                    <th className="text-left py-2 px-4 font-semibold">Building</th>
                    <th className="text-left py-2 px-4 font-semibold">Severity</th>
                    <th className="text-left py-2 px-4 font-semibold">Est. Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {[...issuesBySeverity.medium, ...issuesBySeverity.low].map((issue) => (
                    <tr key={issue.id} className="border-b hover:bg-slate-50">
                      <td className="py-2 px-4 font-medium">{issue.detailType}</td>
                      <td className="py-2 px-4">{issue.building}</td>
                      <td className="py-2 px-4">
                        <Badge
                          variant="outline"
                          className={getSeverityColor(issue.severity)}
                        >
                          {issue.severity}
                        </Badge>
                      </td>
                      <td className="py-2 px-4 font-semibold">${issue.estimatedCost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {allIssues.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center h-32 text-slate-600">
            No maintenance issues recorded. All properties are in good condition!
          </CardContent>
        </Card>
      )}
    </div>
  );
}
