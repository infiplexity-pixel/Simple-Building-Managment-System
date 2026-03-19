import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET() {
  try {
    // Get buildings count
    const { data: buildings } = await supabase
      .from('buildings')
      .select('id')
      .eq('status', 'active');

    // Get rooms count
    const { data: rooms } = await supabase
      .from('rooms')
      .select('id');

    // Get assessments count
    const { data: assessments } = await supabase
      .from('room_assessments')
      .select('id');

    // Get condition distribution
    const { data: conditionDistribution } = await supabase
      .from('rooms')
      .select('condition_status')
      .then((result) => {
        if (result.data) {
          const distribution = {
            excellent: result.data.filter((r: any) => r.condition_status === 'excellent').length,
            good: result.data.filter((r: any) => r.condition_status === 'good').length,
            fair: result.data.filter((r: any) => r.condition_status === 'fair').length,
            poor: result.data.filter((r: any) => r.condition_status === 'poor').length,
            critical: result.data.filter((r: any) => r.condition_status === 'critical').length,
          };
          return { data: distribution };
        }
        return result;
      });

    // Get critical issues count
    const { data: criticalIssues } = await supabase
      .from('assessment_details')
      .select('id')
      .eq('severity', 'critical');

    // Get average health score
    const { data: avgScore } = await supabase
      .from('room_assessments')
      .select('overall_score')
      .then((result) => {
        if (result.data && result.data.length > 0) {
          const avg =
            result.data.reduce((sum: number, a: any) => sum + (a.overall_score || 0), 0) /
            result.data.length;
          return { data: avg.toFixed(1) };
        }
        return { data: 0 };
      });

    return NextResponse.json({
      totalBuildings: buildings?.length || 0,
      totalRooms: rooms?.length || 0,
      totalAssessments: assessments?.length || 0,
      criticalIssues: criticalIssues?.length || 0,
      averageHealthScore: avgScore?.data || 0,
      conditionDistribution: conditionDistribution?.data || {
        excellent: 0,
        good: 0,
        fair: 0,
        poor: 0,
        critical: 0,
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
