'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, TrendingUp, TrendingDown } from 'lucide-react';

interface AssessmentTimelineProps {
  assessments: any[];
  loading: boolean;
}

export default function AssessmentTimeline({ assessments, loading }: AssessmentTimelineProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  // Sort by date and group by room
  const sortedAssessments = [...assessments].sort(
    (a, b) =>
      new Date(b.assessment_date || 0).getTime() - new Date(a.assessment_date || 0).getTime()
  );

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'fair':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'poor':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getScoreIcon = (score: number) => {
    if (score >= 8) return <TrendingUp className="h-5 w-5 text-green-600" />;
    if (score >= 5) return <span className="text-blue-600">→</span>;
    return <TrendingDown className="h-5 w-5 text-red-600" />;
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Assessment Timeline</CardTitle>
          <CardDescription>Historical tracking of room assessments over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline */}
            <div className="space-y-6">
              {sortedAssessments.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  No assessments recorded yet.
                </div>
              ) : (
                sortedAssessments.map((assessment, index) => {
                  const date = new Date(assessment.assessment_date || new Date());
                  const isLatest = index === 0;

                  return (
                    <div
                      key={assessment.id}
                      className="flex gap-4 relative"
                    >
                      {/* Timeline dot and line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-4 h-4 rounded-full border-2 ${
                            isLatest ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'
                          }`}
                        />
                        {index < sortedAssessments.length - 1 && (
                          <div className="w-0.5 h-20 bg-slate-200 my-2" />
                        )}
                      </div>

                      {/* Content */}
                      <div className={`flex-1 pt-1 pb-4 rounded-lg border p-4 ${
                        isLatest
                          ? 'border-blue-200 bg-blue-50'
                          : 'border-slate-200 bg-slate-50'
                      }`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-slate-600" />
                            <span className="font-semibold text-slate-900">
                              {date.toLocaleDateString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                          <Badge
                            variant="outline"
                            className={getConditionColor(assessment.overall_condition)}
                          >
                            {assessment.overall_condition}
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Room</p>
                              <p className="font-semibold text-slate-900">
                                {assessment.rooms?.room_number || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Health Score</p>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-slate-900">
                                  {assessment.overall_score}/10
                                </p>
                                {getScoreIcon(assessment.overall_score || 0)}
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Building</p>
                              <p className="font-semibold text-slate-900">
                                {assessment.buildings?.name || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Issues Found</p>
                              <p className="font-semibold text-slate-900">
                                {assessment.assessment_details?.length || 0}
                              </p>
                            </div>
                          </div>

                          {assessment.inspector_notes && (
                            <div className="mt-2 pt-2 border-t border-slate-200">
                              <p className="text-xs text-slate-600 font-semibold mb-1">Notes</p>
                              <p className="text-sm text-slate-700">{assessment.inspector_notes}</p>
                            </div>
                          )}

                          {assessment.assessment_details && assessment.assessment_details.length > 0 && (
                            <div className="mt-3 space-y-2">
                              <p className="text-xs font-semibold text-slate-600">Issues:</p>
                              {assessment.assessment_details.map((detail: any, idx: number) => (
                                <div key={idx} className="text-xs bg-white rounded p-2 border border-slate-200">
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="font-medium">{detail.detail_type}</span>
                                    <Badge
                                      variant="outline"
                                      className={`text-xs ${
                                        detail.severity === 'critical'
                                          ? 'bg-red-50 text-red-700 border-red-200'
                                          : detail.severity === 'high'
                                          ? 'bg-orange-50 text-orange-700 border-orange-200'
                                          : detail.severity === 'medium'
                                          ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                          : 'bg-blue-50 text-blue-700 border-blue-200'
                                      }`}
                                    >
                                      {detail.severity}
                                    </Badge>
                                  </div>
                                  <p className="text-slate-700 mt-1">{detail.description}</p>
                                  {detail.estimated_cost && (
                                    <p className="text-slate-600 mt-1">
                                      Est. Cost: ${detail.estimated_cost.toFixed(2)}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
