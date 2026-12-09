import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic'; // ranking ma być zawsze aktualny

export async function GET() {
  const { data } = await supabase
    .from('games')
    .select('nick, total_score')
    .eq('finished', true)
    .order('total_score', { ascending: false })
    .limit(20);
  return NextResponse.json(data);
}
