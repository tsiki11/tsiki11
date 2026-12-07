# Arcane Chess (τίτλος εργασίας)

Σκάκι στον browser όπου τα κομμάτια είναι ζωντανά πέτρινα αγάλματα: κινούνται και **μάχονται**
όταν γίνεται αιχμαλωσία. Όλοι οι επίσημοι κανόνες, εναντίον AI ή εναντίον δεύτερου παίκτη.

**Κατάσταση:** σχεδιασμός ολοκληρώθηκε · τα βασικά εργαλεία (κανόνες + AI) επαληθεύτηκαν με
spikes · επόμενο βήμα: Φάση 0.

**Αποφάσεις (7/12/2026):** δύο iPhone σε διαφορετικά μέρη (online = κύριο mode) · ιδιωτική χρήση ·
Firebase για backend και hosting · private repo.

| Έγγραφο | Περιεχόμενο |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Επίπεδα, ροή κίνησης, state machine, interfaces, AI, online, δομή φακέλων |
| [docs/TOOLS.md](docs/TOOLS.md) | Όλα τα εργαλεία με επαληθευμένες εκδόσεις, άδειες, κόστος |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Φάσεις 0–6 με κριτήρια επιτυχίας |
| [docs/TEST-PLAN.md](docs/TEST-PLAN.md) | 20 επαληθευμένες θέσεις για όλους τους ειδικούς κανόνες + στρατηγική tests |
| [docs/ASSETS.md](docs/ASSETS.md) | Καλλιτεχνική κατεύθυνση, λίστα μοντέλων, προδιαγραφές, pipeline, ήχοι |
| [docs/RISKS.md](docs/RISKS.md) | Κρίσιμα σημεία που δεν είχαν αναφερθεί (πνευματικά δικαιώματα, άδειες, κινητά…) |
| [CLAUDE.md](CLAUDE.md) | Κανόνες για όποιο AI session δουλεύει στο project |
| [spikes/](spikes) | Scripts που επαληθεύουν chess.js και Stockfish |

## Stack με μια ματιά

TypeScript · Vite · React · Three.js (React Three Fiber) · chess.js · Stockfish 19 (WASM, Web Worker)
· GSAP · Howler · Firebase (Auth, Firestore, Hosting) · Vitest · Playwright (Chromium + WebKit) · GitHub Actions
