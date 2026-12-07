# Αρχιτεκτονική — Arcane Chess

> «Arcane Chess» είναι **προσωρινός τίτλος εργασίας**. Δες [RISKS.md](RISKS.md) §1 για το γιατί δεν
> χρησιμοποιούμε ονόματα/σύμβολα του Harry Potter.

## 1. Στόχος, χρήστες, πρόβλημα

| | |
|---|---|
| **Χρήστες** | Ο Δημήτρης και η κοπέλα του — casual παίκτες, σε laptop και κινητό |
| **Πρόβλημα** | Σκάκι με **όλους** τους επίσημους κανόνες, όπου τα πιόνια είναι «ζωντανά» αγάλματα που κινούνται και **μάχονται** όταν γίνεται αιχμαλωσία (capture) |
| **Modes** | (1) **Online ανάμεσα σε δύο iPhone — το κύριο mode** (ζωντανά ή ασύγχρονα) · (2) Εναντίον AI με επίπεδα δυσκολίας · (3) 2 παίκτες στην ίδια συσκευή — μόνο για ανάπτυξη/tests |
| **Πλατφόρμα** | Web app, με **κύριο στόχο το Safari του iPhone**· εγκαθίσταται στην οθόνη Αφετηρίας και ανοίγει σε πλήρη οθόνη |
| **Πρόσβαση** | **Ιδιωτικό:** μόνο δύο λογαριασμοί μπορούν να διαβάσουν ή να παίξουν παρτίδες |

**Αποφάσεις χρήστη (7/12/2026):** διαφορετικές συσκευές · και οι δύο iPhone · ιδιωτική χρήση.
Συνέπειες: online νωρίς στο roadmap, Firebase για backend + hosting, private repo,
ειδική ενότητα για iPhone (§16).

## 2. Η βασική αρχή: «η λογική αποφασίζει, το animation ακολουθεί»

Το συχνότερο σφάλμα σε τέτοια παιχνίδια είναι να μπλέκεται η λογική του σκακιού με τα γραφικά
(π.χ. το animation να «αποφασίζει» πού βρίσκεται ένα πιόνι). Τότε προκύπτουν ασυμφωνίες
(desync): στην οθόνη φαίνεται κάτι διαφορετικό από την πραγματική κατάσταση.

Γι' αυτό:

1. **Μία πηγή αλήθειας (single source of truth):** η κατάσταση του παιχνιδιού ζει **μόνο** στο
   `RulesEngine` (chess.js). Τίποτα στα γραφικά δεν αλλάζει την κατάσταση.
2. Κάθε κίνηση **επικυρώνεται πρώτα** από τους κανόνες και μετατρέπεται σε ένα περιγραφικό
   γεγονός (`BoardEvent`).
3. Το `AnimationDirector` απλώς **αναπαράγει** το γεγονός. Αν κάτι πάει στραβά στα γραφικά, το
   παιχνίδι δεν χαλάει: η σκηνή ξαναχτίζεται από τη θέση FEN.

> **FEN** (Forsyth–Edwards Notation): μία γραμμή κειμένου που περιγράφει πλήρως μια θέση σκακιού,
> π.χ. `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`.
> **PGN** (Portable Game Notation): το πλήρες ιστορικό κινήσεων μιας παρτίδας.

## 3. Επίπεδα (layers)

