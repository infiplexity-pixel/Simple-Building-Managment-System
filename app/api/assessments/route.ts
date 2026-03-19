import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const buildingId = searchParams.get('buildingId');
    const roomId = searchParams.get('roomId');
    const limit = searchParams.get('limit') || '50';

    let query = supabase
      .from('room_assessments')
      .select(
        `
        id,
        room_id,
        building_id,
        assessment_date,
        overall_condition,
        overall_score,
        inspector_notes,
        ai_analysis_complete,
        created_at,
        rooms (
          id,
          room_number,
          room_type,
          condition_status
        ),
        buildings (
          id,
          name,
          city
        ),
        assessment_details (
          id,
          detail_type,
          description,
          severity,
          location_in_room,
          recommended_action,
          estimated_cost
        )
      `
      )
      .order('assessment_date', { ascending: false })
      .limit(parseInt(limit));

    if (buildingId) {
      query = query.eq('building_id', buildingId);
    }

    if (roomId) {
      query = query.eq('room_id', roomId);
    }

    const { data: assessments, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(assessments || []);
  } catch (error) {
    console.error('Error fetching assessments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch assessments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      room_id,
      building_id,
      overall_condition,
      overall_score,
      inspector_notes,
      assessment_date,
      ai_analysis_complete,
      video_url,
    } = body;

    if (!room_id || !overall_condition || overall_score === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const { data: assessment, error } = await supabase
      .from('room_assessments')
      .insert([
        {
          room_id,
          building_id,
          overall_condition,
          overall_score,
          inspector_notes,
          assessment_date: assessment_date || new Date().toISOString().split('T')[0],
          ai_analysis_complete: ai_analysis_complete || false,
          video_url,
        },
      ])
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(assessment?.[0], { status: 201 });
  } catch (error) {
    console.error('Error creating assessment:', error);
    return NextResponse.json(
      { error: 'Failed to create assessment' },
      { status: 500 }
    );
  }
}
