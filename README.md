# Othello

Othello i 3D, mot datorn eller mot en polare via en inbjudningslänk. Andra kan titta på.

## Köra på Render
Web Service, Language Node, Build Command `npm install`, Start Command `npm start`. Inga miljövariabler behövs.

## Köra på egen dator
`npm install` och `npm start`, öppna sedan http://localhost:3000

## Ändra i spelet
Klientkoden ligger i `src/`, reglerna i `server/othello.js`, bordet i `server/room.js` och datormotståndaren i `src/engine.js`. Efter en ändring: `npm install --include=dev` och `npm run bundle`. Tester: `npm test`.

## Tack till
- Figurer och rörelser: Microsoft Rocketbox (MIT), se `LICENS-Rocketbox.txt`
- 3D-motor: three.js (MIT)
- Möbler, växter och ytmaterial: Poly Haven (CC0)
- Typsnitt: Bricolage Grotesque (SIL Open Font License)