```mermaid
flowchart TB
  subgraph UI["UI — React DOM overlay"]
    Menu[Menu / Setup]
    HUD[HUD + MoveList]
    Promo[PromotionDialog]
    Settings[Settings]
    Debug[DebugPanel]
  end
  subgraph Scene["Scene — React Three Fiber / Three.js"]
    Input["InputController<br/>raycast → MoveIntent"]
    Director["AnimationDirector<br/>GSAP timelines"]
    Actors[PieceActors]
    VFX["VFX<br/>θρυμματισμός, σωματίδια"]
    Cam[CameraRig]
  end
  subgraph Core["Core — καθαρό TypeScript, χωρίς DOM ή 3D"]
    GC["GameController<br/>state machine"]
    Rules["RulesEngine<br/>chess.js"]
    Mapper["mapMoveToEvent"]
    Reg[PieceRegistry]
  end
  subgraph Players["Players"]
    LH[LocalHumanPlayer]
    AIP[AIPlayer]
    RP[RemotePlayer]
  end
  SF[["Stockfish WASM<br/>Web Worker"]]
  Net[("Firestore<br/>online, Φάση 2")]
  Save[("localStorage<br/>autosave")]
  Audio["AudioManager<br/>Howler"]

  Input -->|MoveIntent| LH
  Promo -->|επιλογή κομματιού| LH
  LH --> GC
  AIP <-->|UCI| SF
  AIP --> GC
  RP <--> Net
  RP --> GC
  GC --> Rules
  Rules --> Mapper
  Mapper -->|BoardEvent| GC
  GC --> Reg
  GC -->|BoardEvent| Director
  Director --> Actors & VFX & Cam & Audio
  GC --> Save
  GC -->|state| UI
```

| Επίπεδο | Ευθύνη | Τι **δεν** κάνει |
|---|---|---|
| **Core** | Κανόνες, σειρά, τέλος παρτίδας, ιστορικό, undo, μετατροπή κίνησης σε `BoardEvent` | Δεν ξέρει τίποτα για React, Three.js, ήχο |
| **Players** | Παράγουν την επόμενη κίνηση: από κλικ, από Stockfish ή από το δίκτυο | Δεν αλλάζουν την κατάσταση· μόνο προτείνουν `MoveIntent` |
| **Scene** | 3D σκηνή, επιλογή τετραγώνων με raycast, animations, εφέ, κάμερα | Δεν αποφασίζει τι είναι νόμιμο |
| **UI** | Μενού, ρυθμίσεις, λίστα κινήσεων, διάλογος προαγωγής, οθόνη τέλους | Δεν κρατά δική της «αλήθεια» για τη θέση |

Γιατί αυτός ο διαχωρισμός: το **Core** μπορεί να ελεγχθεί 100% με γρήγορα unit tests χωρίς
browser. Αν οι κανόνες είναι σωστοί και το `BoardEvent` σωστό, τα γραφικά δεν μπορούν να
«σπάσουν» το σκάκι.

## 4. Ροή μιας κίνησης

```mermaid
sequenceDiagram
  actor P as Παίκτης
  participant In as InputController
  participant GC as GameController
  participant R as RulesEngine
  participant D as AnimationDirector
  participant AI as AIPlayer + Stockfish
  P->>In: tap στο πιόνι e2
  In->>GC: select(e2)
  GC->>R: legalMoves(e2)
  R-->>In: e3, e4 → highlight
  P->>In: tap στο e4
  In->>GC: MoveIntent(e2 → e4)
  GC->>R: apply(intent)
  R-->>GC: Move ή σφάλμα αν είναι παράνομη
  GC->>GC: BoardEvent + autosave + phase = ANIMATING
  par το AI σκέφτεται ενώ παίζει το animation
    GC->>AI: requestMove(fen)
  and
    GC->>D: play(BoardEvent)
    D-->>GC: τέλος animation
  end
  GC->>GC: assertSync(registry, board)
  AI-->>GC: MoveIntent
  GC->>D: play(επόμενο BoardEvent)
```

Σημεία-κλειδιά:

- **Input lock:** όσο `phase = ANIMATING`, τα κλικ αγνοούνται (ή επιταχύνουν/παραλείπουν το animation).
- **Ουρά κινήσεων:** αν το AI απαντήσει πριν τελειώσει το animation, η κίνησή του περιμένει.
- **Autosave πριν το animation:** αν κλείσει ο browser στη μέση, η κίνηση δεν χάνεται.

## 5. State machine

