# Berl View Design

## Purpose

This design document captures the visual, typographic, and interaction direction for Berl View based on the premium digital brand experience of `allys.mu/en`.

The aim is to apply Allys’ clean property showcase styling to Berl View while preserving the immersive Gaussian splat viewer identity.

## Allys Design Source

Allys is built around a crisp white layout with strong teal and coral brand accents, editorial typography, and a calm, modern sense of space.

Key design qualities:

- Light, premium canvas paired with saturated accent color.
- Simple structured content sections: hero, services, featured listings, agent profiles, and contact.
- Strong use of whitespace, clean borders, and subtle shadows.
- Clear, direct calls to action with elegant button styling.

## Design Tokens & Style System

### Core Tokens

- Primary brand: `#007A87`
- Secondary brand: `#00A699`
- Accent / CTA: `#FF5A5F`
- Background: `#FFFFFF`
- Text: `#222222`
- Secondary text: `#717171`
- Border: `#EBEBEB`
- Hover surface: `#F7F7F7`
- Rounded corners: `0.5rem` (8px)
- Soft radius: `0.25rem` (4px)
- Strong shadow: `0 3px 14px rgba(0, 0, 0, 0.4)`
- Subtle shadow: `0 1px 2px rgba(0, 0, 0, 0.05)`

### Fonts

- Primary font family: `"Nunito Sans", system-ui, -apple-system, sans-serif`
- Editorial / display accents: `"Playfair Display", Georgia, serif`
- Alternate marketing fonts observed: `Montserrat`, `Cormorant Garamond`

### Typography Scale

- Body text: `16px`, `line-height: 24px`
- Small button / label text: `14px`, `font-weight: 500`
- Navigation / body links: `16px`, `font-weight: 400`
- Hero headline: `48px`, `font-weight: 700`, `letter-spacing: -2.4px`, `line-height: 45.6px`

### Layout & Spacing

- Standard nav height: `5rem`
- Container widths vary from `20rem` to `80rem`
- Consistent use of generous top/bottom padding and spaced section groups
- Smooth, structured grouping of hero, cards, and call-to-action blocks

## Color Palette

Primary brand

- `#007A87` — Teal primary action and interactive accent
- `#00A699` — Secondary bright teal
- `#FF5A5F` — Coral accent / highlight

Neutral supporting palette

- `#FFFFFF` — Canvas background
- `#F7F7F7` — Hover / surface layer
- `#EBEBEB` — Border / divider
- `#222222` — Primary text
- `#717171` — Secondary text
- `#F3F4F6` — Light surface tone
- `#E5E7EB` — Soft gray tone

Dark / contrast accents

- `#000000` / `#0D0D0D` — Deep contrast for overlay copy
- `#243462` / `#002654` — Graphic and editorial shading
- `#BBA339` / `#D4AF37` — Occasional premium metallic accent

## Typography

- Primary typeface is `Nunito Sans` for headings, body, navigation, and UI text.
- Display and editorial sections can use `Playfair Display` or `Cormorant Garamond` for a refined property brand feel.
- Headings are set with strong weight and tight letter spacing for a polished editorial voice.
- Body copy uses soft neutral gray and high contrast black for readability on white surfaces.
- Accent labels or badges use uppercase / small-caps styling with generous letter spacing.

## Component Style

### Header

- Clean, minimal top nav with text links and brand toggles.
- Transparent or white surface background with subtle border and rounded edges.
- Primary nav links are `16px`, weight `400`, with hover fill from `#F7F7F7`.

### Hero

- Hero uses a strong headline over a bright/white canvas or dark image overlay.
- Copy emphasizes premium positioning: "Built on legacy. Designed for life."
- Primary CTA uses `#007A87` with white text; secondary actions use muted outlines or secondary teal.

### Cards / Listings

- Card surfaces are white with `0.5rem` radius, thin border, and soft shadow.
- Image preview area sits above metadata line items and title.
- Metadata chips use uppercase small text with muted secondary text.
- Card actions link to deep content with a clear button style.

### Process / Service Blocks

- Simple numbered steps with bold labels.
- Minimal text, strong headings, and consistent spacing.
- Use subtle background fills or light gray panels for separation.

### Contact & CTA Panel

- High-contrast footer or contact panel with compact messaging.
- Strong action button in primary teal.
- Support copy in secondary text, with clear email or contact prompt.

## Interaction & Behavior

- Smooth anchor scrolling through sections.
- Hover states on links, buttons, and cards for interactive feedback.
- Responsive stacking on mobile with clear vertical rhythm.
- Maintain a calm, premium feel while keeping CTA emphasis strong.

## Implementation Notes

- Use Allys’ design tokens as a starting palette, then layer Berl View’s immersive branding on top.
- Keep the content structure clean and grid-based: hero, featured item, gallery, process, contact.
- Apply soft shadows and borders for premium card surfaces.
- Preserve the viewer-first experience by making model launch actions highly visible.
- Use bold teal/coral buttons for primary actions and neutral gray styling for secondary links.

## Future Enhancements

- Add an editorial "Featured Capture" section with large image and premium headline styling.
- Introduce agent-style / expertise sections to mirror Allys’ team profiles.
- Expand filtering and category nav for the project gallery.
- Add micro-interactions for hover states, card focus, and CTA transitions.
