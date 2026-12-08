# Fluggruppe Aletsch — Website

Moderne, statische Website für die Fluggruppe Aletsch, gebaut mit [Hugo](https://gohugo.io/) und bei Infomaniak gehostet.

## Lokale Entwicklung

### Voraussetzungen

- [Hugo](https://gohugo.io/installation/) (v0.165.0+)

```bash
# macOS
brew install hugo
```

### Entwicklungsserver starten

```bash
hugo server
```

→ Website öffnet sich unter **http://localhost:1313/** mit Live-Reload.

### Produktions-Build

```bash
hugo --minify
```

→ Ausgabe im Ordner `public/`

## Deployment

Jeder Push auf den `main`-Branch baut die Website mit Hugo und lädt das Ergebnis automatisch via FTPS zu Infomaniak hoch. Der Workflow liegt unter `.github/workflows/deploy.yml`.

**Einmalige Einrichtung in GitHub:**
1. Im Repository unter **Settings → Secrets and variables → Actions** vier Repository-Secrets anlegen:
   - `INFOMANIAK_FTP_SERVER`: FTP-Hostname aus dem Infomaniak Manager
   - `INFOMANIAK_FTP_USERNAME`: Benutzername des FTP-Kontos
   - `INFOMANIAK_FTP_PASSWORD`: Passwort des FTP-Kontos
   - `INFOMANIAK_FTP_SERVER_DIR`: FTP-Pfad zum Webverzeichnis dieser Website, inklusive abschliessendem `/`
2. Der FTP-Zugang muss FTPS auf Port 21 erlauben. Das Zielverzeichnis muss der Webroot der Website sein.
3. Die Domain `fluggruppe-aletsch.ch` muss bei Infomaniak auf dieses Webhosting zeigen.
4. Falls GitHub Pages bisher aktiv war, kann es unter **Settings → Pages** deaktiviert werden.

Zugangsdaten nicht in den Quellcode oder in Chat-Nachrichten schreiben. Bei einem Fehler den GitHub-Action-Lauf unter **Actions** öffnen und die FTP-Einstellungen im Infomaniak Manager prüfen.

## Inhalte bearbeiten

→ Siehe **[BEARBEITUNGSANLEITUNG.md](BEARBEITUNGSANLEITUNG.md)** (auf Deutsch, für nicht-technische Benutzer)

## Struktur

```
content/          ← Alle Seiteninhalte (Markdown)
  _index.md       ← Startseite
  blog/           ← News-Beiträge
  club/           ← Club-Seiten
  flugmekka/      ← Flugmekka-Seiten
  ...
layouts/          ← HTML-Templates (nur für Entwickler)
static/           ← CSS, JS, Bilder
hugo.toml         ← Sitekonfiguration
```

## Kontakt

Fragen zur Website: [info@fluggruppe-aletsch.ch](mailto:info@fluggruppe-aletsch.ch)
