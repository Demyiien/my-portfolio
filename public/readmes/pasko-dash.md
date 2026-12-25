> 🏆 **1st Place Champion — Christmas Game Jam (Google Devs CTU Main, Dec 2026)**
>
> Also awarded **Best in Gameplay**, **Best in Creativity**, and **Best in Technical Execution** among 12 entries.
>
> - **Play on itch.io:** https://eliejeli.itch.io/pasko-dash
> - **Game Jam Page & Results:** https://itch.io/jam/xmasjamgdg
> - **Team (Al I Want For Christmas):** Al Egtic, Alliyah Ronulo, Aldrin Lumapak, Josh Diamola (`demyiien`), Elizalde Jr. Ariola

---

# All I Want for Christmas — Noche Buena Rush

> **Dec 24 · 9:45 PM — New SMS from HR / Boss:**
> *"Sorry sobrang late! Kakapasok lang ng 13th Month Pay mo. Merry Christmas — habol ka pa sa grocery!"*

**All I Want for Christmas** is a fast-paced, first-person Filipino Christmas Eve supermarket rush game built in a cohesive **16-bit modern-retro pixel-arcade** art style with **Phaser 3**, **TypeScript**, **Vite**, and a custom zero-dependency **pixelated 3D DDA raycaster**. Sprint through a bright, bustling Filipino supermarket before the shutters slam down at 10:00 PM, haul heavy holiday centerpieces, out-mash bargain-hunting Titas in **Agawan!** duels, and bring home all 4 Noche Buena dishes to your waiting family.

---

## Table of Contents