```mermaid
stateDiagram-v2
  [*] --> Menu
  Menu --> Setup: Νέο παιχνίδι
  Menu --> Playing: Συνέχεια από autosave
  Setup --> Playing
  state Playing {
    [*] --> AwaitTurn
    AwaitTurn --> HumanInput: σειρά ανθρώπου
    AwaitTurn --> AIThinking: σειρά AI
    AwaitTurn --> RemoteWait: σειρά αντιπάλου online
    HumanInput --> PromotionChoice: πιόνι στην τελευταία γραμμή
    PromotionChoice --> Animating
    HumanInput --> Animating: έγκυρη κίνηση
    AIThinking --> Animating
    RemoteWait --> Animating
    Animating --> AwaitTurn: η παρτίδα συνεχίζεται
  }
  Playing --> GameOver: ματ, πατ, ισοπαλία, παραίτηση, χρόνος
  Playing --> Paused
  Paused --> Playing
  GameOver --> Setup: Ρεβάνς
  GameOver --> Menu
```

Μια ρητή state machine αποτρέπει κλασικά bugs: διπλό κλικ που στέλνει δύο κινήσεις, το AI να παίζει
ενώ είναι ανοιχτός ο διάλογος προαγωγής, «Νέο παιχνίδι» ενώ το AI ακόμη σκέφτεται, κ.λπ.

## 6. Κύρια interfaces (TypeScript)

```ts
// core/types.ts
type Color = 'w' | 'b';
type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
type Square = string;            // 'a1'..'h8'
type ActorId = string;           // σταθερή ταυτότητα κάθε 3D κομματιού, π.χ. 'w-p-e2'

interface MoveIntent { from: Square; to: Square; promotion?: Exclude<PieceType, 'p' | 'k'> }

type DrawReason = 'stalemate' | 'threefold' | 'fifty-move' | 'insufficient' | 'agreement';

// core/events.ts — ό,τι χρειάζεται το animation, ρητά, χωρίς να «μαντεύει»
interface BoardEvent {
  ply: number;
  san: string;                                   // π.χ. 'exf6', 'O-O', 'axb8=N'
  kind: 'move' | 'capture' | 'castle-k' | 'castle-q'
      | 'en-passant' | 'promotion' | 'promotion-capture';
  mover:     { id: ActorId; type: PieceType; color: Color; from: Square; to: Square };
  capture?:  { id: ActorId; type: PieceType; square: Square }; // ≠ mover.to στο en passant!
  secondary?:{ id: ActorId; from: Square; to: Square };        // ο πύργος στο ροκέ
  promotion?:{ to: PieceType };                                // μεταμόρφωση μετά την άφιξη
  after: { fen: string; check: boolean; checkmate: boolean; draw?: DrawReason };
}

// players/types.ts — ίδιο interface για άνθρωπο, AI και online αντίπαλο
interface PlayerController {
  readonly kind: 'human-local' | 'ai' | 'human-remote';
  requestMove(ctx: { fen: string; signal: AbortSignal }): Promise<MoveIntent>;
  onMoveApplied?(e: BoardEvent): void;           // π.χ. το RemotePlayer στέλνει την κίνηση
  dispose(): void;
}

// scene/director/director.ts
interface AnimationDirector {
  play(e: BoardEvent, opts: { speed: number }): Promise<void>;
  skip(): void;                                  // ολοκληρώνει αμέσως το τρέχον animation
  rebuildFrom(fen: string): void;                // self-healing: ξαναστήνει τη σκηνή από FEN
}
```

Το `AbortSignal` είναι σημαντικό: αν πατηθεί «Undo» ή «Νέο παιχνίδι» ενώ το AI σκέφτεται,
ακυρώνουμε (UCI `stop`) και αγνοούμε την καθυστερημένη απάντηση.

### Ο κεντρικός βρόχος (ψευδοκώδικας)

