import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Rozpoczęcie gry: zapisuje grę i losuje pierwsze miasto
export async function POST(request) {
  const body = await request.json();
  const nick = typeof body.nick === 'string' ? body.nick.trim() : '';
  if (nick.length < 2 || nick.length > 20) {
    return NextResponse.json({ error: 'Nick musi mieć od 2 do 20 znaków.' }, { status: 400 });
  }

  const { data: game } = await supabase.from('games').insert({ nick }).select().single();

  // Miast jest niewiele (ok. 100), więc pobieramy wszystkie i losujemy w JavaScript
  const { data: cities } = await supabase.from('cities').select('id, name');
  const city = cities[Math.floor(Math.random() * cities.length)];

  await supabase.from('rounds').insert({ game_id: game.id, round_number: 1, city_id: city.id });

  // Przeglądarka dostaje tylko id gry i nazwę miasta, bez współrzędnych
  return NextResponse.json({ gameId: game.id, round: 1, cityName: city.name });
}
