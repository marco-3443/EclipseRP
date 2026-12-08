# EclipseRP (`v1.6`)
**إكليبس RP — محرك السرد والموسوعات | AI Roleplay & Lorebook Engine**

EclipseRP is a 100% static AI roleplay studio and Lorebook engine built with **React + TypeScript + Vite**, designed to run directly on **GitHub Pages** with zero local GPU setup via the **AI Horde (`v2`)** crowd-sourced cloud API, while storing all Characters, Personas, Lorebooks, and Chat Histories privately in browser IndexedDB.

## Key Features
- **AI Horde (`v2`) Cloud Text Engine:** Zero-setup uncensored roleplay (`nsfw: true`, `censor_nsfw: false`) using the free anonymous key (`0000000000`) or a free registered key (`https://aihorde.net/register`), with live online model discovery, auto-selection of the best roleplay models, live queue/ETA polling, and instant cancellation.
- **Full Modern Standard Arabic (`الفصحى`) & Bilingual UI:** Native `RTL` / `LTR` switcher (`العربية` default / `English`), strict MSA roleplay directive mode, and Arabic-normalized Lorebook keyword scanning (diacritic stripping + Alef/Ya/Ta Marbuta normalization).
- **Pre-Loaded Worlds Library:** Ready-to-play worlds (*Naruto: Shinobi Chronicles*, *Jujutsu Kaisen: Hidden Anomaly*, *Miraculous: Tales of Paris & The Eclipse*) with linked Personas, Universe/Story tags, 47+ Lorebook entries, Multiple Initial Greetings, and Quick Power/Jutsu shortcuts.
- **Session Memory & Author's Note:** Persistent per-session long-term plot memory with 1-click AI Horde Auto-Summarization and depth-injected Author's Note steering.
- **Local IndexedDB Storage & Importers:** Zero-backend persistence, full JSON backup export (`eclipserp-backup-YYYY-MM-DD.json`), Obsidian `.md` / `.json` Lorebook import, and Character Card V2 `.json` / Tavern `.png` import.

## Development & Static Build
```bash
npm install
npm run dev
npm run build
```
