# Commit Reel

Turn a public GitHub profile into a 26-second animated film, a poster, and a shareable developer report. A calendar becomes a skyline in **Commit City** or an ocean in **Git Tide**. Daily contribution volume drives the height of each block.

[Open Commit Reel](https://commit-reel.honest-basil-9043.chatgpt.site/) · [Watch a demo](https://commit-reel.honest-basil-9043.chatgpt.site/?demo=1&y=2027&lang=en&style=3&ratio=story) · [Explore a sample report](https://commit-reel.honest-basil-9043.chatgpt.site/?demo=1&y=2027&lang=en&view=report)

## Built with AI through vibe coding

I built Commit Reel through **vibe coding** with OpenAI Codex. I described how the animations should feel, tried each version in the browser, and shared screenshots and feedback. AI wrote the code and tests. One example of that process was the peak-day close-up. The busiest day was easy to miss on the full calendar, so the camera now moves toward that date and the surrounding blocks dim.

## Make a reel

1. Enter a personal GitHub username and a calendar year. Choose any year from 2008 through 9999. Future years use clearly labeled sample data until the year begins in UTC.
2. Pick a format, visual scene, palette and chapters. Pick a developer title from the matching suggestions or shuffle the choices. Choose an independent 3D icon if you like.
3. Play the film, download it, save a PNG poster, or share a link. The developer report has its own share button and opens without the player.

| Format | Export size |
| --- | --- |
| Square | 1080 × 1080 |
| Story | 1080 × 1920 |
| Portrait | 1080 × 1350 |
| Landscape | 1920 × 1080 |

The interface, report, video captions, titles and poster support English, Simplified Chinese, Traditional Chinese, Japanese, Spanish, French and Russian. The URL language codes are `en`, `zh`, `zh-TW`, `ja`, `es`, `fr` and `ru`.

## Explore the nine scenes

| Scenes | How the calendar appears |
| --- | --- |
| Emerald, Orbit, Sunset | Blocks form a grid, rings or a sunset landscape. |
| Heartbeat, Starlight, Infinity, Galaxy | One block per date traces a heart, a five-pointed star, a figure eight or spiral arms. Leap years use 366 blocks. |
| Commit City, Git Tide | A rider travels through a city of contributions, or a whale leaps from peak days on a calendar sea. |

The four shapes, Commit City and Git Tide share the new **Peak** camera move. The hosted demo may lag behind this repository. Run the current source locally to see all nine scenes.

## Run locally

Use Node.js 22.13 or newer and npm. No GitHub token, database, desktop video editor or separate rendering service is needed.

```sh
git clone https://github.com/comfyui-wiki/commit-reel.git
cd commit-reel
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The demo works without a GitHub lookup. A production deployment needs a Next.js server for the avatar, public calendar and repository fallback routes.

```sh
npm test
npm run check
npm run build
npm start
```

To preview the heart with sample data, open [Heartbeat on localhost](http://localhost:3000/?demo=1&y=2028&lang=en&style=5&parts=0124) while the development server is running. Select **Peak** on the timeline to watch the camera move.

## What the numbers mean

| Metric | Source and scope |
| --- | --- |
| Contributions | The public GitHub calendar can include commits, pull requests, reviews, issues and anonymized contributions. Weeks start on Sunday. Partial weeks at the year boundaries count. |
| Public commits | GitHub commit search filters by author and author date, excludes merges and covers indexed default branches. This can differ from calendar contributions. |
| Lines added and removed | A sample of up to three recent, readable matching commits. The report lists the sample size. Annual totals are never extrapolated from it. |
| New repositories | Currently public, owned, non-fork repositories created in the selected UTC year. Deleted, transferred-away and private repositories are outside this scope. |
| Stars and forks | Current cumulative totals. The most starred new repository and the all-time leader are ranked separately. |
| Languages | Repository count by primary language for public non-forks whose latest push falls in the chosen year. Percentages use only repositories with a known language. Later pushes can change historical results. |
| Titles | 31 playful rules based on activity, featured repository names and milestones. Each matching title has a short explanation. |

[GitHub contribution rules](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference) · [Repository API](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user) · [Commit search](https://docs.github.com/en/rest/search/search#search-commits)

## Privacy and limits

- The browser requests public GitHub data directly for repositories and code statistics. A same-origin fallback can load repository metadata on a connection failure. Calendar and avatar requests use same-origin routes. No passwords or tokens are requested.
- Unauthenticated API limits, hidden calendars and network errors can restrict what is visible. Project chapters are skipped for accounts with more than 1,200 repositories. Missing data is marked unavailable. Try again later if GitHub limits requests.
- During local development, an optional `.local/public-summary.json` snapshot can supply previously fetched public project and code summaries for a matching account and year for up to 30 minutes. The report displays its timestamp. Git ignores this directory, and production does not use it.
- Session storage caches successful project and code summaries for 30 minutes. Up to three saved configurations per profile and year stay in local browser storage.
- A shared URL carries public profile and presentation settings. Opening it refreshes public data, so results can change. A downloaded file preserves the rendered version.
- Canvas renders frames on the viewer’s device. WebCodecs and mp4-muxer export H.264/AAC MP4 when supported. MediaRecorder provides a browser-dependent fallback, including WebM. Keep the tab open during export.

## Source map

- `app/page.tsx` and `app/report.tsx` contain the editor and report.
- `app/api` contains the three server endpoints.
- `lib/movie.ts`, `lib/stage.ts`, `lib/journeys.ts` and `lib/frames.ts` draw the animation and layouts.
- `lib/shapes.ts` maps dates to the four silhouettes. `lib/spotlight.ts` controls the peak-day camera and lighting.
- `lib/recap.ts`, `lib/projects.ts` and `lib/code-stats.ts` define metric boundaries.
- `lib/i18n.ts`, `lib/translations.ts` and `lib/europe.ts` contain localization.
- `public` contains the icon and two encodings of the original soundtrack.

## Inspiration

[Isometric Contributions](https://github.com/jasonlong/isometric-contributions) inspired the contribution landscape. [Git Reel](https://github.com/TarunSinghChauhan/Git-Reel) inspired the developer story and language breakdown. Commit Reel is an independent project.
