import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Następna runda: losuje miasto, które jeszcze nie padło w tej grze
export async function POST(request) {
  const { gameId } = await request.json();

  const { data: game } = await supabase.from('games').select('*').eq('id', gameId).maybeSingle();
  if (!game || game.finished) {
    return NextResponse.json({ error: 'Nie ma takiej gry albo już się skończyła.' }, { status: 400 });
  }

  const { data: rounds } = await supabase
    .from('rounds').select('*').eq('game_id', gameId).order('round_number');
  const last = rounds[rounds.length - 1];

  // Nie wolno pominąć rundy ani zrobić więcej niż 5
  if (!last.answered || rounds.length >= 5) {
    return NextResponse.json({ error: 'Nie można teraz rozpocząć nowej rundy.' }, { status: 400 });
  }

  const usedIds = rounds.map((r) => r.city_id);
  const { data: cities } = await supabase.from('cities').select('id, name');
  const freeCities = cities.filter((c) => !usedIds.includes(c.id));
  const city = freeCities[Math.floor(Math.random() * freeCities.length)];

  const number = rounds.length + 1;
  await supabase.from('rounds').insert({ game_id: gameId, round_number: number, city_id: city.id });

  return NextResponse.json({ round: number, cityName: city.name });
}
