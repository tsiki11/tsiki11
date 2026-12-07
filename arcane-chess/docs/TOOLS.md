# Εργαλεία

Εκδόσεις και άδειες: **επαληθευμένες από το npm registry στις 27/11/2026**. Οι ακριβείς εκδόσεις
«κλειδώνονται» στη Φάση 0, αφού επιβεβαιώσουμε ότι συνεργάζονται μεταξύ τους.

## Α. Τι χρειάζεσαι στον υπολογιστή σου

| Εργαλείο | Ρόλος | Κόστος |
|---|---|---|
| **Node.js (LTS)** | Τρέχει τα εργαλεία ανάπτυξης (dev server, tests, build). Πάρε την τρέχουσα LTS από το nodejs.org | Δωρεάν |
| **Git** | Ιστορικό αλλαγών, συγχρονισμός με GitHub | Δωρεάν |
| **VS Code** | Επεξεργασία κώδικα | Δωρεάν |
| **Τα δύο iPhone (Safari)** | Η κύρια πλατφόρμα. Κάθε φάση κλείνει με δοκιμή και στα δύο | — |
| **Chrome/Edge στον υπολογιστή** | Γρήγορες δοκιμές κατά την ανάπτυξη | — |
| **Blender** (προαιρετικό) | Διόρθωση/προετοιμασία 3D μοντέλων, θρυμματισμός μοντέλων (Cell Fracture) | Δωρεάν |
| **Λογαριασμός GitHub** | Υπάρχει ήδη (`tsiki11`)· θα φτιάξεις ένα **private** repo για το παιχνίδι | Δωρεάν |
| **Λογαριασμός Google / Firebase** | Backend για το online, σύνδεση των δύο λογαριασμών, hosting | Δωρεάν (πλάνο Spark) |

## Β. Βιβλιοθήκες κώδικα

| Ρόλος | Εργαλείο | Έκδοση | Άδεια | Γιατί αυτό |
|---|---|---|---|---|
| Γλώσσα | TypeScript | 7.0.2 | Apache-2.0 | Τύποι = λιγότερα bugs, καλύτερη αυτόματη συμπλήρωση |
| Build / dev server | Vite | 8.4.0 | MIT | Άμεσο reload, απλό build για static hosting |
| UI | React + React DOM | 19.3.1 | MIT | Μενού, διάλογοι, HUD |
| 3D μηχανή | three (Three.js) | 0.187.0 | MIT | Το πρότυπο για 3D στο web |
| 3D μέσα σε React | @react-three/fiber | 9.8.2 | MIT | Η σκηνή γράφεται ως components |
| 3D helpers | @react-three/drei | 10.7.9 | MIT | `useGLTF`, `useAnimations`, controls, περιβάλλον |
| State | zustand | 5.1.0 | MIT | Μικρό, απλό store για UI state |
| **Κανόνες σκακιού** | **chess.js** | **1.4.0** | BSD-2-Clause | Όλοι οι κανόνες — επαληθεύτηκαν (βλ. [TEST-PLAN.md](TEST-PLAN.md)) |
| **AI αντίπαλος** | **stockfish** (WASM) | **19.0.1** | **GPL-3.0** | Η ισχυρότερη ανοιχτή μηχανή· `lite-single` = 1,8 MB |
| Timelines animation | gsap | 3.15.1 | «Standard no-charge» (όχι OSI) | Ακολουθίες «πλησίασε → χτύπα → θρυμμάτισε → πάτα» |
| Ήχος | howler | 2.2.4 | MIT | Ήχοι/μουσική σε όλους τους browsers, sprites |
| Unit tests | vitest | 5.1.2 | MIT | Γρήγορα tests για το `core/` |
| E2E tests | @playwright/test | 1.65.1 | Apache-2.0 | Παίζει ολόκληρες παρτίδες μέσα από το UI, σε Chromium **και WebKit** (η μηχανή του Safari) |
| Κονσόλα στο κινητό | eruda | 3.4.3 | MIT | Βλέπεις σφάλματα πάνω στο iPhone χωρίς Mac (`?debug=1`) |
| Ποιότητα κώδικα | eslint 10.15.0 · prettier 3.10.1 | | MIT | Κοινό στυλ, πιάνει λάθη νωρίς |
| Βελτιστοποίηση 3D | @gltf-transform/cli | 4.5.1 | MIT | Συμπίεση μοντέλων (Draco/Meshopt) και textures (KTX2) |
| Physics (μόνο αν χρειαστεί) | @dimforge/rapier3d-compat | 0.21.0 | Apache-2.0 | Ρεαλιστικά θραύσματα — **όχι** στο MVP |
| PWA (Φάση 6) | vite-plugin-pwa | 2.0.0 | MIT | Εγκατάσταση στο κινητό, offline εναντίον AI |
| **Online (Φάση 2)** | **firebase** (Auth + Firestore) | **13.4.0** | Apache-2.0 | Δεν παγώνει από αδράνεια, αυτόματη επανασύνδεση — βλ. [ARCHITECTURE.md](ARCHITECTURE.md) §11 |
| Deploy + τοπικός emulator | firebase-tools (CLI) | 15.38.1 | MIT | Deploy στο Firebase Hosting, δοκιμή των Security Rules τοπικά |