- [Features & Game Modes](#features--game-modes)
- [How the Game Works](#how-the-game-works)
- [Noche Buena Menu & Supermarket Departments](#noche-buena-menu--supermarket-departments)
- [Controls](#controls)
- [Quick Start & Setup](#quick-start--setup)
- [Project Structure](#project-structure)
- [How to Collaborate & Git Workflow](#how-to-collaborate--git-workflow)
- [Extending the Game & Pixel-Art Guidelines](#extending-the-game--pixel-art-guidelines)
- [Custom Art & Audio Drop-In](#custom-art--audio-drop-in)
- [Deployment (itch.io Ready)](#deployment-itchio-ready)

---

## Features & Game Modes

- **Consistent 16-Bit Modern-Retro Pixel-Arcade Aesthetic:** Bold-outlined 90s pixel art across the PvZ-inspired Christmas storefront Title Screen, mode-specific shopper sprites, crisp `480×270` (`240×270` × 2 in 2P) first-person 3D supermarket with smooth eye-friendly warm lighting and optional **Motion Blur**, and the animated Noche Buena family dining room ending.
- **3 Playable Modes (1-Keyboard Ready + Custom Keybinds):**
  1. **1P Solo Rush:** Full-screen `1280×720` (`480×270` internal framebuffer) first-person view with Pointer-Lock Mouse-Look (plus smooth keyboard turning & strafing).
  2. **2P Local Co-op:** Vertical split-screen (`240×270` per viewport) on one keyboard—divide aisles and share the family grocery list.
  3. **2P Local Versus:** Vertical split-screen rivalry over scarce stocks, dedicated checkout lanes, and head-to-head **PvP Agawan!** mash duels.
- **13th-Month Pay Peso Budget & `50% OFF` Red-Tag Sales:** Every shift grants a real Peso wallet (`P2,600` Early / `P2,400` Sweldo / `P2,150` Divisoria; shared family budget in 2P Co-op, separate rival wallets in 2P Versus). Every grocery carries a realistic Peso price, while 2+ dynamic **`50% OFF` Red-Tag** shelves slash prices in half—stretch your budget to avoid `KULANG ANG SWELDO!` (return last item with `Q`/`/` or win Jack en Poy for a `P0` FREE prize) and earn leftover Peso points + a **`+150` Dessert Tip** bonus!
- **Rotating Family Guest Wishlists & 6-Dish Grocery Pool (13 Items):** Each night features a rotating Guest Theme (**Lola's Classic Feast**, **Kids' Party Night**, **Ninong's Potluck**, or **Midnight Merienda**) choosing 4 target dishes from 6 holiday classics (including *Leche Flan & Holiday Punch* and *Shanghai Lumpia & Castanas*) plus 1 personal *"All I Want for Christmas"* Wish Item (`+300` bonus!).
- **Storewide "Christmas Eve Chaos Events" & Hustle Streak (`2.0× PASKO FLOW!`):** Mid-round set-pieces shake up the whole supermarket—**Brown-Out! Emergency Lights!** (raycaster dims to cozy parol/register point lights + cart lantern beam), **50% OFF Flash Sale Stampede!** (extra red-tag shelves + AI rush), **Christmas Carol Frenzy!** (`+25%` speed & `2×` stamina regen), and **Closing Guard Sweep!**. Chain clean pickups, duels, and checkouts without getting stunned to hit `1.5× HUSTLE!` and `2.0× PASKO FLOW!` with golden cart sparkles.
- **Persistent Cookbook, Secret/"Bahala Na" Combos & Emotional Polaroid Album:** Mix unexpected items to discover **8 Secret Luxury & Improvised *"Bahala Na"* Combos** (e.g., *Pineapple-Glazed Festive Ham*, *Midnight Dorm Fiesta*, *Suspicious Nanay Experiment*) and unlock **8 16-Bit Midnight Polaroid Moments** (from candlelit feasts to curbside Pancit Canton under a parol with Mingming the stray cat)—all persisted in `localStorage` and browsable from the Title Screen & Ending **`COOKBOOK`** modal.
- **Escalating Christmas Eve Shifts & Persistent Records (`localStorage`):** Pick from 3 shifts on the Title Screen (**`9:15 PM Early Rush`**, **`9:45 PM Sweldo Rush · 1.25×`**, or **`9:55 PM Divisoria Panic · 90s · 2×`**) with per-run thematic shelf shuffling, Panic Shortage seeds, AI cashier queueing lines, dynamic **Express (`0.6×` scan time for `<=4` items)** vs. **`PA-VOID!` Jammed** lanes, multi-cart sequential checkout stages (`2.0s–9.0s`), interactive Stockroom Restock Crates, `"Libreng Tikim!"` Free Taste Infinite Dash trays, non-blocking **Nanay's Flash SMS** twists, and persistent Personal Best Score, Fastest S-Rank Time, and unlockable Title Stamps.
- **4-Tab "HOW TO PLAY" Guide & First-Time Guided Walkthrough:** Brand-new players land directly on the Title Screen with a spotlight prompt highlighting the **`HOW TO PLAY`** plank (plus a **`SKIP TUTORIAL`** option). Clicking **`HOW TO PLAY`** opens the **4-tab guide** (`HOW TO WIN`, `MECHANICS`, `MINIGAMES & CHAOS`, `RANKS & WINNING`) with highlighted **`START WALKTHROUGH >`** and **`SKIP TUTORIAL`** buttons—launching a calm, no-timer **6-step in-game walkthrough** (Look/Move/Dash → Budget & Red-Tag Grab → Multi-Cart Corral → Agawan! & Jack en Poy! → Steal Picker & Karma → Express Checkout) with a pulsing minimap beacon, compass guidance, and an always-accessible **`SKIP TUTORIAL >`** button (persisted in `localStorage` via `aiwfc_walkthrough_done_v1`). Returning players skip the spotlight and can click **`REPLAY WALKTHROUGH >`** inside `HOW TO PLAY` anytime!
- **Settings & Persistent Custom Keybinds:** Accessible from both the Title Screen and in-game Pause Menu—toggle **Motion Blur (ON/OFF)**, toggle **Audio/SFX Mute**, rebind all 9 controls for Player 1 and Player 2 with duplicate-key conflict protection, or **Reset to Defaults** (saved automatically in `localStorage`).
- **Pixelated 3D Filipino Supermarket (`64×64` Pixel Textures + `3×5` Bitmap Pixel Signs):** Organized like SM Supermarket / Puregold / Robinsons with perimeter fresh sections (**Meat & Deli**, **Vegetables & Produce**, **Beverages**, **Baggage Counter**), numbered inner dry-goods aisles, a **Central Noche Buena Showcase Plaza**, hanging Filipino *parols*, indoor Christmas trees, and a horizontal row of 4 Express Cash Registers (`LANE 1`–`LANE 4`).
- **Balanced-Corners Pixel HUD & Diegetic Shopping Cart:** Live top-left **Store Map** with rotating FOV cones, top-center **Closing Clock** + live **Department Sign**, top-right compact **Nanay's List**, bobbing pixel **Shopping Cart Basket** that visibly fills with grabbed items, and a rock-steady **Static Status Bar** with an integrated **Cart Target Scanner Strip** (`SCAN`, `DASH`, `LOAD KG`, `SPEED %`, `CARTS · SLOTS`) so aisle/shelf readouts and prompts never block your center 3D view.
- **Procedural WebAudio SFX:** Synthesized barcode scanner *beep-beeps*, cash-register *ka-chings*, Filipino supermarket PA *ding-dongs*, slip whistles, pickup pops, and glockenspiel dish-complete fanfares—zero external audio files required, with full Sound Mute support.
- **Animated 16-Bit Noche Buena Family Ending:** Zooms into the family's crimson-and-cream dining table as each paid pixel dish (or funny partial dish / emergency Pancit Canton / empty plate) pops onto the runner with rising pixel steam, then smoothly pulls out to reveal Nanay, Tatay, Lola, and the kids reacting to the exact meal you brought home.

---

## How the Game Works

1. **Walk Right Up to Shelves to Pick Up:** You must walk close up in front of a shelf and face it (`<= 0.68` tiles from the shelf front) for the pick-up prompt to appear—no grabbing across aisles.
2. **Pay Face-to-Face & Sequential Multi-Cart Checkout (`2.0s–9.0s`):** Walk right up in front of an open Cash Register (**`LANE 1`–`LANE 4`**), face the cashier closely, and press Interact to scan your cart (stay facing the register while scanning!). Scan duration scales smoothly (`2.0s` for 1 item, `3.6s` for 4 items, `0.6×` faster on the green Express Lane for `<=4` items). Towing `2–3` loaded carts scans sequentially (`SCANNING CART 1/2...`) and immediately saves each finished cart's items as paid, capped at `9.0s` max total. **Unpaid items still in your cart when shutters close do not count!**
3. **Weight Slows You Down:** Every item carries a real weight (`0.3 kg` to `3.0 kg`). Hauling a `3.0 kg` Christmas Ham + `2.2 kg` Queso de Bola noticeably slows your cart, making route planning and checkout trips matter.
4. **Multi-Cart Towing (`1–3` Carts):** Each cart holds `4` items. Visit the **Cart Corral** near the Baggage Counter to hitch extra carts (`+4` slots each, up to `12` slots total, adding slight empty-cart drag). Drop empty extra carts anytime with `Q` (P1) or `/` (P2) to regain speed.
5. **Chaotic AI Shoppers & `AGAWAN!` Duels:** Bargain-hunting **Titas**, sprinting **Panic Dads**, and aisle-blocking **Chismosas** roam the store and telegraph shelf grabs with a flashing **`!`** icon. Rush up and interact during a telegraph (or contest the last item in 2P Versus) to trigger a snappy `< 5.5s` tug-of-war mash duel!
6. **`JACK EN POY!` Bonus Promo Clerk:** Periodically spawns in the central **Noche Buena Showcase Plaza**. Beat them at Rock-Paper-Scissors (`Bato / Papel / Gunting`)—using their cheeky dialogue tell—to win a free missing required item plus a speed boost.
7. **Lively Dynamic Store Events & Flow Polish:**
   - **Interactive Stockroom Restock Crates:** Rolls an actual crate holding 2 scarce/sold-out required items to the Stockroom (`CRATE!`)—first shopper (Player OR AI!) to reach and interact claims an item directly from it!
   - **Dynamic Checkout Lanes & AI Cashier Queues:** Every ~30s, 1 lane becomes a bright green **Express (`<=4` Items -> `0.6×` scan time)** lane while 1 lane jams with a crimson **`PA-VOID!`** POS error. AI shoppers with full bags line up in neatly spaced queues at open registers and pay (`2.0s–3.5s` with a floating `PAY...` indicator) before exiting—wait in line, pick an open register, or Sneak Swipe their bag while they queue!
   - **Momentum Rewards:** Completing any 2-ingredient dish pair grants a **`4.0s` Dish Completion Fever** golden speed boost; grabbing a periodic **`"Libreng Tikim!"` Free Taste Tray** refills 100% Stamina and grants **`5.0s` Infinite Dash**.
   - **Non-Blocking "Nanay's Flash SMS":** Short 20s phone missions pop under Nanay's List mid-round for bonus score & speed bursts without interrupting gameplay.
   - **Smooth Crowd Flow:** Everyday walking brushes cleanly separate with `0s` stun and **Dashing** nudges AI shoppers aside without stunning you; `1.0s` mutual stuns only trigger on Wet Floor slip impacts or reckless head-on sprints without Dashing.
   - **Wet Floor / Spilled Cream Hazards** (`CAUTION · WET!`) appear in busy intersections—steer around them or **Dash** cleanly across to avoid a smooth `0.4s` momentum slide that knocks you onto your back staring up at the ceiling during the `1.0s` recovery stun (`2.0s` puddle immunity afterward).
   - **Solid Shopper Collisions:** Colliding with roaming AI Shoppers (even while slipping) gently pushes both apart and triggers a mutual `1.0s` stun on both Player and NPC, followed by a `1.5s` pair cooldown for clean separation.
   - **3-Second Look-Only Starting Countdown (`3 → 2 → 1 → GO!`):** Every match opens with a crisp 3-second scouting window where players can rotate/mouse-look down aisles and inspect Guest Wishlists while movement, AI shoppers, and timers remain frozen until `GO!`.
   - **Customer Item Bubbles & Targeted Steal Picker (Laptop-Friendly):**
     - Overhead item-bag bubbles float above AI shoppers and 2P rivals carrying items so you can scout who has what before moving in.
     - Pressing **Interact** near a shopper opens the **Targeted Steal Picker** displaying numbered slots (`[1-4]` / `[1-8]` or mouse click for Player 1; `[U/I/O/P]` / `[H/J/K/L]` for Player 2).
     - Selecting a slot from behind an unseen/distracted target executes an instant **Sneak Swipe**; approaching frontally/alert triggers an **Agawan! Cart Snatch** duel over that exact chosen item—preserving **PA Shaming**, **`-14%` movement speed & Dash lock (`3.5s` / `5.0s`)**, **`6.5s` Theft Shield**, and **`NAUGHTY LIST!`** stamps!
   - **Dish Complete Combos:** Checking out both ingredients of any Noche Buena dish triggers a celebratory fanfare, pixel sparkle burst, and brief speed surge.

---

## Noche Buena Menu & Supermarket Departments

Collect and check out your active Guest's **4 target dishes (8 required ingredients)** from our **6-dish Filipino holiday catalog** (+ their personal **Wish Item** for `+300` bonus), or grab emergency **Pancit Canton** to avoid an empty table:

| Noche Buena Dish | Ingredient | Price | Weight | Weight Tier | Supermarket Department |
| --- | --- | --- | --- | --- | --- |
| **Hamon & Queso Platter** | Christmas Ham | `P850` | `3.0 kg` | Heavy | Meat & Deli (Back Left) |
| **Hamon & Queso Platter** | Queso de Bola | `P620` | `2.2 kg` | Heavy | Deli & Cheese (Back Right) |
| **Creamy Fruit Salad** | All-Purpose Cream | `P140` | `1.2 kg` | Medium | Aisle 1 · Dairy & Canned |
| **Creamy Fruit Salad** | Fruit Cocktail | `P160` | `1.8 kg` | Medium | Aisle 1 · Dairy & Canned |
| **Pinoy Sweet Spaghetti** | Sweet Spag Sauce | `P135` | `1.5 kg` | Medium | Aisle 2 · Pasta & Sauces |
| **Pinoy Sweet Spaghetti** | Pasta & Hotdogs | `P210` | `1.0 kg` | Medium | Aisle 2 · Pasta & Sauces |
| **Special Holiday Bibingka** | Bibingka Flour | `P85` | `0.4 kg` | Light | Aisle 5 · Baking & Sweets |
| **Special Holiday Bibingka** | Condensed Milk | `P95` | `1.0 kg` | Light | Aisle 5 · Baking & Sweets |
| **Leche Flan & Holiday Punch** | Leche Flan Pack | `P240` | `0.8 kg` | Light | Aisle 3 · Desserts & Drinks |
| **Leche Flan & Holiday Punch** | Tablea & Holiday Punch | `P260` | `1.4 kg` | Medium | Beverages & Cold Drinks |
| **Shanghai Lumpia & Castanas** | Lumpia Wrappers & Mix | `P320` | `1.1 kg` | Medium | Frozen & Pulutan |
| **Shanghai Lumpia & Castanas** | Roasted Castanas | `P420` | `1.3 kg` | Medium | Holiday Nuts & Treats |
| *Emergency Fallback* | Pancit Canton | `P25` | `0.3 kg` | Light | Aisle 6 · Noodles & Snacks |

---

## Controls

### Default Controls *(All Rebindable in Settings!)*

### Title Screen & Menus
| Action | Keys / Mouse |
| --- | --- |
| Start 1P Solo / 2P Co-op / 2P Versus | Click signboard plaque, or press `1`, `2`, `3` (`Enter` = 1P Solo) |
| Open Settings / How to Play / Controls / Noche Buena / HR SMS | Click left tree planks, smartphone prop, basket prop, or corner badges |
| Close Modal / Pause Menu | `Esc` or click outside modal |

### 1P Solo Rush (First-Person)
| Action | Mouse-Look Mode *(Click 3D View to Lock)* | Keyboard-Only Mode *(No Mouse Lock)* |
| --- | --- | --- |
| Move Forward / Back | `W` / `S` (or `↑` / `↓`) | `W` / `S` (or `↑` / `↓`) |
| Turn / Look | Move Mouse Left / Right | `A` / `D` or `←` / `→` |
| Strafe Left / Right | `A` / `D` or `Z` / `C` | `Z` / `C` |
| Dash Boost | `Left Shift` | `Left Shift` |
| Pick Up / Checkout / Agawan Mash | `E`, `Space`, or `Left Click` | `E` or `Space` |
| Drop Empty Extra Cart | `Q` | `Q` |
| Jack en Poy (Bato / Papel / Gunting) | `1` / `2` / `3`, `A` / `S` / `D`, or Click | `1` / `2` / `3` or `A` / `S` / `D` |
| Targeted Steal Picker Slots | `1`–`4` (`5`–`8`) or Click | `1`–`4` (`5`–`8`) (`Q`/`Esc` Cancel) |
| Pause / Settings Menu | `Esc` *(twice if mouse is locked)* or click `[ESC] MENU` | `Esc` |

### 2P Local Co-op & 2P Versus (Vertical Split-Screen, 1 Keyboard)
| Action | Player 1 (Left Viewport · Red Handle) | Player 2 (Right Viewport · Gold Handle) |
| --- | --- | --- |
| Move Forward / Back | `W` / `S` | `↑` / `↓` |
| Strafe Left / Right | `Z` / `C` | `,` / `.` |
| Turn Left / Right | `A` / `D` | `←` / `→` |
| Dash Boost | `Left Shift` | `Right Shift` |
| Pick Up / Checkout / Agawan Mash | `E` | `Enter` |
| Drop Empty Extra Cart / Cancel Steal | `Q` | `/` (Slash) |
| Targeted Steal Picker Slots | `1`–`4` (`5`–`8`) | `U` / `I` / `O` / `P` (`H`–`L`) |
| Jack en Poy (Bato / Papel / Gunting) | `1` / `2` / `3` or `A` / `S` / `D` | `←` / `↓` / `→` |

---

## Quick Start & Setup

### Prerequisites
- **Node.js** `18+` (tested on Node `22.x`) and **npm**

### Install & Run Locally
```bash
# 1. Install dependencies
npm install

# 2. Start the Vite dev server (default http://127.0.0.1:5173/)
npm run dev
```

### Build & Typecheck Commands
```bash
# Strict TypeScript check only (no emit)
npm run typecheck

# Full typecheck + production bundle into dist/
npm run build

# Preview production build locally (http://127.0.0.1:4173/)
npm run preview
```

### Dev-Only Ending Scene Previews
While running `npm run dev`, you can jump directly into the animated Noche Buena family ending without playing a full 2-minute round:
- Full S-Rank feast: `http://127.0.0.1:5173/?previewEnding=full`
- Partial feast + Pancit Canton: `http://127.0.0.1:5173/?previewEnding=partial`

*(These query hooks are gated behind `import.meta.env.DEV` and are stripped from production builds.)*

---

## Project Structure

```text
Al-I-Want-For-Christmas/
├── .github/
│   ├── CODEOWNERS                    # Default reviewer (@Demyiien) for protected branches
│   └── pull_request_template.md      # PR checklist & branch-cleanup reminder
├── index.html                        # Loads Press Start 2P & Silkscreen + pixelated canvas CSS
├── package.json                      # Phaser 3.88, Vite 6, TypeScript 5.7
├── vite.config.ts                    # Relative base: './' for itch.io iframe hosting
├── AGENTS.md                         # Mandatory Git & coding guardrails for AI coding agents
├── public/assets/
│   ├── README.md                     # Custom sprite/audio drop-in dimensions guide
│   └── ui/
│       ├── title_bg.png              # 1280x720 (320x180 4x) 90s outlined Pasko storefront backdrop
│       ├── peeking_shopper.png       # 1P Solo Rush 90s outlined pixel shopper sprite
│       ├── shopper_coop.png          # 2P Local Co-op 90s outlined 2-buddy showcase sprite
│       ├── shopper_versus.png        # 2P Local Versus 90s outlined Boy vs Girl rival sprite
│       └── noche_buena_bg.png        # 1280x720 (320x180 4x) 90s outlined family dining room
└── src/
    ├── main.ts                       # Phaser.Game bootstrap (pixelArt: true, antialias: false)
    ├── types/game.ts                 # Shared TypeScript interfaces & unions
    ├── config/
    │   ├── assets.ts                 # Centralized image & audio asset manifest
    │   ├── constants.ts              # Timers, physics, weight slowdown, minigame tuning
    │   ├── items.ts                  # 8 Noche Buena items, 4 dishes, Pancit Canton fallback
    │   └── layout.ts                 # (Legacy top-down floorplan — unused by FP raycaster)
    ├── scenes/
    │   ├── BootScene.ts              # Preloads assets, generates fallbacks, awaits pixel fonts
    │   ├── TitleScene.ts             # 16-bit PvZ-inspired Christmas start screen & modals
    │   ├── StoreScene.ts             # First-person pixel raycaster (480x270 1P / 240x270 2P)
    │   └── NocheBuenaScene.ts        # Animated close-up-to-pullout pixel family ending & receipt
    ├── raycaster/
    │   ├── StoreMap.ts               # 24x18 Filipino supermarket tile grid, zones, registers
    │   ├── StoreTextures.ts          # 64x64 pixel-art wall, shelf, floor & sprite atlas
    │   └── RaycasterRenderer.ts      # Zero-GC DDA renderer with smooth shading & optional Motion Blur
    ├── ui/
    │   ├── TitleArtworkFactory.ts    # 4x pixel-snapped wood plaques, signboard, phone, basket, parol
    │   ├── SettingsModal.ts          # Motion Blur, Audio Mute & P1/P2 custom keybind rebinding UI
    │   ├── CartViewmodel.ts          # Bobbing pixel shopping cart + static pixel bottom bar
    │   ├── StoreHud.ts               # Top-left map, top-center clock/dept, top-right list
    │   └── NocheBuenaDishFactory.ts  # 4x pixel-art complete/partial/canton/empty table dishes
    ├── minigames/
    │   ├── AgawanDuel.ts             # <5.5s pixel-arcade tug-of-war mash duel (PvE & 2P PvP)
    │   └── JackEnPoyDuel.ts          # <9s pixel-arcade Rock-Paper-Scissors promo challenge
    ├── systems/
    │   ├── AudioManager.ts           # Custom audio loader + WebAudio festive SFX synthesizer
    │   ├── EndingEvaluator.ts        # Dish completion, rank (S/A/B/C/F), and score logic
    │   └── TextureFactory.ts         # Runtime pixel placeholder icons (24x24 items, etc.)
    └── entities/                     # (Legacy top-down Phaser Arcade entities — unused in FP)
```

---

## How to Collaborate & Git Workflow

This repository uses a strict **Protected Gitflow** workflow for **both human contributors and AI coding agents**:

### Protected Branches (`main` & `dev`)
- **`main`** — Production / release-ready branch. **Protected:** no direct commits, no force pushes, no deletions, Pull Request approval required (promoted from `dev`).
- **`dev`** — Active integration branch where all feature, art, fix, and docs PRs land. **Protected:** no direct commits, no force pushes, no deletions, Pull Request approval required.

> **Never push directly to `main` or `dev`, never force-push shared history, and never merge without PR approval.**

### Branch Naming Convention
Every branch MUST be created off `dev` and follow the human maker prefix format:

```text
<MakerName>/<type>-<short-kebab-description>
```

- **`<MakerName>`:** ALWAYS use the **human maker/contributor's name** (e.g., `Josh`, `Juan`, `Maria`) — **never** use an AI tool/agent name (`antigravity`, `claude`, `codex`).
- **`<type>`:** One of `feat`, `fix`, `art`, `refactor`, `docs`, `chore`, `perf`.
- **`<short-kebab-description>`:** Concise lowercase kebab-case summary.

**Examples:**
- `Josh/feat-gameplay-polish-and-settings`
- `Josh/feat-stealing-cashier-and-slip`
- `Juan/fix-checkout-prompt-distance`
- `Maria/art-lechon-dish-sprite`
- `Josh/docs-update-controls`

### Commit Message Convention (Conventional Commits)
Use clear [Conventional Commits](https://www.conventionalcommits.org/) on every commit:

```text
<type>(<scope>): <imperative lowercase summary>
```

**Examples:**
- `feat(raycaster): add 4x4 bayer dithering and 320x180 pixel viewport`
- `art(title): replace menu backdrop and shopper with 16-bit pixel art`
- `fix(checkout): enforce close-up front-facing shelf pickup range`
- `docs(git): document protected branch workflow and naming rules`

### Step-by-Step Contribution Flow
1. **Sync `dev` and create your feature branch:**
   ```bash
   git fetch origin
   git checkout dev
   git pull origin dev
   git checkout -b <MakerName>/<type>-<short-kebab-description>
   ```
2. **Make your changes & verify locally:**
   - Run `npm run build` and ensure zero TypeScript or Vite errors.
   - Visually verify affected screens at `1280×720` with zero browser console errors.
3. **Commit with Conventional Commits & push your branch:**
   ```bash
   git add -A
   git commit -m "feat(scope): describe your change"
   git push -u origin <MakerName>/<type>-<short-kebab-description>
   ```
4. **Open a Pull Request into `dev`:**
   - Fill out the `.github/pull_request_template.md` checklist and request review from `@Demyiien`.
   - Wait for review and approval before merging.
5. **Delete your branch after approval & merge:**
   - Click **"Delete branch"** on GitHub right after the PR is merged (or enable auto-delete head branches), then clean up locally:
   ```bash
   git checkout dev
   git pull origin dev
   git branch -d <author>/<type>-<short-kebab-description>
   ```
6. **Releasing `dev` → `main`:**
   - Once tested on `dev`, open a release Pull Request from `dev` into `main` for maintainer approval.

---

## Extending the Game & Pixel-Art Guidelines

### Tuning Gameplay & Difficulty
All core balance levers live in [src/config/constants.ts](src/config/constants.ts):
- Round length & restock timing (`ROUND_DURATION_SEC`, `CLOSING_WARNING_SEC`, `RESTOCK_TIMESTAMPS_SEC`)
- Weight slowdown curve (`WEIGHT_SLOWDOWN_PER_KG`, `EXTRA_CART_EMPTY_WEIGHT_KG`, `PLAYER_MIN_SPEED_RATIO`)
- Cart capacity (`CART_CAPACITY`, `MAX_CARTS_PER_PLAYER`, `CORRAL_INITIAL_CARTS`)
- Minigame pacing (`AGAWAN_MAX_DURATION_MS`, `AGAWAN_AI_PULL_PER_SEC`, `JANKEN_PICK_DURATION_MS`)

First-person movement, turn speed, and close-up shelf reach constants (`FP_BASE_SPEED`, `FP_TURN_SPEED`, `FP_SHELF_LOOK_RANGE`, `FP_SHELF_NEAR_RANGE`) live at the top of [src/scenes/StoreScene.ts](src/scenes/StoreScene.ts).

### Adding a New Grocery Item or Department
1. Add the item/dish definition in [src/types/game.ts](src/types/game.ts) and [src/config/items.ts](src/config/items.ts).
2. Add a `TileType` and shelf/department placement in [src/raycaster/StoreMap.ts](src/raycaster/StoreMap.ts) (`ITEM_TO_TILE`, `TILE_TO_ITEM`, `ITEM_DEPARTMENT_LABEL`, `GRID_SHELVES`).
3. Add its crisp `64×64` pixel-art product & shelf texture in [src/raycaster/StoreTextures.ts](src/raycaster/StoreTextures.ts).
4. Add its pixelated cart item shape in [src/ui/CartViewmodel.ts](src/ui/CartViewmodel.ts) and `4×` pixel dinner platter in [src/ui/NocheBuenaDishFactory.ts](src/ui/NocheBuenaDishFactory.ts).

### Visual & Pixel-Art Style Guidelines
- Maintain a **unified 16-bit modern-retro pixel-arcade look** everywhere: `pixelArt: true`, `antialias: false`, `roundPixels: true`, `NEAREST` texture filtering, and exact `4×4` pixel blocks matching `320×180` → `1280×720`.
- Keep our warm Filipino Christmas palette: mahogany wood (`#7c4318`–`#cf8e46`), warm cream parchment (`#fffbeb`), holiday crimson (`#b91c1c`), emerald (`#15803d`), gold (`#facc15`), and crisp dark-brown pixel outlines (`#23130a`).
- Use `Press Start 2P` for arcade display headings/buttons and `Silkscreen` for compact UI copy.
- Avoid blurry smooth anti-aliasing, mismatched pixel scales ("mixels"), dark SaaS cards (`#0f172a` / `#1e293b` with thin gray borders), neon radial blur blobs, or coupling static HUD readouts to bobbing cart viewmodels.
- If you're working with an AI coding assistant, see [AGENTS.md](AGENTS.md) for mandatory repo rules.

---

## Custom Art & Audio Drop-In

1. Drop crisp nearest-neighbor `.png` pixel-art sprites into `public/assets/ui/` or `public/assets/sprites/` and `.mp3` / `.ogg` audio files into `public/assets/audio/`.
2. Register **relative paths** (no leading `/`) in [src/config/assets.ts](src/config/assets.ts) (`SPRITE_MANIFEST` / `AUDIO_MANIFEST`).
3. `BootScene` automatically loads mapped assets and `AudioManager` seamlessly overrides its synthesized WebAudio cue whenever a custom audio file is mapped.

---

## Deployment (itch.io Ready)

`vite.config.ts` sets `base: './'` so the built bundle loads cleanly from relative subpaths inside itch.io HTML5 iframes:

```bash
npm run build
# Zip the contents of dist/ and upload to itch.io with viewport 1280x720
```
