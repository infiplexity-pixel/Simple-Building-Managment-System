import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET() {
  try {
    const { data: buildings, error } = await supabase
      .from('buildings')
      .select(
        `
        id,
        name,
        address,
        city,
        postal_code,
        country,
        total_floors,
        construction_date,
        status,
        created_at,
        floors (
          id,
          floor_number,
          building_id,
          rooms (
            id,
            room_number,
            room_type,
            area_sqft,
            condition_status
          )
        )
      `
      )
      .order('name');

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(buildings || []);
  } catch (error) {
    console.error('Error fetching buildings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch buildings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, address, city, postal_code, country, total_floors, construction_date, status } = body;

    if (!name || !address || !city) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const { data: building, error } = await supabase
      .from('buildings')
      .insert([
        {
          name,
          address,
          city,
          postal_code,
          country,
          total_floors: total_floors || 1,
          construction_date,
          status: status || 'active',
        },
      ])
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(building?.[0], { status: 201 });
  } catch (error) {
    console.error('Error creating building:', error);
    return NextResponse.json(
      { error: 'Failed to create building' },
      { status: 500 }
    );
  }
}