## Γ. Εργαλεία για γραφικά και ήχο (assets)

| Εργαλείο | Τι δίνει | Κατάσταση / προσοχή |
|---|---|---|
| **Higgsfield** (συνδεδεμένο σε αυτό το session) | `generate_image`: concept art για κάθε κομμάτι · `generate_3d`: εικόνα → 3D μοντέλο GLB, με προαιρετικό rigging · βιβλιοθήκη **678 animations** (154 «Fighting», κατηγορία «CastingSpell») · `scene_builder_3d`: Blender στο cloud μέσω Python · `search_sound_effects`: κατάλογος Epidemic Sound · `generate_audio`: μουσική/SFX | Χρεώνει **credits** — το κόστος ανά μοντέλο δεν το έχω ελέγξει (γίνεται με `get_cost` πριν από κάθε παραγωγή). Τα previews των animations που είδα είναι για **ανθρωποειδή (biped)** σκελετό → ο ίππος-άλογο δεν καλύπτεται (λύσεις στο [ASSETS.md](ASSETS.md)). Η άδεια του Epidemic Sound για χρήση **μέσα σε παιχνίδι** πρέπει να ελεγχθεί |
| **Blender** | Μοντελοποίηση, Cell Fracture για θρυμματισμό, export σε glTF | Δωρεάν, καμπύλη εκμάθησης |
| Mixamo (Adobe) | Αυτόματο rigging + animations για ανθρωποειδή | Δωρεάν με λογαριασμό Adobe — δεν επαληθεύτηκε η τρέχουσα διαθεσιμότητα |
| Meshy / Tripo | Εναλλακτικά text/image → 3D | Συνδρομητικά — δεν επαληθεύτηκαν τιμές |
| Poly Haven, ambientCG | HDRI φωτισμός, textures μαρμάρου/πέτρας | CC0 (ελεύθερα) |
| Kenney, Quaternius | Έτοιμα low-poly μοντέλα, ήχοι UI | CC0 |
| Freesound | Ηχητικά εφέ | Ανά ήχο CC0 ή CC-BY (θέλει αναφορά) |

## Δ. Hosting και αυτοματισμοί

| Εργαλείο | Ρόλος |
|---|---|
| **GitHub (private repo)** | Κώδικας + ιστορικό, σε **ξεχωριστό private** repo (το `tsiki11/tsiki11` είναι το profile repo σου) |
| **GitHub Actions** | Σε κάθε push: typecheck + tests (Chromium + WebKit) + build· στο `main`: αυτόματο deploy |
| **Firebase Hosting** | Φιλοξενία της εφαρμογής, στον ίδιο λογαριασμό με τη βάση. Το Stockfish `lite-single` δεν χρειάζεται ειδικά headers (επαληθευμένο). Τα ακριβή δωρεάν όρια του Hosting δεν τα έχω ελέγξει — για 2 χρήστες αναμένεται να αρκούν |
| Cloudflare Pages | Εναλλακτική (δωρεάν, δέχεται private repo, 500 builds/μήνα) |
| ~~GitHub Pages~~ | Απορρίφθηκε: από private repo χρειάζεται πληρωμένο πλάνο GitHub |

## Ε. Τι μπορώ να κάνω εγώ (Claude Code) σε αυτό το cloud session

| Μπορώ | Δεν μπορώ |
|---|---|
| Να γράψω όλο τον κώδικα, tests, CI | Να νιώσω το «παιχνίδισμα» σε 60 fps ή να δοκιμάσω στο κινητό σου |
| Να τρέξω unit, E2E και soak tests σε headless Chromium και να βγάλω screenshots | Να μετρήσω αντιπροσωπευτικά FPS (ο headless browser δεν είναι η GPU σου) |
| Να κάνω commit/push στο GitHub | Να φτιάξω νέο repo — αυτό το κάνεις εσύ με ένα κλικ |
| Να παράγω assets μέσω Higgsfield (**μόνο με έγκρισή σου** για τα credits) | Να ελέγξω νομικά άδειες· σημειώνω τι πρέπει να ελεγχθεί |

## ΣΤ. Κόστος

| Κομμάτι | Κόστος |
|---|---|
| Βιβλιοθήκες, Node, Git, VS Code, Blender | 0 € |
| Hosting (Firebase Hosting) + CI (GitHub Actions, private repo) | 0 € αναμενόμενο — τα δωρεάν λεπτά CI για private repos είναι περιορισμένα, αρκούν για αυτό το μέγεθος (ανεπιβεβαίωτο) |
| Online (Firebase Spark: Auth + Firestore) | 0 € — δωρεάν όρια Firestore 20.000 εγγραφές / 50.000 αναγνώσεις την ημέρα· μια παρτίδα χρειάζεται μερικές εκατοντάδες |
| Ειδοποιήσεις «σειρά σου» (Φάση 6) | 0 € αναμενόμενο, αλλά Cloud Functions θέλουν πλάνο Blaze **με κάρτα**· εναλλακτικά δωρεάν Cloudflare Worker |
| 3D μοντέλα/ήχοι από Higgsfield | Credits — άγνωστο ποσό μέχρι το `get_cost`· εναλλακτικά CC0 assets για 0 € |
