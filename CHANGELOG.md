# Changelog

## [v2.0] - 2026-12-08
### Added
- **Zero-Loss Automatic Local File Mirror:** Added File System Access API auto-backup (`Link Auto-Save File` -> `eclipserp-autosave.json`) storing the `FileSystemFileHandle` in IndexedDB (`v2` non-destructive `meta` store) and silently writing debounced (`3s`) full snapshots on every edit, alongside a `localStorage` rolling snapshot fallback for mobile/tablet browsers and a sidebar auto-save status indicator.
- **Private GitHub Gist Cloud Sync (PC <-> Tablet):** Added optional private GitHub Gist sync (`eclipserp-cloud-backup.json`) in Settings using a user-provided GitHub PAT (`gist` scope) with automatic debounced (`10s`) background sync plus 1-click **Sync Now** and **Restore from Cloud** actions.
- **Unsaved / In-Flight Tab Guard (`beforeunload`):** Prevents accidental tab closure while an AI Horde generation or backup/sync write is in progress.
- **Effortless Standalone Characters & Optional Persona Universe:** Streamlined the Character/Bot Creator so creating a standalone bot requires only **Name**, **Personality / Prompt**, and **First Greeting**, tucking World/Lorebook/Scenario/Shortcuts into an optional collapsible **Advanced World Settings** accordion; Persona `Universe / Story` now cleanly defaults to `Standalone / General` when left blank.

## [v1.9] - 2026-12-08
### Redesigned (Complete UI Overhaul — Precision Dark SaaS)
- **Flat Matte Design System (`#09090B` / `#111114` / `1px solid #222228`):** Completely removed all legacy glowing neon borders, heavy drop-shadows, and gradient cards, replacing `src/styles/theme.css` and `src/styles/app.css` with a sharp, editorial dark SaaS design system paired with `Inter`, `Plus Jakarta Sans`, `IBM Plex Sans Arabic`, and `JetBrains Mono`.
- **Collapsible Minimal Sidebar (`240px` / icon rail):** Rebuilt `App.tsx` with a collapsible navigation rail, monochrome geometric `EclipseLogo`, `v1.9` monospace badge, single-line `AI Horde • N workers` status bar, and minimal session list.
- **Editorial Chat Reader & Accordion Context Drawer:** Rebuilt `ChatView.tsx` with a centered `780px` reading column (`line-height: 1.8`), hairline-separated messages, silver-gray italic narration & crisp `#FAFAFA` dialogue, docked minimal composer with `28px` monochrome quick-power pills, and a `280px` accordion Context Inspector Drawer.
- **Rebuilt All Management Views:** Rebuilt `LibraryView.tsx`, `CharactersView.tsx`, `PersonasView.tsx`, `LorebooksView.tsx`, `SettingsView.tsx`, and `ContextInspectorModal.tsx` with segmented filter tabs, flat `1px`-bordered cards, and strict `8px` grid spacing while preserving 100% of IndexedDB data and AI Horde logic.

## [v1.8] - 2026-12-08
### Fixed
- **Anonymous AI Horde Prompt Trimming & Strict Schema (`src/services/aiHorde.ts`):**
  - Strictly clamps anonymous (`0000000000`) requests to `max_context_length: 2048`, `max_length: 300`, `n: 1`, and trims the prompt cleanly to `<= 3200` characters (`~900` tokens, preserving System Prompt + Persona + Active Lorebook + latest turns) so AI Horde never rejects with an un-CORS'd HTTP `400`.
  - Omits the `"models"` field completely in `Auto` mode (only sending `"models"` when manually selected by the user) and strips non-standard fields from `params`.
- **Automatic CORS Relay Fallback (Works with Brave Shields ON):**
  - Automatically falls back to `https://corsproxy.io/?url=...` if direct requests to `aihorde.net` hit a browser CORS/network error, exposing exact HTTP status codes and JSON error messages without requiring users to disable Brave Shields.

## [v1.7] - 2026-12-08
### Fixed
- **AI Horde `Failed to fetch` Root-Cause Fix (`src/services/aiHorde.ts`):**
  - Added strict `Accept: application/json` + `Content-Type: application/json` + `Client-Agent: EclipseRP:1.7:...` headers and removed image-only fields (`nsfw`/`censor_nsfw`) from `POST /api/v2/generate/text/async`.
  - Clamped `max_context_length` (`1024`–`4096`) and `max_length` (`64`–`450`) within safe AI Horde text worker bounds, and guaranteed `models` is never sent as an empty array (either omitted cleanly or capped to top 3–5 verified online workers).
  - Added automatic 1-time `1500ms` retry on transient network/CORS preflight hiccups plus structured HTTP (`400`, `401`, `429`, `503`) and AI Horde `message`/`rc` error diagnostics with a helpful ad-blocker/Brave Shield hint.

