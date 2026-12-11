# Start Strong – Calisthenics für Einsteiger

Eine kleine, anfängerfreundliche Web-App: **12 Wochen, 3 Einheiten pro Woche, ohne Geräte** – von 0 auf 100.

- Animierte Übungsfiguren für alle Stufen: 3D-Puppe (three.js, lokal gebündelt, drehbar) oder 2D-Strichfigur, umschaltbar
- Geführtes Training mit Anleitung, Satz-Tracking, Pausen- und Halte-Timer
- Jede Übung hat Stufen (z. B. Wand-Liegestütze → Liegestütze). Nach jeder Übung gibst du Feedback („zu leicht / passt / zu schwer"), die App passt die Stufe an
- Plan-Übersicht, Übungsbibliothek, Fortschritt & Verlauf
- Läuft komplett im Browser, Daten bleiben lokal (`localStorage`) – kein Backend, keine Accounts
- Installierbar als PWA auf dem Handy (Browser-Menü → „Zum Startbildschirm")

## Lokal starten

```bash
python -m http.server 8000 --directory public
# → http://localhost:8000
```

## Als Container betreiben

```bash
docker compose up -d --build
# → http://<server>:3123
```

Alternativ ohne Compose:

```bash
docker build -t start-strong .
docker run -d --name start-strong --restart unless-stopped -p 3123:80 start-strong
```

### Fertiges Image aus GitHub

Der Workflow `.github/workflows/docker.yml` baut bei jedem Push auf `main` ein Image und legt es in die GitHub Container Registry:

```bash
docker run -d --name start-strong --restart unless-stopped -p 3123:80 \
  ghcr.io/<github-name>/calisthenics-app:latest
```

(Das Paket muss in GitHub unter *Packages → Package settings* auf „public" stehen, sonst ist vorher ein `docker login ghcr.io` nötig.)

Hinter einem Reverse Proxy (Traefik, Caddy, nginx Proxy Manager) einfach auf Container-Port 80 weiterleiten. Für Installation als PWA und Wake-Lock ist HTTPS nötig.

## Struktur

```
public/        statische App (index.html, style.css, app.js, figures.js = Posen + 2D, viewer3d.js = 3D, vendor/ = three.js)
nginx.conf     nginx-Konfiguration
Dockerfile     nginx:alpine + statische Dateien
```

Hinweis: Bei Beschwerden oder Vorerkrankungen vorher ärztlichen Rat einholen.
