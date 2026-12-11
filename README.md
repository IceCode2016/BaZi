# BaZi

A cross-platform (Android and iPhone) app for BaZi (Four Pillars of Destiny, 八字) and WuXing (Five Elements, 五行), built with React Native and Expo. Aimed at people new to BaZi, in English, Simplified Chinese and Traditional Chinese.

## Getting started

```bash
npm install
npm test          # calculation engine tests
npm run typecheck
npx expo start    # then scan the QR code with Expo Go on your phone
```

## Project layout

- `src/app/` screens (Expo Router): home list, new chart form, chart view, settings
- `src/engine/` BaZi calculations, no UI code, fully unit tested
- `src/i18n/` English, Simplified Chinese and Traditional Chinese text. `zhHant.ts` is generated from `zhHans.ts` with `npm run build:zh-hant`, then reviewed by hand
- `src/data/cities.json` about 7,300 cities with time zone and longitude, built with `npm run build:cities`
- `src/storage/` saved charts, stored only on the phone

## Calculation engine (`src/engine`)

`computeChart(input)` returns the four pillars, hidden stems, Ten Gods, NaYin, Five Elements balance and luck pillars.

- **Year and month pillars** change at the solar terms (Lichun 立春 and each 节). The birth instant is converted to UTC and compared against solar-term times, so births anywhere in the world are handled correctly.
- **Day and hour pillars** use true solar time (真太阳时) at the birthplace by default: longitude correction plus the equation of time. This can be turned off.
- **Time zones** come from the IANA database through `Intl`, so daylight saving time and historical changes (for example China's DST in 1986 to 1991) are applied.
- **Zi hour**: by default the day changes at 23:00 (早子时 / 晚子时 counted as the next day). It can be set to midnight instead.
- **Unknown birth hour** gives a three-pillar chart.
- **Five Elements balance** weights visible stems at 1, hidden stems at 1 / 0.7+0.3 / 0.6+0.3+0.1, and the month branch at 1.5×. The strong/weak Day Master read is a simplified rule meant for beginners.

Solar terms and the sexagenary calendar come from [lunar-javascript](https://github.com/6tail/lunar-javascript).
