import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { haversineKm, calcScore, isInPoland } from '@/lib/score';

// Zatwierdzenie strzału: serwer sprawdza dane, liczy odległość i punkty
export async function POST(request) {
  const { gameId, lat, lng } = await request.json();

  if (!isInPoland(lat, lng)) {
    return NextResponse.json({ error: 'Nieprawidłowe współrzędne.' }, { status: 400 });
  }

  const { data: game } = await supabase.from('games').select('*').eq('id', gameId).maybeSingle();
  if (!game || game.finished) {
    return NextResponse.json({ error: 'Nie ma takiej gry albo już się skończyła.' }, { status: 400 });
  }

  // Ostatnia runda tej gry (z danymi miasta)
  const { data: rounds } = await supabase
    .from('rounds')
    .select('*, cities(*)')
    .eq('game_id', gameId)
    .order('round_number', { ascending: false })
    .limit(1);
  const round = rounds[0];

  if (round.answered) {
    return NextResponse.json({ error: 'Ta runda została już rozegrana.' }, { status: 400 });
  }

  const city = round.cities;
  const distanceKm = Math.round(haversineKm(lat, lng, city.lat, city.lng));
  const score = calcScore(distanceKm);

  await supabase
    .from('rounds')
    .update({ guess_lat: lat, guess_lng: lng, distance_km: distanceKm, score, answered: true })
    .eq('id', round.id);

  const total = game.total_score + score;
  const finished = round.round_number === 5;
  await supabase.from('games').update({ total_score: total, finished }).eq('id', gameId);

  return NextResponse.json({
    distanceKm,
    score,
    total,
    finished,
    city: { name: city.name, lat: city.lat, lng: city.lng },
  });
}