```ts
while (!rules.isGameOver()) {
  const player = players[rules.turn()];
  const intent = await player.requestMove({ fen: rules.fen(), signal });
  const move   = rules.apply(intent);          // throws αν είναι παράνομη → ξαναρωτάμε
  const event  = mapMoveToEvent(move, registry);
  registry.apply(event);
  persistence.autosave(rules.pgn());
  await director.play(event, { speed: settings.animSpeed });
  if (!registry.matches(rules.board())) director.rebuildFrom(rules.fen());
}
```

## 7. Από κίνηση σε «μάχη» (choreography)

Για να μη χρειαστούν 36 διαφορετικές μάχες (6 τύποι επιτιθέμενου × 6 τύποι θύματος), κάθε
μάχη συντίθεται από **γενικά κομμάτια**: *επίθεση ανά τύπο επιτιθέμενου* + *θάνατος ανά τύπο θύματος*.
Έτσι χρειαζόμαστε 6 + 6 σετ, όχι 36. Ειδικές μονομαχίες (π.χ. βασίλισσα εναντίον βασίλισσας)
μπαίνουν αργότερα ως προαιρετικές εξαιρέσεις.

| `BoardEvent.kind` | Τι πρέπει να δείξει | Παγίδα που λύνει το `BoardEvent` |
|---|---|---|
| `move` | Ολίσθηση/βήματα· ο ίππος **πηδά** πάνω από άλλα κομμάτια | — |
| `capture` | 1) πλησιάζει σε απόσταση κρούσης 2) επίθεση 3) το θύμα θρυμματίζεται + σκόνη + ήχος + κούνημα κάμερας 4) καταλαμβάνει το τετράγωνο | — |
| `en-passant` | Ο επιτιθέμενος πάει **διαγώνια**, χτυπά **πλάγια** το πιόνι δίπλα του | Το θύμα **δεν** είναι στο `to` (επαληθευμένο: `exf6` αιχμαλωτίζει πιόνι στο f5) |
| `castle-k` / `castle-q` | Βασιλιάς και πύργος κινούνται μαζί· ο πύργος «πηδά» | Το chess.js δίνει μόνο την κίνηση του βασιλιά· ο πύργος υπολογίζεται στο `secondary` |
| `promotion` | Το πιόνι φτάνει, λάμψη/ρούνοι, μεταμορφώνεται | Το actor αλλάζει τύπο· χρειάζεται νέο μοντέλο |
| `promotion-capture` | Μάχη και μετά μεταμόρφωση | Και τα δύο παραπάνω μαζί |
| `after.check` | Ο απειλούμενος βασιλιάς λάμπει κόκκινα, ήχος καμπάνας | — |
| `after.checkmate` | Κινηματογραφική κάμερα, ο βασιλιάς γονατίζει/θρυμματίζεται | — |
| `after.draw` | Οι δύο βασιλιάδες υποκλίνονται | — |

**Διάρκειες-στόχοι (υπόθεση, θα ρυθμιστεί στο playtesting):** απλή κίνηση ~0,6–0,9 s, μάχη ~2–3 s.
**Ρύθμιση ταχύτητας** 0,5× / 1× / 2× / «χωρίς animation» και **tap για παράλειψη** — μετά από
20 αιχμαλωσίες η ίδια μάχη κουράζει.

## 8. Ταυτότητα κομματιών & έλεγχος συγχρονισμού

Το chess.js ξέρει «υπάρχει λευκό πιόνι στο e4», όχι «*ποιο* από τα 8 πιόνια είναι». Για animations
χρειαζόμαστε σταθερά 3D actors. Το `PieceRegistry` κρατά `Square → ActorId` και ενημερώνεται από
κάθε `BoardEvent`.

**Sync invariant:** μετά από κάθε animation ελέγχουμε ότι registry και `rules.board()` συμφωνούν
τετράγωνο-προς-τετράγωνο. Αν όχι → `director.rebuildFrom(fen)` και καταγραφή σφάλματος.
Ο ίδιος έλεγχος τρέχει σε αυτοματοποιημένα soak tests (εκατοντάδες παρτίδες AI-εναντίον-AI).

## 9. AI — Stockfish σε Web Worker

