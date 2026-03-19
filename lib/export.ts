/**
 * Export utilities for generating reports and data exports
 */

interface AssessmentData {
  id: string;
  room: string;
  building: string;
  date: string;
  condition: string;
  score: number;
  findings: number;
  cost: number;
}

/**
 * Generate CSV export of assessment data
 */
export function generateCSV(assessments: AssessmentData[]): string {
  const headers = ['Room', 'Building', 'Assessment Date', 'Condition', 'Score', 'Findings', 'Est. Cost'];
  
  const rows = assessments.map(a => [
    a.room,
    a.building,
    a.date,
    a.condition,
    a.score.toString(),
    a.findings.toString(),
    a.cost.toFixed(2),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}

/**
 * Download CSV file
 */
export function downloadCSV(csv: string, filename: string = 'assessment-data.csv') {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generate summary statistics
 */
export function generateSummaryStats(assessments: any[]) {
  const totalAssessments = assessments.length;
  const avgScore = totalAssessments > 0 
    ? assessments.reduce((sum, a) => sum + (a.overall_score || 0), 0) / totalAssessments
    : 0;
  
  const conditionCounts = {
    excellent: assessments.filter(a => a.overall_condition === 'excellent').length,
    good: assessments.filter(a => a.overall_condition === 'good').length,
    fair: assessments.filter(a => a.overall_condition === 'fair').length,
    poor: assessments.filter(a => a.overall_condition === 'poor').length,
    critical: assessments.filter(a => a.overall_condition === 'critical').length,
  };

  const totalCost = assessments.reduce((sum, a) => {
    const details = a.assessment_details || [];
    return sum + details.reduce((s: number, d: any) => s + (d.estimated_cost || 0), 0);
  }, 0);

  return {
    totalAssessments,
    avgScore: avgScore.toFixed(1),
    conditionCounts,
    totalCost: totalCost.toFixed(2),
    criticalIssuesCount: conditionCounts.critical,
  };
}

/**
 * Format report data as formatted text
 */
export function formatReportText(buildingData: any[], assessmentData: any[]): string {
  const stats = generateSummaryStats(assessmentData);
  
  let report = `BUILDING MANAGEMENT SYSTEM - ASSESSMENT REPORT\n`;
  report += `${'='.repeat(60)}\n\n`;
  
  report += `EXECUTIVE SUMMARY\n`;
  report += `${'-'.repeat(60)}\n`;
  report += `Total Buildings: ${buildingData.length}\n`;
  report += `Total Assessments: ${stats.totalAssessments}\n`;
  report += `Average Health Score: ${stats.avgScore}/10\n`;
  report += `Total Estimated Repair Cost: $${stats.totalCost}\n`;
  report += `Critical Issues: ${stats.criticalIssuesCount}\n\n`;
  
  report += `CONDITION DISTRIBUTION\n`;
  report += `${'-'.repeat(60)}\n`;
  report += `Excellent: ${stats.conditionCounts.excellent}\n`;
  report += `Good: ${stats.conditionCounts.good}\n`;
  report += `Fair: ${stats.conditionCounts.fair}\n`;
  report += `Poor: ${stats.conditionCounts.poor}\n`;
  report += `Critical: ${stats.conditionCounts.critical}\n\n`;
  
  report += `BUILDING DETAILS\n`;
  report += `${'-'.repeat(60)}\n`;
  buildingData.forEach(building => {
    report += `\n${building.name}\n`;
    report += `Address: ${building.address}, ${building.city}\n`;
    report += `Floors: ${building.total_floors}\n`;
  });
  
  return report;
}

/**
 * Download text report
 */
export function downloadReport(text: string, filename: string = 'assessment-report.txt') {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
