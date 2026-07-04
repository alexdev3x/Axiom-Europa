# Axiom-Europa

**Enterprise-grade AI chat interface with GDPR compliance and EU data residency.**

---

## Overview

Axiom-Europa is a production-ready, multi-model AI chat platform built for organizations requiring strict data governance. It supports Claude, GPT-4, Gemini, and Mistral with EU-based infrastructure and zero external dependencies.

### Key Capabilities

- **Multi-Model Integration** — Unified interface for leading AI providers
- **Model Comparison** — Side-by-side analysis for informed decision-making
- **Conversation Management** — Persistent history with local storage and auto-save
- **Enterprise Authentication** — Secure user provisioning and session management
- **GDPR Compliance** — EU data residency, no external dependencies, minimal data collection
- **Responsive Architecture** — Optimized for desktop, tablet, and mobile
- **Theme Customization** — Light and dark mode support

---

## Getting Started

**Requirements:** Modern web browser (no build tools, no package managers)

```bash
# Option 1: Direct file access
open index.html

# Option 2: Local development server
python3 -m http.server 8000
```

Navigate to `http://localhost:8000` in your browser.

---

## Architecture

| Component | Purpose |
|-----------|---------|
| `index.html` | Landing and onboarding |
| `signup.html` | User registration with validation |
| `login.html` | Authentication interface |
| `app.html` | Primary chat workspace |
| `settings.html` | User configuration and account management |

---

## Design System

- **Color Palette:** Indigo (#6366F1) · Violet (#8B5CF6) · Green (#10B981)
- **Typography:** Inter sans-serif
- **Iconography:** Inline SVG (Feather style)
- **Dependencies:** Zero external libraries

---

## Security & Compliance

- EU data residency enforcement
- No third-party tracking or analytics
- Client-side session management
- GDPR-aligned data handling

---

## License

Proprietary. All rights reserved.
