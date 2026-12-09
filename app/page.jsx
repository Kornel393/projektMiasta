'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Leaflet nie działa na serwerze, więc ładujemy mapę tylko w przeglądarce
const LeafletMap = dynamic(() => import('./LeafletMap'), { ssr: false });

// Wysyła zapytanie do naszego API (GET bez body, POST z body)
async function api(url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!text) throw new Error('Serwer zwrócił błąd (sprawdź terminal), status ' + res.status);
  const data = JSON.parse(text);
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function Home() {
  const [screen, setScreen] = useState('start'); // 'start', 'game' albo 'end'
  const [nick, setNick] = useState('');
  const [gameId, setGameId] = useState(null);
  const [round, setRound] = useState(1);
  const [cityName, setCityName] = useState('');
  const [total, setTotal] = useState(0);
  const [pick, setPick] = useState(null);     // miejsce kliknięte na mapie
  const [result, setResult] = useState(null); // wynik po zatwierdzeniu
  const [ranking, setRanking] = useState([]);
  const [error, setError] = useState('');

  // Pobieramy ranking, gdy pokazujemy ekran startowy lub końcowy
  useEffect(() => {
  if (screen !== 'game') {
    api('/api/ranking')
      .then(setRanking)
      .catch((e) => setError(e.message));
  }
}, [screen]);

  async function startGame() {
    try {
      setError('');
      const data = await api('/api/start', { nick });
      setGameId(data.gameId);
      setRound(data.round);
      setCityName(data.cityName);
      setTotal(0);
      setPick(null);
      setResult(null);
      setScreen('game');
    } catch (e) {
      setError(e.message);
    }
  }

  async function confirmGuess() {
    try {
      setError('');
      const data = await api('/api/guess', { gameId, lat: pick.lat, lng: pick.lng });
      setResult(data);
      setTotal(data.total);
    } catch (e) {
      setError(e.message);
    }
  }

  async function nextCity() {
    if (result.finished) {
      setScreen('end');
      return;
    }
    try {
      setError('');
      const data = await api('/api/next', { gameId });
      setRound(data.round);
      setCityName(data.cityName);
      setPick(null);
      setResult(null);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <main>
      <h1>Zgadnij, gdzie jest miasto</h1>
      {error && <p className="error">{error}</p>}

      {screen === 'start' && (
        <div className="card">
          <input value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Twój nick" maxLength={20} />
          <button onClick={startGame}>Zacznij grę</button>
        </div>
      )}

      {screen === 'game' && (
        <div>
          <p className="city">{cityName}</p>
          <p>Runda {round}/5 · Suma punktów: {total}</p>
          <LeafletMap guess={pick} target={result && result.city} disabled={result !== null} onPick={setPick} />
          {result === null && (
            <button onClick={confirmGuess} disabled={pick === null}>Zatwierdź</button>
          )}
          {result !== null && (
            <div className="card">
              <p>Odległość: {result.distanceKm} km, punkty: {result.score}</p>
              <button onClick={nextCity}>{result.finished ? 'Podsumowanie' : 'Następne miasto'}</button>
            </div>
          )}
        </div>
      )}

      {screen === 'end' && (
        <div className="card">
          <h2>Koniec gry</h2>
          <p>{nick}, Twój wynik: {total} pkt</p>
          <button onClick={() => setScreen('start')}>Zagraj jeszcze raz</button>
        </div>
      )}

      {screen !== 'game' && (
        <div className="card">
          <h2>Ranking – 20 najlepszych gier</h2>
          <ol>
            {ranking.map((r, i) => (
              <li key={i}>{r.nick} – {r.total_score} pkt</li>
            ))}
          </ol>
        </div>
      )}
    </main>
  );
}
