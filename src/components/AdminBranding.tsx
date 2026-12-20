import React from 'react'

/**
 * Reskins Payload's admin UI with Namusté's brand (fonts, color tokens, radius)
 * by overriding Payload's own CSS custom properties — no component forking needed.
 * Loosely modeled on Medium's editorial feel: serif headlines, soft rounded chrome,
 * generous whitespace, a single confident accent color.
 */
export const AdminBranding: React.FC = () => (
  <>
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Newsreader:ital@0;1&display=swap"
    />
    <style>{`
      :root,
      html[data-theme='light'] {
        --font-body: 'Plus Jakarta Sans', 'DM Sans', -apple-system, sans-serif;
        --theme-bg: #FFFFFF;
        --theme-text: #0B0F0D;
        --theme-input-bg: #FFFFFF;
        --theme-success-500: #2F6E1A;
        --theme-success-600: #255A15;
        --theme-success-400: #4E9A2E;
        --theme-success-300: #76C043;
        --theme-success-100: #E6F3DC;
        --theme-success-50: #F2F9EC;
      }

      html[data-theme='dark'] {
        --font-body: 'Plus Jakarta Sans', 'DM Sans', -apple-system, sans-serif;
        --theme-bg: #0A0D0C;
        --theme-text: #F5F5F0;
        --theme-success-500: #76C043;
        --theme-success-400: #9BEA16;
        --theme-success-300: #B6F24F;
      }

      :root {
        --style-radius-s: 6px;
        --style-radius-m: 10px;
        --style-radius-l: 16px;
      }

      /* Medium-style editorial headlines: serif, a touch of air, no shouting */
      h1 {
        font-family: 'Newsreader', 'Playfair Display', Georgia, serif !important;
        font-weight: 400 !important;
        letter-spacing: -0.01em;
      }

      /* Softer, more confident primary actions */
      .btn--style-primary {
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .btn--style-primary:hover {
        transform: translateY(-1px);
      }

      /* Calmer card/table chrome, closer to Medium's flat-but-soft surfaces */
      .card,
      .collection-list,
      .dashboard__card {
        box-shadow: none;
      }
    `}</style>
  </>
)
