// Builds src/data/cities.json from the city-timezones dataset (MIT).
// Each row: [name, province, countryCode, latitude, longitude, ianaTimeZone, population]
const fs = require('fs');
const path = require('path');
const { cityMapping } = require('city-timezones');

const seen = new Set();
const rows = cityMapping
  .filter((c) => c.timezone && Number.isFinite(c.lng))
  .sort((a, b) => b.pop - a.pop)
  .filter((c) => {
    const key = `${c.city}|${c.province}|${c.iso2}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  })
  .map((c) => [c.city, c.province || '', c.iso2 || '', +c.lat.toFixed(3), +c.lng.toFixed(3), c.timezone, Math.round(c.pop)]);

const out = path.join(__dirname, '../src/data/cities.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(rows));
console.log(`wrote ${rows.length} cities, ${fs.statSync(out).size} bytes`);
