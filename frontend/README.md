# RaktKhoj Web: mobile-first frontend

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router. Installable as a PWA (manifest + icons).

## Run
```bash
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:8080 (your Spring Boot backend)
npm run dev                 # http://localhost:5173
```
Start the backend first (`docker compose up -d db && mvn spring-boot:run`). To try it on your phone, open the site via your PC's LAN IP, or use your browser's mobile view.

```bash
npm run build               # type-check + production build in dist/
API_URL=http://localhost:8080 npm run smoke
                            # runs the whole flow against a LIVE backend through src/lib/api.ts
```
`npm run smoke` is the quickest way to confirm the frontend and backend agree on the API.

## Screens
| Route | What it does |
|---|---|
| `/` | Home with the big **Find Blood Now** button |
| `/find` | Blood group, then location, then nearby blood banks. If banks are far or out of stock: "Blood banks too far? **Search donors near you**" |
| `/request/details` | Patient name, age, gender, units, hospital (login required) |
| `/request/message` | Auto-generated message, optional note, radius, "N eligible donors will be notified", **Send** |
| `/request/:id` | Live donor cards (polls every 8 s). Accepted donors show **Call / WhatsApp / Share**; mark fulfilled |
| `/donor` | Donor signup (with consent) or profile: eligibility status, availability toggle, "I donated today" |
| `/inbox` | Donor's matched requests; **I can donate** leads to the "donated in last 3 months?" check, then the requester's contact |
| `/login` | Phone OTP (demo mode shows the OTP on screen) |

## Code map
```
src/lib/api.ts      one typed fetch client for every endpoint (errors, token, 401 expiry)
src/lib/auth.tsx    login state (JWT in localStorage)
src/lib/draft.tsx   in-progress request (sessionStorage, survives refresh and login redirect)
src/components/     Layout + bottom nav, BloodGroupPicker, LocationPicker, RequireAuth, ui bits
src/pages/          one file per screen above
scripts/smoke.ts    end-to-end API check
```

## Deploy (Vercel or Netlify, free tier)
1. Push this folder to GitHub.
2. Import it in Vercel/Netlify (framework: Vite, build `npm run build`, output `dist`).
3. Set env var `VITE_API_URL` to your deployed backend URL. Set `VITE_DEMO_MODE=false` for a real launch.

`vercel.json` and `public/_redirects` already handle SPA routing. Backend CORS is open for the demo; restrict it to your frontend's domain later. "Use my current location" needs HTTPS, which both hosts provide.

## Known demo shortcuts
Polling instead of push · no service worker or offline mode · English only · the backend has no `GET /requests/{id}`, so the request header on the status page comes from the browser session.
