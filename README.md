# CrystalTone

**See Your Sound, Heal Your Frequency.**

Sonic crystallography platform: real-time 3D visualization of sound frequencies, inspired by Dr. Masaru Emoto's water crystal research.

---

## Prototype preview (local)

Run the app locally:

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

### Deploy to Vercel (live preview)

Static MVP — no server. From the project root:

```bash
npx vercel
```

Or connect the repo at [vercel.com](https://vercel.com) and deploy. The app is served as static files (`index.html` + `lib/` + `shaders/`).

- **Positive/Healing frequencies:** Solfeggio, 432 Hz, Schumann, etc.  
- **Negative/Dissonant frequencies:** 666 Hz, 440 Hz, infrasonic, etc.  
- **6 patterns:** Crystal Sphere, Sacred Geometry, DNA Helix, Torus Field, Merkaba, Cymatics  
- **Live analysis:** Symmetry, Coherence, Resonance, Integrity, oscilloscope, spectrum  

---

## Project structure

| File | Purpose |
|------|--------|
| `index.js` | Local Express server for prototype |
| `index.html` | Main prototype UI (3D + Tone.js) |
| `CONTEXT.md` | Business requirements |
| `SPEC.md` | Technical specification |
| `AGENTS.md` | Agent roles and workflows |
| `IDEAS.md` | Future ideas |
| `cashflow.md` | Financial model placeholder |

---

## Docs

- **CONTEXT.md** – Business goals, tiers, metrics, go-to-market  
- **SPEC.md** – Stack (Node/Express, Next.js, Three.js, Tone.js, Prisma, Stripe), API, deployment  
- **AGENTS.md** – ARCHITECT, BACKEND, FRONTEND, THREED, AUDIO, etc.

---

## Tech (prototype)

- **Frontend:** HTML, CSS, JS; Three.js (r128), Tone.js (14.8) from CDN  
- **Server:** Express (static + index.html)  
- **Node:** 18+

Full stack (Next.js, Prisma, Stripe, etc.) is defined in SPEC.md for later implementation.