- **Μηχανή:** Stockfish 19, έκδοση `lite-single` (~1,8 MB wasm). Επαληθεύτηκε ότι φορτώνει και
  απαντά σε Chromium **χωρίς** ειδικά headers (`crossOriginIsolated = false`) → δουλεύει σε
  οποιοδήποτε static hosting, και στο Firebase Hosting. (Στο Safari θα επιβεβαιωθεί στη Φάση 3.)
- **Web Worker:** η μηχανή τρέχει σε ξεχωριστό thread ώστε το 3D να μην «κολλάει» όσο σκέφτεται.
- **Πρωτόκολλο UCI** (Universal Chess Interface): απλές εντολές κειμένου, π.χ.
  `position fen …` → `go movetime 500` → απάντηση `bestmove e2e4`.
- **Δυσκολία:** επαληθευμένες επιλογές: `Skill Level` 0–20, `UCI_LimitStrength` + `UCI_Elo`
  (**ελάχιστο 1320**). Το 1320 είναι ήδη δυνατό για αρχάριο, οπότε τα εύκολα επίπεδα χρειάζονται
  επιπλέον «ανθρώπινα λάθη» (τυχαία επιλογή ανάμεσα στις top-N κινήσεις με `MultiPV`).

| Επίπεδο | Ρυθμίσεις εκκίνησης (υπόθεση — θα ρυθμιστεί στο playtesting) |
|---|---|
| 1 Μαθητευόμενος | Skill 0, movetime 100 ms, 30% τυχαία κίνηση από τις top-5 |
| 2 Αρχάριος | Skill 3, movetime 200 ms |
| 3 Μέτριος | Skill 8, movetime 400 ms |
| 4 Δυνατός | UCI_LimitStrength, UCI_Elo 1800, movetime 800 ms |
| 5 Αρχιμάγος | Skill 20, movetime 1500 ms |

> Το «AI» εδώ είναι **μηχανή σκακιού**, όχι chatbot. Ένα LLM ως αντίπαλος θα ήταν αργό, θα κόστιζε
> ανά κίνηση και παίζει συχνά παράνομες κινήσεις. Ένα LLM μπορεί αργότερα να προστεθεί μόνο για
> *σχόλια/πειράγματα* — αυτό απαιτεί backend για να μην εκτεθεί το API key.

## 10. Modes παιχνιδιού = συνδυασμοί PlayerController

| Mode | Λευκά | Μαύρα | Επιπλέον |
|---|---|---|---|
| **Online (κύριο)** | `LocalHumanPlayer` | `RemotePlayer` | Ζωντανό ή ασύγχρονο, επανασύνδεση, replay της κίνησης που έγινε όσο έλειπες |
| Εναντίον AI | `LocalHumanPlayer` | `AIPlayer` (ή αντίστροφα) | Undo = αναίρεση 2 ημικινήσεων, δουλεύει offline |
| Hot-seat | `LocalHumanPlayer` | `LocalHumanPlayer` | Μόνο για ανάπτυξη και tests |
| Demo / soak test | `AIPlayer` | `AIPlayer` | Για αυτοματοποιημένα tests |

Επειδή όλα υλοποιούν το ίδιο interface, το `GameController` δεν αλλάζει όταν προστίθεται νέο mode.

## 11. Online (Φάση 2) — απόφαση: Firebase

**Επιλογή:** Firebase Authentication + Cloud Firestore + Firebase Hosting, όλα στο δωρεάν πλάνο Spark.

