# EclipseRP (`v1.5`)
**إكليبس RP — محرك السرد المحلي | Local-First AI Roleplay & Lorebook Engine**

EclipseRP is a 100% static, local-first AI roleplay studio and Lorebook engine built with **React + TypeScript + Vite**, designed to run directly from `localhost` or **GitHub Pages** while connecting exclusively to your local **Ollama** instance (`http://localhost:11434`).

## Key Features
- **100% Local Ollama Streaming:** Automatically binds to `hf.co/bartowski/gemma-2-9b-it-GGUF:Q4_K_M` (falling back to the first installed model) with 6GB VRAM optimized `num_ctx: 6144`, real-time `POST /api/chat` streaming, and a live CORS Diagnostics modal.
- **Full Modern Standard Arabic (`الفصحى`) & Bilingual UI:** Native `RTL` / `LTR` switcher (`العربية` default / `English`), strict MSA roleplay directive mode, and Arabic-normalized Lorebook keyword scanning (diacritic stripping + Alef/Ya/Ta Marbuta normalization).
- **Pre-Loaded Worlds Library:** Ready-to-play worlds (*Naruto: Shinobi Chronicles*, *Jujutsu Kaisen: Hidden Anomaly*, *Miraculous: Tales of Paris & The Eclipse*) with linked Personas, 47+ Lorebook entries, Multiple Initial Greetings, and Quick Power/Jutsu shortcuts.
- **Session Memory & Author's Note:** Persistent per-session long-term plot memory with 1-click Ollama Auto-Summarization and depth-injected Author's Note steering.
- **Local IndexedDB Storage & Importers:** Zero-backend persistence, full JSON backup export (`eclipserp-backup-YYYY-MM-DD.json`), Obsidian `.md` / `.json` Lorebook import, and Character Card V2 `.json` / Tavern `.png` import.

## Development & Static Build
```bash
npm install
npm run dev
npm run build
```

## Ollama CORS Configuration (for GitHub Pages / Browser Access)
- **Windows PowerShell:**
  ```powershell
  $env:OLLAMA_ORIGINS="*"; ollama serve
  ```
- **Linux / macOS:**
  ```bash
  OLLAMA_ORIGINS="*" ollama serve
  ```
