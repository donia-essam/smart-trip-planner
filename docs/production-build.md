# Production build record

Command: `npm run build`  
Result: succeeded on 2026-12-11 with Vite 7.3.8 and PWA plugin 1.3.0.

The build emitted separate modal chunks, which confirms that both modal imports are split from the initial application entry:

| Output chunk | Raw size | Gzip |
| --- | ---: | ---: |
| `assets/ActivityDetailModal-CYR9o2JT.js` | 4.25 kB | 1.65 kB |
| `assets/ConflictModal-DbQfFqdi.js` | 3.17 kB | 1.38 kB |
| `assets/index-COjW96ux.js` | 245.03 kB | 76.58 kB |

The PWA build generated `dist/sw.js` and precached 13 entries (637.86 KiB). The exact hashed names change on later builds. The command output is recorded here; the assignment’s requested terminal screenshot still needs to be captured for the final submission packet.