| Επιλογή | Γιατί όχι / γιατί ναι |
|---|---|
| **Firebase** (επιλέχθηκε) | Δεν «παγώνει» από αδράνεια · το SDK ξανασυνδέεται μόνο του όταν το iPhone επιστρέφει από το background · Auth + βάση + hosting σε έναν λογαριασμό · δωρεάν όρια Firestore (20.000 εγγραφές / 50.000 αναγνώσεις την ημέρα) τεράστια για 2 παίκτες |
| Supabase | Τα δωρεάν projects **παγώνουν** μετά από περίπου μια εβδομάδα χαμηλής δραστηριότητας (επαληθευμένο από την τεκμηρίωσή τους) — για ζευγάρι που παίζει περιστασιακά, αυτό θα σημαίνει «δεν ανοίγει» μετά από διακοπές |
| PeerJS (WebRTC P2P) | Θέλει και τους δύο online ταυτόχρονα, δεν κρατά ιστορικό, και κόβεται όταν το iPhone πάει στο background |
| Δικός μας server | Περιττή συντήρηση για 2 άτομα |

### Μοντέλο δεδομένων

```text
games/{gameId}
  white: uid            black: uid
  moves: ["e2e4", "e7e5", ...]     // UCI, η μόνη «αλήθεια» της παρτίδας
  status: "active" | "finished"
  result?: "1-0" | "0-1" | "1/2-1/2"   reason?: "checkmate" | "resign" | ...
  drawOfferBy?: uid
  updatedAt: timestamp
```

- Κάθε client ξαναπαίζει τη λίστα `moves` στο chess.js → ίδια θέση και στα δύο iPhone.
- Νέα κίνηση = **transaction** που προσθέτει ένα στοιχείο μόνο αν η λίστα έχει το αναμενόμενο μήκος
  (αποτρέπει διπλή αποστολή και «αγώνα» ανάμεσα σε δύο συσκευές).
- **Security Rules:** ανάγνωση/εγγραφή μόνο από τα δύο `uid` της παρτίδας · εγγραφή μόνο από όποιον
  έχει σειρά · η λίστα μόνο μεγαλώνει κατά 1. Οι rules **δεν** ελέγχουν νομιμότητα σκακιού (δεν
  μπορούν)· την ελέγχουν και οι δύο clients — αρκεί για 2 άτομα που εμπιστεύονται ο ένας τον άλλον.
- Τα στοιχεία ρύθμισης του Firebase στον κώδικα είναι **δημόσια by design**· την ασφάλεια τη δίνουν οι rules.

### Ειδοποίηση «σειρά σου» (Φάση 6)

Web Push στο iPhone δουλεύει **μόνο** για εφαρμογή στην οθόνη Αφετηρίας (iOS 16.4+), και η άδεια
ζητείται μετά από tap του χρήστη. Η αποστολή χρειάζεται κώδικα σε server: Cloud Functions (απαιτούν
το πλάνο Blaze με κάρτα, με δωρεάν όρια) **ή** ένα δωρεάν Cloudflare Worker. Υπάρχει αναφορά (όχι
επιβεβαιωμένη) ότι σε iOS 18.4+ οι συνδρομές push μερικές φορές απενεργοποιούνται μόνες τους → θα
δοκιμαστεί στα δικά σας κινητά πριν βασιστούμε σε αυτό.

## 12. Αποθήκευση (persistence)

- **Online παρτίδες:** η αλήθεια είναι στο Firestore· τοπικά κρατάμε μόνο cache.
- **Παρτίδες εναντίον AI:** autosave μετά από κάθε κίνηση (PGN + ρυθμίσεις) στο `localStorage`,
  μέσα σε `try/catch`. Επαληθεύτηκε ότι PGN → φόρτωση δίνει ακριβώς την ίδια θέση.
- **Προσοχή στο Safari:** στη σκέτη καρτέλα του Safari, τα τοπικά δεδομένα ενός site μπορεί να
  σβηστούν αν δεν το επισκεφθείς για 7 ημέρες χρήσης του Safari. Η εφαρμογή στην οθόνη Αφετηρίας
  έχει δικό της μετρητή. Γι' αυτό: **παίζουμε πάντα από το εικονίδιο της οθόνης Αφετηρίας**.
- «Συνέχεια» από το μενού· εξαγωγή/εισαγωγή PGN.
- **WebGL context loss:** τα κινητά «σκοτώνουν» το 3D όταν η εφαρμογή πάει στο background. Ακούμε
  το `webglcontextlost`/`restored` και κάνουμε `rebuildFrom(fen)` — η παρτίδα δεν χάνεται.

