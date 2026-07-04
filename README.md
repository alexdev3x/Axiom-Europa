# Axiom-Europa — ModelHub.eu Minimalistic Interface

Minimalistische Frontend-Oberfläche für **ModelHub.eu**, eine Multi-Model AI Chat
Plattform (Claude, GPT-4, Gemini, Mistral) mit EU-Datenhaltung.

## Seiten

| Seite | Datei | Inhalt |
|---|---|---|
| Landing | `index.html` | Hero, Features, Pricing, Footer |
| Registrieren | `signup.html` | Sign-Up-Formular mit Passwort-Stärke-Anzeige |
| Anmelden | `login.html` | Login-Formular, Social-Auth-Buttons |
| Dashboard | `app.html` | Chat mit Model-Auswahl, Comparison Mode, Sidebar |
| Einstellungen | `settings.html` | Profil, Präferenzen, Abrechnung, Nutzung |

## Ausprobieren

Kein Build-Schritt, keine Abhängigkeiten — einfach öffnen:

```bash
# direkt im Browser öffnen …
open index.html

# … oder mit einem lokalen Server
python3 -m http.server 8000
```

## Features (gemockt, ohne Backend)

- **Multi-Model Chat** mit Model-Dropdown und simulierten Antworten
- **Comparison Mode**: zwei Models nebeneinander, gleicher Prompt an beide
- **Conversation History** in der Sidebar (localStorage, mit Löschen)
- **Auth-Flow**: Sign Up / Login / Logout mit Mock-JWT in localStorage
- **Free-Tier-Limit**: 10 Messages/Tag mit Message-Counter und Upgrade-Popup
- **Einstellungen**: Theme (Light/Dark), Sprache, Default Model, Auto-Save
- **Responsive**: Sidebar wird auf Tablet/Mobile zum Hamburger-Menü,
  Comparison-Spalten stapeln sich auf Mobile

## Design

Umsetzung der Spezifikation: Indigo `#6366F1` / Violett `#8B5CF6` als
Markenfarben, Grün `#10B981` für CTAs, Inter-Typografie, Karten mit 12px-Radius,
Buttons mit 8px-Radius und Hover-Schatten. Alle Icons sind Inline-SVGs im
Feather-Stil — keine externen Abhängigkeiten.

Die Backend-Aufrufe (`/api/chat`, `/api/compare`, …) sind bewusst als Mocks
implementiert; die UI ist so strukturiert, dass sie später an echte Endpoints
angebunden werden kann.
