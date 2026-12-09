create table cities (
  id integer primary key,
  name text not null,
  voivodeship text,
  population integer not null,
  lat double precision not null,
  lng double precision not null
);

create table games (
  id uuid primary key default gen_random_uuid(),
  nick text not null,
  total_score integer not null default 0,
  finished boolean not null default false,
  created_at timestamptz not null default now()
);

create table rounds (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id),
  round_number integer not null,
  city_id integer not null references cities(id),
  guess_lat double precision,
  guess_lng double precision,
  distance_km integer,
  score integer,
  answered boolean not null default false,
  created_at timestamptz not null default now()
);

-- Włączamy RLS bez żadnych polityk: przeglądarka nie ma dostępu do tabel,
-- a serwer (klucz service_role) ma dostęp do wszystkiego.
alter table cities enable row level security;
alter table games enable row level security;
alter table rounds enable row level security;