## 13. Δομή φακέλων (δημιουργείται στη Φάση 0)

```text
arcane-chess/
├─ CLAUDE.md                 # κανόνες για όποιο AI session δουλεύει στο project
├─ docs/                     # αυτά τα έγγραφα
├─ spikes/                   # scripts που επαλήθευσαν chess.js & Stockfish
├─ firebase.json             # hosting + emulators
├─ firestore.rules           # ποιος διαβάζει/γράφει τι (μόνο οι δύο λογαριασμοί)
├─ public/
│  ├─ engine/                # stockfish-19-lite-single.js + .wasm
│  ├─ models/  textures/  audio/
├─ src/
│  ├─ core/                  # ΚΑΘΑΡΟ TS — rules.ts, events.ts, registry.ts, game.ts, clock.ts
│  ├─ players/               # local.ts, ai.ts, remote.ts
│  ├─ engine/                # stockfishClient.ts (UCI), difficulty.ts
│  ├─ scene/                 # BoardScene, Board, PieceActor, CameraRig, input.ts
│  │  ├─ director/           # director.ts + choreo/{move,capture,castle,enPassant,promotion,endgame}.ts
│  │  └─ vfx/                # shatter.ts, particles.ts
│  ├─ ui/                    # Menu, Hud, MoveList, PromotionDialog, GameOver, Settings, DebugPanel
│  ├─ audio/  persistence/  net/  store/  i18n/
└─ tests/
   ├─ unit/                  # Vitest — core/
   ├─ e2e/                   # Playwright — ολόκληρες παρτίδες μέσα από το UI
   └─ soak/                  # AI-vs-AI παρτίδες με έλεγχο sync
```

## 14. Performance budget (στόχοι, όχι μετρήσεις)

| Μέγεθος | Στόχος |
|---|---|
| FPS | 60 σε desktop, ≥ 30 σε μέσο κινητό |
| Τρίγωνα σκηνής | ≤ ~300k (32 κομμάτια × 5–8k + σκακιέρα + περιβάλλον) |
| Textures | 1K–2K, συμπίεση KTX2 |
| Αρχικό download | ≤ ~15–20 MB (Stockfish ≈ 1,8 MB + μοντέλα) |
| Ρυθμίσεις ποιότητας | Χαμηλή/Υψηλή: σκιές, post-processing, πλήθος σωματιδίων |

Θα μετρηθούν σε **πραγματικές** συσκευές σου — ο headless browser αυτού του περιβάλλοντος δεν
δίνει αντιπροσωπευτικά FPS.

## 15. Αποφάσεις (σύντομα ADR)

