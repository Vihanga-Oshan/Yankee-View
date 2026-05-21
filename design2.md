# Berl.dev Design Extraction For Berl View

Source: `https://berl.dev/`, fetched May 16, 2026.

## Visual Direction

Berl uses a calm, black-and-white software-studio identity with one strong digital accent: indigo moving into violet. The feel is clean, technical, confident, and minimal rather than luxury/editorial. The design avoids decorative serif typography and relies on bold sans-serif hierarchy, generous white space, thin black borders, rounded pills, and subtle neutral shadows.

## Typography

- Primary font: `Inter`, falling back to `ui-sans-serif`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`.
- Body default: `1rem`, relaxed line height around `1.5` to `1.75`, neutral gray.
- Hero heading: heavy sans, `font-weight: 800/900`, tight line height around `1.04`, normal to slightly tight tracking.
- Section headings: same sans family, `font-weight: 900`, no serif, tight line height.
- Navigation: small sans, `0.875rem` to `0.92rem`, `font-weight: 700`, black/neutral.
- Eyebrows: uppercase, `0.75rem`, `font-weight: 600`, letter spacing around `0.12em`, indigo.
- Cards: compact sans titles, `font-weight: 900`, neutral/black.

## Core Colors

- Page background: `#ffffff`.
- Foreground black: `#050505`.
- Text primary: `#050505`.
- Text secondary: `#525252`.
- Text muted: `#737373`.
- Surface: `#fafafa`.
- Soft surface: `#f5f5f5`.
- Border: black at 8-10% opacity, e.g. `rgba(0, 0, 0, 0.1)`.
- Primary accent: indigo `#4f39f6`.
- Accent hover: darker indigo `#432dd7`.
- Secondary accent: violet `#8d54ff`.
- Soft accent: `#eef2ff`.
- Footer background: black `#000000`.
- Footer text: neutral grays `#a1a1a1`, `#737373`, `#404040`.

## Gradients And Effects

- Main gradient style: `linear-gradient(90deg, #4f39f6, #8d54ff)` for highlighted words.
- Hero glow: very soft indigo wash, approximately `rgba(99, 102, 241, 0.06)` with large blur.
- Ripple/grid background: white cells with `#05050514` borders, masked radially so the center is most visible.
- Buttons: solid indigo pill with white text; hover darkens to indigo-700.
- Secondary buttons: white or translucent white with black border.

## Borders, Radius, Shadows

- Borders are thin, usually `1px solid rgba(0, 0, 0, 0.08-0.10)`.
- Navbar and CTAs use full pill radius.
- Cards use small to medium radii: `0.75rem` to `1rem`.
- Shadows are subtle and neutral:
- Soft card shadow: `0 2px 8px rgba(0,0,0,.04), 0 16px 32px rgba(0,0,0,.06)`.
- Button glow: `0 4px 20px rgba(99,102,241,.18)`.
- Hover shadow: `0 24px 70px rgba(0,0,0,.10)`.

## Implementation Notes For Berl View

- Do not use `Playfair Display` or editorial serif headings.
- Keep all layouts unchanged; only adjust typography, color tokens, borders, gradients, and shadows.
- Use one typography language everywhere: bold Inter/system sans for headings, regular Inter/system sans for copy.
- Keep Berl View model thumbnails and viewer behavior unchanged.
- Keep the site black/white first; use indigo-violet only for CTAs, links, highlights, icons, and small accents.