## [v1.6] - 2026-12-08
### Changed & Added
- **Migrated AI Backend from Ollama to AI Horde (`v2` Cloud REST API):** Completely removed all local Ollama (`localhost:11434`) endpoints, CORS warning modals, and `OLLAMA_ORIGINS` instructions, replacing them with a full asynchronous AI Horde (`https://aihorde.net/api/v2`) client requiring zero local GPU or setup.
- **Anonymous Key & Uncensored Roleplay Defaults:** Defaults to the official free anonymous API key (`0000000000`) with link to `https://aihorde.net/register`, sends `Client-Agent: EclipseRP:1.6:https://marco-3443.github.io/EclipseRP/`, and sets `nsfw: true`, `censor_nsfw: false`, `trusted_workers: false`, `slow_workers: true`.
- **Live Online Models Discovery & Auto-Selection:** Queries `GET /api/v2/status/models?type=text` and supports **Auto-Select Best Online Model** (default ON, prioritizing uncensored multilingual/RP workers such as Gemma, Stheno, Magnum, MythoMax, Llama-3, Mistral, Nemo, and Qwen) alongside manual model selection.
- **Asynchronous Queue Polling & Cancellation:** Submits to `POST /generate/text/async`, polls `GET /generate/text/check/{id}` every 2s with live queue position & ETA displayed directly inside the generating message bubble, supports instant Stop & `DELETE /generate/text/status/{id}` cancellation, and routes Session Auto-Summarization through AI Horde.
- **Non-Destructive Settings Migration:** Preserves all existing IndexedDB Characters, Personas, Lorebooks, and Chat Histories while migrating `AppSettings` cleanly to AI Horde parameters (`rep_pen: 1.12`, `max_context_length: 4096`, `max_length: 450`).

## [v1.5] - 2026-12-08
### Changed & Optimized
- **Auto-Select Gemma 2 9B Default Model:** Switched the preferred default Ollama model to `hf.co/bartowski/gemma-2-9b-it-GGUF:Q4_K_M`, updated the quick-copy pull command helper (`ollama run hf.co/bartowski/gemma-2-9b-it-GGUF:Q4_K_M`), and added automatic non-destructive migration for saved settings pointing to the previous `L3-8B-Stheno` model.
- **6GB VRAM Context Optimization (`num_ctx = 6144`):** Lowered the default `Context Length (num_ctx)` from `8192` to `6144` (with automatic migration of untouched `8192` defaults) so the 5.8GB `gemma-2-9b-it` model runs cleanly within 6GB VRAM without spilling into system RAM.

## [v1.4] - 2026-12-08
### Fixed & Improved
- **Universal `{{user}}` & `{{char}}` Macro Substitution:** Added a shared `resolveMacros` / `getCleanDisplayName` engine (`src/services/macros.ts`) applied across all rendered chat bubbles, initial & alternate greetings, Library previews, and Ollama prompt assembly—extracting clean Arabic or English display names from bilingual personas (e.g., `ماركو` / `Marco`) so raw `{{user}}` braces never appear in the UI or prompts.
- **Upgraded Atmospheric Initial Messages (الفصحى):** Rewrote the default `firstGreeting` for all three preset worlds (`Jujutsu Kaisen: Hidden Anomaly`, `Naruto: Shinobi Chronicles`, and `Miraculous: Tales of Paris & The Eclipse`) in vivid, eloquent Modern Standard Arabic while preserving strict secret-power concealment, with non-destructive refresh for unmodified presets in IndexedDB.

## [v1.3] - 2026-12-08
### Added & Enhanced
- **Persona Universe / Story Tags (`universe`):** Extended `UserPersona` with an optional `universe` field (`العالم / القصة التابعة` / `Universe / Story`) editable in the Persona Manager.
- **Non-Destructive IndexedDB Backfill:** Automatically backfills missing `universe` tags on existing built-in personas (`وسام`, `وسام | Wessam`, `ماركو | Marco`, `وسام / فيسبر | Wessam / Vesper`) on startup without overwriting user edits.
- **Custom Active Persona Dropdown & Cards:** Upgraded the Chat Context Drawer's Active Persona selector into a custom styled dropdown showing each Persona's name alongside a subtle cyan/violet Universe subtitle badge, and added the Universe badge to all Persona cards in the Persona Manager.

