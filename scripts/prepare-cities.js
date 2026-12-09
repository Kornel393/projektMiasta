// Użycie: node scripts/prepare-cities.js cities15000.txt admin1CodesASCII.txt
// Tworzy cities.csv do importu w Supabase (Table Editor -> cities -> Import data from CSV)
const fs = require('fs');
const [citiesFile, adminFile] = process.argv.slice(2);
const admin = {};
for (const l of fs.readFileSync(adminFile, 'utf8').split('\n')) {
  const [code, name] = l.split('\t');
  if (code && code.startsWith('PL.')) admin[code] = name;
}
const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
const rows = ['id,name,voivodeship,population,lat,lng'];
for (const l of fs.readFileSync(citiesFile, 'utf8').split('\n')) {
  const c = l.split('\t');
  if (c.length < 15) continue;
  // 0 id, 1 name, 4 lat, 5 lng, 7 feature_code, 8 country, 10 admin1, 14 population
  if (c[8] !== 'PL' || Number(c[14]) < 40000 || c[7] === 'PPLX') continue;
  const voiv = admin['PL.' + c[10]];
  if (!voiv) console.warn('Brak województwa dla', c[1]);
  rows.push([c[0], q(c[1]), q(voiv || ''), c[14], c[4], c[5]].join(','));
}
fs.writeFileSync('cities.csv', rows.join('\n'));
console.log('Zapisano cities.csv, miast:', rows.length - 1);
