<div align="center">
  <img src="assets/Malars_Logo_Asset_Pack/01_Primary_Logo/01_RGB_Digital/03_JPG/malars-primary-logo-dark-rgb-original-on-maroon-maroon-bg.jpg" alt="Malar's Makeover Studio — Primary Logo" width="380" />
  <h1>Malar's Makeover Studio — Brand Identity Suite</h1>
  <p>Official logo suite, 16-page brand guidelines PDF, web favicons, and interactive brand studio for <strong>Malar's Makeover Studio</strong>.</p>
</div>

---

## Repository Structure

```text
malars-makeover-brand-suite/
├── README.md
├── .gitignore
├── .gitattributes
├── assets/
│   ├── Malars_Logo_Asset_Pack/              # Complete production asset kit (145 files)
│   │   ├── Malars_Logo_Guide.pdf            # 16-page official guidelines PDF
│   │   ├── 01_Primary_Logo/                 # Ribbon 'M'-Butterfly crest + MALAR'S MAKEOVER • STUDIO
│   │   │   ├── 01_RGB_Digital/              # SVG (5), PNG Transparent (512–4096), JPG (14), WEBP (512–4096)
│   │   │   └── 02_CMYK_Print/               # DeviceCMYK EPS & press-ready vector PDF
│   │   ├── 02_Logo_Mark/                    # Standalone butterfly crest
│   │   │   ├── 01_RGB_Digital/              # SVG, PNG Transparent, JPG (14), WEBP
│   │   │   └── 02_CMYK_Print/               # DeviceCMYK EPS & press-ready vector PDF
│   │   └── 03_Favicon_and_App_Icons/        # favicon.ico, favicon-96.png, favicon.svg, apple-touch-icon.png, icon-1024.png, setup.html
│   └── Malars_Logo_Asset_Pack.zip           # Compressed archive of Malars_Logo_Asset_Pack/ (25.3 MB)
├── docs/
│   └── Malars_Logo_Guide.pdf                # Quick-access master brand guidelines PDF
└── web/
    ├── studio-website/                      # Public Malar's Makeover Studio React + Vite website (deployed at root GitHub Pages URL)
    ├── brand-studio/                        # React + TypeScript + Vite brand showcase app (deployed at /brand-studio/)
    └── brand-identity-studio.html           # Standalone offline interactive brand studio (deployed at /showcase.html)
```

## Live GitHub Pages

- **Studio Website:** https://vaishnavkuttan.github.io/malars-makeover-brand-suite/
- **Interactive Brand Studio:** https://vaishnavkuttan.github.io/malars-makeover-brand-suite/brand-studio/
- **Offline Brand Showcase:** https://vaishnavkuttan.github.io/malars-makeover-brand-suite/showcase.html

---

## Official Brand System

| Token | Role | HEX | RGB | CMYK |
| :--- | :--- | :---: | :---: | :---: |
| **Bridal Ivory** | Canvas & Dark-Mode Emblem | `#FAF6F0` | `250, 246, 240` | `0, 2, 4, 2` |
| **Imperial Gold** | Highlight Foil & Accents | `#D4AF37` | `212, 175, 55` | `0, 17, 74, 17` |
| **Royal Maroon** | Primary Ground & Ink | `#4A0E17` | `74, 14, 23` | `0, 81, 69, 71` |
| **Deep Antique Gold** | Light-Ground Foil | `#8A6A12` | `138, 106, 18` | `0, 23, 87, 46` |

- **Primary Typography:** `Cinzel` (`MALAR'S`) paired with `Montserrat` (`MAKEOVER • STUDIO`)
- **Clear Space Rule:** `0.1X` minimum exclusion margin on all sides (`120px` min digital / `30mm` min print)

---

## Usage & Quick Start

- **Brand Guidelines & Print Mockups:** Open [`docs/Malars_Logo_Guide.pdf`](docs/Malars_Logo_Guide.pdf)
- **Instant Offline Showcase:** Double-click [`web/brand-identity-studio.html`](web/brand-identity-studio.html) in any browser
- **Interactive React Studio (Local Dev):**
  ```bash
  cd web/brand-studio
  npm install
  npm run dev
  ```
- **Production Build:** Pre-built static bundle lives in [`web/brand-studio/dist/`](web/brand-studio/dist/) (`base: './'`). Rebuild anytime with:
  ```bash
  cd web/brand-studio
  npm run build
  ```

---

## Pushing to GitHub

> Note: Every file in this repository is under GitHub's `100 MB` per-file limit (the largest files are the 10 uncompressed CMYK `.eps` files at `26–40 MB` each, totaling `~350 MB` unpacked).

```bash
git init -b main
git add .
git commit -m "chore: organize Malar's Makeover Studio brand identity suite"
git remote add origin https://github.com/Vaishnavkuttan/malars-makeover-brand-suite.git
git push -u origin main
```