| Απόφαση | Γιατί | Κύρια εναλλακτική | Κόστος/μειονέκτημα της επιλογής |
|---|---|---|---|
| Web app σε TypeScript | Ένα link για όλες τις συσκευές, δωρεάν hosting, πλήρως ελέγξιμο με Playwright | Godot 4 (ελεύθερο, καλύτερο animation editor) | Λιγότερα έτοιμα εργαλεία game-engine· όλα σε κώδικα |
| Three.js μέσω React Three Fiber | Τεράστιο οικοσύστημα, drei helpers (GLTF, animations), εύκολο UI με React | Babylon.js (περισσότερα «built-in») | Δύο έννοιες να μάθεις (React + 3D) |
| chess.js για κανόνες | Ώριμο, δοκιμασμένο, όλοι οι κανόνες επαληθεύτηκαν | Δικός μας κώδικας κανόνων | Δεν κρατά ταυτότητα κομματιών → `PieceRegistry` |
| Stockfish lite-single | 1,8 MB, χωρίς ειδικά headers, πολύ δυνατό | Full (≈ 94 MB) ή multi-threaded (θέλει COOP/COEP) | GPL-3.0 υποχρεώσεις (RISKS.md §2) |
| «Αγάλματα» + διαδικαστικά animations πρώτα | Χωρίς rigging, σταθερό, φτηνό | Rigged χαρακτήρες με skeletal animation | Λιγότερο «ζωντανή» αίσθηση στην αρχή |
| Χωρίς physics engine στο MVP | Ο θρυμματισμός με απλή βαλλιστική κίνηση αρκεί και είναι ντετερμινιστικός | Rapier (WASM physics) | Λιγότερο ρεαλιστικά θραύσματα |
| GSAP για timelines | Οι μάχες είναι ακολουθίες βημάτων· τα timelines είναι ακριβώς αυτό | tween.js (MIT) | Μη-OSI άδεια «no charge» (RISKS.md §2) |
| Firebase (Auth + Firestore + Hosting) | Δεν παγώνει από αδράνεια, αυτόματη επανασύνδεση, ένας λογαριασμός για όλα | Supabase | Εξάρτηση από Google· τα push θέλουν Blaze ή εξωτερικό Worker |
| Private repo + Firebase Hosting | Ιδιωτικό project· το GitHub Pages από private repo θέλει πληρωμένο πλάνο | Cloudflare Pages | Ένα επιπλέον βήμα στο CI (deploy action) |

## 16. iPhone (Safari / WebKit) — τι αλλάζει

Στο iPhone όλοι οι browsers χρησιμοποιούν στην πράξη τη μηχανή WebKit του Safari. Άρα το Safari
είναι **ο** browser-στόχος.

| Θέμα | Τι συμβαίνει | Τι κάνουμε |
|---|---|---|
| Εγκατάσταση | «Προσθήκη στην οθόνη Αφετηρίας» → πλήρης οθόνη, δικό της storage, προϋπόθεση για push | Manifest + εικονίδιο από τη Φάση 0· οδηγία μέσα στην εφαρμογή |
| Background | Όταν κλειδώνει η οθόνη ή αλλάζεις εφαρμογή, οι συνδέσεις παγώνουν και το 3D μπορεί να χαθεί (WebGL context loss) | Στο `visibilitychange` → επανασυγχρονισμός με Firestore + `rebuildFrom(fen)` |
| Μνήμη | Το Safari κλείνει σελίδες που τρώνε πολλή μνήμη | Συμπιεσμένα textures (KTX2), λίγα μοντέλα (6 τύποι), μέτρηση στη Φάση 5 |
| Ήχος | Δεν παίζει πριν από το πρώτο tap · με τον διακόπτη αθόρυβου, ο Web Audio σιγεί εξ ορισμού | Ξεκλείδωμα στο πρώτο tap · ρύθμιση «ήχος και στο αθόρυβο» μέσω `navigator.audioSession.type = 'playback'` (iOS 17+, εξ ορισμού κλειστή) |
| Αφή | Διπλό tap = zoom, σύρσιμο = scroll/ανανέωση σελίδας | `touch-action: none` στο canvas, `overscroll-behavior: none`, tap-για-κίνηση (όχι drag στο MVP) |
| Οθόνη | Dynamic Island, home indicator, μεταβλητό ύψος | `env(safe-area-inset-*)`, μονάδες `dvh` |
| Low Power Mode | Τα animations μπορεί να τρέχουν σε 30 fps | Αναμενόμενο — όχι bug· τα animations βασίζονται σε χρόνο, όχι σε frames |
| Δόνηση | Το Safari δεν υποστηρίζει Vibration API | Χωρίς haptics |
| Debugging | Η κονσόλα του iPhone φαίνεται μόνο από Mac με καλώδιο | Κονσόλα μέσα στην εφαρμογή (Eruda) με `?debug=1` |
| Δοκιμές | Το iPhone δεν μπορεί να τρέξει αυτόματα tests εδώ | Playwright με WebKit στο CI (κοντά στο Safari, όχι ίδιο) + χειροκίνητος έλεγχος στα δύο iPhone σε κάθε φάση |
