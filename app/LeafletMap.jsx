'use client';
import { MapContainer, TileLayer, CircleMarker, Polyline, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const BOUNDS = [[48.9, 13.9], [55.0, 24.3]]; // granice Polski

// Pomocniczy komponent: reaguje na kliknięcie w mapę
function ClickHandler({ onPick, disabled }) {
  useMapEvents({
    click(e) {
      if (!disabled) onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function LeafletMap({ guess, target, disabled, onPick }) {
  return (
    <MapContainer
      center={[52.1, 19.4]}
      zoom={6}
      minZoom={5}
      maxBounds={BOUNDS}
      style={{ height: '60vh', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap, &copy; CARTO"
      />
      <ClickHandler onPick={onPick} disabled={disabled} />

      {/* Niebieski punkt = Twój strzał */}
      {guess && <CircleMarker center={[guess.lat, guess.lng]} radius={8} pathOptions={{ color: 'blue' }} />}

      {/* Po zatwierdzeniu: czerwony punkt = prawdziwe miasto i linia do strzału */}
      {target && guess && (
        <>
          <CircleMarker center={[target.lat, target.lng]} radius={8} pathOptions={{ color: 'red' }} />
          <Polyline positions={[[guess.lat, guess.lng], [target.lat, target.lng]]} />
        </>
      )}
    </MapContainer>
  );
}
