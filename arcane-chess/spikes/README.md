# Spikes — επαλήθευση εργαλείων

Μικρά scripts που αποδεικνύουν ότι οι δύο κρίσιμες βιβλιοθήκες κάνουν ό,τι χρειαζόμαστε,
**πριν** χτίσουμε από πάνω τους.

```bash
cd arcane-chess/spikes
npm install
npm run rules   # chess.js: en passant, ροκέ, προαγωγή, ματ, πατ, όλες οι ισοπαλίες, pin, διπλό σαχ, PGN
npm run ai      # Stockfish 19 lite-single: φόρτωση, επίπεδα δυσκολίας, βρίσκει ματ σε 1
```

Αποτελέσματα στο session της 27/11/2026 (Node 22):

- `rules`: όλες οι περιπτώσεις έδωσαν το αναμενόμενο αποτέλεσμα (βλ. `docs/TEST-PLAN.md`).
- `ai`: φόρτωση ~120–150 ms · `Skill Level` 0–20 · `UCI_Elo` 1320–3190 · Threads max 1 (single-threaded)
  · βρήκε το ματ σε 1 (`f3f7`).
- Browser: το `stockfish-19-lite-single.js` τρέχει ως Web Worker σε headless Chromium με
  `crossOriginIsolated = false` και απάντησε σε ~650 ms (`go movetime 500`) — άρα δεν χρειάζονται
  ειδικά headers στο hosting.
