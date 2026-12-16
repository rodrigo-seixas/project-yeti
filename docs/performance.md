# PROJECT YETI — Performance measurements

Target (confirmed 2026-12-16): stable 60 fps on current desktop Chrome, Edge and Firefox; initial load under 3 s.

## 2026-12-16 — Vertical slice build

| Measure | Result | Notes |
|---|---|---|
| Frame rate during a run | 59–60 fps average, p95 frame 16.7 ms | 10 s sample, 2 runs, headless Chromium with **software** WebGL (SwiftShader) on a 4-core cloud machine. A real GPU should do at least as well. |
| Page load to game canvas | 0.5–0.6 s | Local server, so it excludes network time |
| Download size | JS 1.2 MB (≈330 KB gzipped), sprites ≈80 KB, CSS < 1 KB | Phaser is almost all of the JS |
| Estimated load on 10 Mbit/s | ≈0.4 s transfer + ≈0.5 s start ≈ 1 s | Well under 3 s |

**Verdict:** meets the target on Chromium. **Not measured yet:** Firefox and Edge on real hardware; check during the vertical slice playtest by asking players which browser they used and whether anything stuttered.

**Later optimisation (not needed now):** Phaser's full build dominates the bundle; a custom Phaser build could cut it if load time ever matters.

## How to measure again

Run `npm run build && npx vite preview`, open the game, and use the browser's Performance panel (or an rAF frame counter) for 10 s of play.