## [v1.2] - 2026-12-08
### Changed & Added
- **Official Branding (`EclipseRP`):** Rebranded the application identity across UI headers, `<title>`, `package.json` (`eclipserp`), `README.md`, and backup export filenames (`eclipserp-backup-YYYY-MM-DD.json`) with bilingual subtitle (`إكليبس RP — محرك السرد المحلي` in Arabic mode).
- **Custom Geometric Eclipse SVG Logo:** Added a bespoke flat 2D geometric total-eclipse ring logo with matte obsidian (`#0B0D12`) base and violet (`#7C5CFF`) / cyan (`#00E5FF`) corona crescent via `src/components/EclipseLogo.tsx` and `public/favicon.svg` (linked with relative `./favicon.svg` for GitHub Pages compatibility).

## [v1.1] - 2026-12-08
### Added
- **Built-in Pre-Loaded Library (مكتبة العوالم والشخصيات الجاهزة):** Added a dedicated **Library / المكتبة** navigation view with non-destructive IndexedDB preset seeding (`Restore / Load Default Worlds Library` without overwriting user data) featuring 3 complete playable worlds, 3 linked personas, quick power/jutsu shortcuts, and 47+ detailed Lorebook entries:
  - **Naruto: Shinobi Chronicles (Part I Canon)** (`preset_naruto_world`, 2 greetings, 7 Jutsu shortcuts, Wessam persona, 18 Lorebook entries).
  - **Jujutsu Kaisen: Hidden Anomaly (2018 Canon)** (`preset_jjk_world`, 2 greetings, 5 Power shortcuts, Marco persona, 15 Lorebook entries).
  - **Miraculous: Tales of Paris & The Eclipse** (`preset_miraculous_world`, 2 greetings, 6 Power shortcuts, Wessam/Vesper persona, 14 Lorebook entries).
- **Multiple Initial Messages (Alternate Greetings) & Chat Reset:** Extended Character cards with `alternateGreetings`, added greeting swiping (`< 1 / N >`) in the Chat header and first message before the first user reply, plus 1-click Chat Reset and 1-click "New Chat with Character" that auto-equips recommended Persona and linked Lorebooks.
- **Session Memory & Author's Note Drawer:** Added a collapsible **Session Memory & Author's Note** panel in the Chat Context Drawer featuring persistent long-term plot summaries, 1-click **Auto-Summarize Chat via Ollama**, and depth-injected **Author's Note** steering (configurable depth 2–3 messages before the latest user message).
- **Character Card Importer (`.json` & `.png`):** Added pure client-side TypeScript parsing for Character Card V2/V1 `.json` files and Tavern/Chub `.png` cards (extracting Base64 `chara` tEXt chunks and card artwork locally).

## [v1.0] - 2026-12-08
### Added
- **Core Architecture:** Pure static React + TypeScript + Vite application configured with `base: './'` for local and GitHub Pages hosting.
- **Ollama Local Backend:** Exclusive `http://localhost:11434` REST API integration with streaming `POST /api/chat`, automatic default model binding (`hf.co/bartowski/L3-8B-Stheno-v3.2-GGUF:Q4_K_M`) with fallback to the first installed model, and a live Connection & CORS Diagnostics panel (`OLLAMA_ORIGINS="*"`).
- **Full Arabic (الفصحى) & Bilingual Support:** Complete RTL/LTR UI switcher (`العربية` default / `English`), `dir="auto"` message rendering, and strict Modern Standard Arabic (الفصحى) roleplay directive mode alongside `English` and `Match User Input` modes.
- **Local Storage Engine:** IndexedDB persistence for Characters, Personas, Lorebooks, Chat Sessions, and Settings with full `.json` Export/Import backup.
- **Character / World Creator Studio:** Avatar upload, System/Narrator rules, toggleable Anti-Godmodding & Slow-Burn Enforcement, Personality/Lore, Scenario, First Greeting, `<START>` Example Dialogs, Linked Lorebooks, and Quick Power / Jutsu Shortcuts.
- **User Persona Manager:** Multiple personas with Avatar, Name, Pronouns, Public Description, and Hidden/Latent State.
- **Advanced Lorebook Engine:** Categorized entries (`Character`, `Location`, `Magic`, `Faction`, `Lore`, `Secret`, `World`, `Relationship`, `Item`), Arabic-normalized keyword scanner (stripping Tashkeel and normalizing Alef/Ya/Ta Marbuta), configurable scan depth & token budget, plus Obsidian `.md` and `.json` importers.
- **High-Control RPG Chat Interface:** Rich Markdown rendering for `*actions*` and `"dialogue"` / `«dialogue»`, response Swipes (regenerate & cycle), message Edit/Delete/Branch, Continue generation, Stop streaming, Quick Power/Jutsu bar, and Context Inspector modal.
