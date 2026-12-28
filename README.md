# BaZi

A cross-platform (Android and iPhone) app for BaZi (Four Pillars of Destiny, 八字) and WuXing (Five Elements, 五行), built with React Native and Expo. Aimed at people new to BaZi, in English, Simplified Chinese and Traditional Chinese.

## Getting started

The app needs the server running, so use two terminal windows. Node.js 22.18 or newer is required.

```bash
# Window 1: the server
cd server
npm install       # first time only
npm start

# Window 2: the app
npm install       # first time only
npx expo start    # then scan the QR code with Expo Go on your phone
```

The phone and the computer must be on the same Wi-Fi. If the app says it cannot reach the server, allow Node.js through the Windows firewall for private networks.

Checks: `npm test` and `npm run typecheck`, both here and in `server/`.

## Project layout

- `src/app/` screens (Expo Router): welcome (register and log in), birth details, my reading, charts for other people, settings
- `src/account/` talks to the server and remembers who is signed in
- `server/` accounts and birth info
- `src/engine/` BaZi calculations, no UI code, fully unit tested
- `src/i18n/` English, Simplified Chinese and Traditional Chinese text. `zhHant.ts` is generated from `zhHans.ts` with `npm run build:zh-hant`, then reviewed by hand
- `src/data/cities.json` about 7,300 cities with time zone and longitude, built with `npm run build:cities`
- `src/storage/` charts for other people, stored only on the phone

## Server (`server/`)

A small [Fastify](https://fastify.dev) server with a SQLite database in one file, `server/data/bazi.db`. It stores each username, a scrypt hash of the password, and the birth info. The phone does the BaZi calculation, so a reading still opens offline.

| Request | Purpose |
| --- | --- |
| `POST /register`, `POST /login` | Return a sign-in token, valid for 90 days |
| `POST /logout` | Ends that sign-in |
| `GET /me`, `PUT /me/birth` | Read the account, save birth info |
| `POST /me/delete` | Deletes the account after checking the password |

Settings (environment variables): `PORT` (3000), `DATABASE_FILE`, and `TRUST_PROXY=1` when hosted behind a proxy. A published app must be built with `EXPO_PUBLIC_API_URL` set to the server's `https://` address.

## Calculation engine (`src/engine`)

`computeChart(input)` returns the four pillars, hidden stems, Ten Gods, NaYin, Five Elements balance and luck pillars.

- **Year and month pillars** change at the solar terms (Lichun 立春 and each 节). The birth instant is converted to UTC and compared against solar-term times, so births anywhere in the world are handled correctly.
- **Day and hour pillars** use true solar time (真太阳时) at the birthplace by default: longitude correction plus the equation of time. This can be turned off.
- **Time zones** come from the IANA database through `Intl`, so daylight saving time and historical changes (for example China's DST in 1986 to 1991) are applied.
- **Zi hour**: by default the day changes at 23:00 (早子时 / 晚子时 counted as the next day). It can be set to midnight instead.
- **Unknown birth hour** gives a three-pillar chart.
- **Five Elements balance** weights visible stems at 1, hidden stems at 1 / 0.7+0.3 / 0.6+0.3+0.1, and the month branch at 1.5×. The strong/weak Day Master read is a simplified rule meant for beginners.
- **Ten Gods distribution** uses the same weights as the elements and leaves out the Day Master itself.
- **Lucky color and direction** follow the scarcest of the helpful elements, or the scarcest element overall when the chart is balanced.

Solar terms and the sexagenary calendar come from [lunar-javascript](https://github.com/6tail/lunar-javascript).
