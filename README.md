# AFTERGLOW · 逐夜湾

[**Play AFTERGLOW ↗**](https://afterglow-green.vercel.app/)

[![A turquoise Sora GT on Sunset Boulevard, with neon-lit buildings, palm trees and a golden sun reflected across the bay](docs/images/afterglow-cover.webp)](https://afterglow-green.vercel.app/)

**AFTERGLOW** is an open-city arcade driving game set in a fictional coastal city bathed in sunset colors. Cruise along the waterfront, drift through neon-lit streets, explore on foot and switch vehicles. Race against the clock, deliver parcels or escape pursuing patrol cars directly in your browser.

## Explore the city

- **Open-city exploration** — Drive or walk along coastal roads, downtown streets and through parks. Set a destination on the city map or collect 15 star rings in free roam.
- **Arcade driving** — Switch between the Sora GT, Comet R and Terra 4, customize your car's paint, drift around corners and use nitro to accelerate.
- **Timed missions** — Race through five checkpoints or collect and deliver a parcel to earn rewards.
- **Police pursuits** — Evade patrols as your wanted level rises and maintain enough distance to escape.
- **Saved progress** — Earnings, completed missions, best race time and collected star rings are saved locally in your browser.

Play with desktop keyboard or mobile touch controls. No downloads, accounts or installation are required.

| Explore on foot | Escape a police pursuit |
| --- | --- |
| ![Exploring a neon-lit Nanyang Street intersection on foot beside a yellow Comet R](docs/images/on-foot.webp) | ![Rear-facing camera view of a yellow Comet R being pursued by a police car through city streets](docs/images/police-pursuit.webp) |

## Controls

| Action | Controls |
| --- | --- |
| Accelerate / brake / reverse | `W` / `S` or `↑` / `↓` |
| Steer | `A` / `D` or `←` / `→` |
| Drift / handbrake | `Space` |
| Nitro boost / run on foot | `Shift` |
| Enter / exit a vehicle | `F` |
| Move on foot | `W` / `S` to move, `A` / `D` to turn |
| Look around / look behind | Drag the scene / hold `C` |
| Map and missions / pause | `M`, `P` or `Esc` |
| Return to the road | `R` |

Touch controls appear automatically on mobile devices.

## Built with

| Area | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3 and vanilla JavaScript |
| Graphics | Canvas 2D API and procedural city rendering |
| Sound | Web Audio API with browser-generated engine sounds and effects |
| Typography | Self-hosted Barlow Condensed |
| Hosting | Vercel |

The game has no external runtime dependencies, backend, API keys or build step.

## Run locally

Install Python 3, then clone the repository and serve the project directory.

```bash
git clone https://github.com/Max-code0101/afterglow.git
cd afterglow
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. Press `Ctrl+C` to stop the server.

## Deployment

AFTERGLOW is hosted on Vercel. With the configured GitHub integration, pushes to `main` trigger automatic production deployments.

| Setting | Value |
| --- | --- |
| Framework preset | Other |
| Root directory | `./` |
| Output directory | `.` |
| Build command | Not required |
| Environment variables | Not required |

## Credits

Barlow Condensed by the Barlow Project Authors is distributed under the SIL Open Font License 1.1. See [OFL.txt](OFL.txt) for the full license.
