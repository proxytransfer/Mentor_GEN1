# PãoFit — Visual reference archive

This folder indexes the visual reference assets retained in the repository.

## Assistant-created assets already archived

These are original vector assets authored during REV 2.2 and retained in `/assets`:

| Asset | Repository path | Purpose |
|---|---|---|
| Horizontal PãoFit lockup | `assets/pao-fit-performance-horizontal.svg` | Header and footer |
| Vertical PãoFit lockup | `assets/pao-fit-performance-vertical.svg` | Splash / brand collateral |
| PF app icon | `assets/pf-app-icon.svg` | App icon and favicon |
| Web app manifest | `manifest.webmanifest` | Install metadata |

## User-supplied source references

The conversation included:
1. PãoFit Performance brand identity board (PF silver/neon-lime logo and palette).
2. Dark nutrition / fitness mobile-app interface reference.

The original uploaded image binaries are not currently available to the repository file-ingestion tool. They are therefore **not copied or represented as archived source files here**. Re-upload the original image files (not screenshots compressed by the chat, if the originals are available) so they can be committed unchanged under `docs/references/user-supplied/`.

## Logo typography fidelity

The REV 2.2 SVG lockups are vector reconstructions. Their wordmark currently uses live SVG text, not outlined glyph paths, and is not an exact crop of the user's original logo. Do not treat the reconstructed text as the final master logo. The source logo image is required to crop the exact wordmark or accurately trace/outline the custom lettering.

## Archiving rules

- Keep user-supplied source images unchanged.
- Keep assistant-authored variants in a separate folder and label them as generated/reconstructed.
- Never overwrite the original source with an optimized, cropped, or traced derivative.
- Record dimensions, format, and SHA-256 for every archived raster source when the files are added.
