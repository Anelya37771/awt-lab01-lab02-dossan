# Advanced Web Technologies — Labs 01, 02, 05, 08 & 09

- **Full name:** Anelya Dossan
- **Group:** IT3-2301
- **Lab number:** 01, 02, 05, 08, 09

# Course Catalog

A course catalog built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS and shadcn/ui. Since Lab 5 the data comes from the FastAPI backend `course-catalog-api` (a separate repository).

## How to run

The backend must be started first, then the frontend. Use two terminal windows.

**1. Backend** (`course-catalog-api`, Python 3.10+):

```bash
cd course-catalog-api
python3 -m venv .venv            # only the first time
source .venv/bin/activate        # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt  # only the first time
fastapi dev main.py
```

The API runs at http://localhost:8000 (docs: http://localhost:8000/docs).

**2. Frontend** (`course-catalog`, Node.js 20+):

```bash
cd course-catalog
npm install
npm run dev
```

Open **http://localhost:3000**. Use exactly this address: the backend allows only the origin `http://localhost:3000`, so `127.0.0.1:3000` or port 3001 will be blocked by CORS.

To verify the production build (works even with the backend off):

```bash
npm run build
```

### Environment variables

Create a `.env.local` file in the project root (next to `package.json`). It is not committed to git.

```env
API_URL=http://localhost:8000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

| Variable | Used by | Why |
| --- | --- | --- |
| `API_URL` | server code: `lib/courses.ts` (`getCourses`, `getCourse`) | visible only on the Next.js server |
| `NEXT_PUBLIC_API_URL` | Client Components: `ElectiveFilter`, `LikeButton`, `EnrollForm` | built into the browser JavaScript, so it must never hold secrets |

Restart `npm run dev` after creating the file.

## Lab 1 — Routes and components

- Routes: `/` (home), `/about`, `/courses` (course list), `/courses/[id]` (course detail, dynamic route).
- `app/courses/page.tsx` and `app/courses/[id]/page.tsx` are Server Components that `await` the data directly, no `useEffect`.
- `app/courses/[id]/page.tsx` awaits `params` (a `Promise<{ id: string }>` in Next.js 16).
- `app/courses/[id]/loading.tsx` shows a loading state; `app/courses/not-found.tsx` is shown when `notFound()` is called for an unknown course id (try `/courses/does-not-exist`).
- `components/CourseCard.tsx` is a Server Component; the whole card navigates via `next/link`.

## Lab 2 — Styling

- Installed shadcn/ui (`button`, `card`); `CourseCard` is rebuilt with `Card`, `CardHeader`, `CardTitle`, `CardContent` and `Button` and stays a Server Component.
- `/courses` is a responsive grid: 1 column on phones, 2 from 640px, 3 from 1024px, 4 from 1280px.
- Navigation lives in `components/NavBar.tsx` (a Client Component) — hover state plus highlighting of the current page via `usePathname()`.
- Cards, navigation and the course list follow the system dark mode via `dark:` classes.

## Lab 5 — Frontend and backend integration

- `lib/courses.ts`: `getCourses()` and `getCourse()` request the backend with `cache: "no-store"`, check `res.ok`, and `getCourse` returns `undefined` on 404. The mock array and the 300 ms delay are removed.
- `/courses` and `/courses/[id]` get their data on the Next.js server, so these requests don't need CORS. Both are dynamic (ƒ) in the build table.
- `app/courses/error.tsx`: shown when the backend is unavailable; the "Try again" button uses `retry` (Next.js 16.3+) to request the data again without a page reload.
- `components/ElectiveFilter.tsx` + `app/filter/page.tsx` (a "Filter" link in `NavBar`): a Client Component with SWR. The "Electives only" checkbox requests `?is_elective=true` straight from the browser.
- `components/LikeButton.tsx`: sends `POST /courses/{id}/like` and shows the number from the server's response, so the like survives a reload.
- `components/EnrollForm.tsx`: sends `POST /enrollments` with a JSON body, shows the enrollment number, and on 422 shows the server's message.

## Lab 9 — Login: Server Action, httpOnly cookie, proxy.ts, data access layer

The token never reaches the browser's JavaScript (BFF scheme): the login Server Action sends
the form to the API's `POST /auth/login`, gets `access_token` and puts it into an httpOnly
cookie; pages and Actions read it on the Next.js server and call the API with
`Authorization: Bearer …`. Requires the API from `course-catalog-api` (Lab 9) with demo users
(`python seed_users.py`), e.g. `aigerim@example.com` / `aigerim-demo-pass`.

| File | Role |
|------|------|
| `lib/session.ts` | the only place that knows the cookie: `saveToken` (`httpOnly`, `secure`, `sameSite: "lax"`, `path: "/"`, `maxAge: 900`), `readToken`, `deleteSession`; `import "server-only"` |
| `app/login/actions.ts` | `login` Server Action: form → `/auth/login` (`URLSearchParams`, not JSON), one error text, `redirect("/account")` |
| `app/login/page.tsx` | client form with `useActionState`: keeps the e-mail after an error, `role="alert"` message, disabled button while pending |
| `lib/dal.ts` | `verifySession()` (React `cache`): no token or API 401 → `/login`, other errors propagate |
| `app/account/page.tsx`, `app/account/actions.ts` | the account page (e-mail and role from `GET /me`) and `logout` |
| `proxy.ts` | the quick, optimistic check for `/account/:path*`: no `session` cookie → redirect to `/login` |

Checked: `/account` without a cookie → 307 `/login`; a wrong password → "Invalid e-mail or
password" with the e-mail kept; the right one → 303 `/account` and
`Set-Cookie: session=eyJ…; Path=/; Max-Age=900; Secure; HttpOnly; SameSite=lax`;
"Log out" → `session=; Expires=1970` and `/login`; a forged cookie
(`session=forged.token.value`) passes `proxy.ts` but `verifySession()` gets 401 from the API →
307 `/login`. Experiments 7 and 8 (a page without `verifySession()` opened with the forged cookie;
the token still works in the API after "Log out") and the full threat table are in the
`course-catalog-api` README.

## Deployment

_Add your Vercel link here if you deploy it (bonus task)._

## Decisions

**Why `generateStaticParams` was removed from the course page.** It called `getCourses()` during `npm run build` to build every course page in advance, so the build failed with `fetch failed ... ECONNREFUSED` when the backend was off. The list of courses now belongs to the backend and changes without rebuilding the frontend, so pre-built pages would show stale data. The page is now dynamic (ƒ in the build table) and the build passes without the backend. The Lab 1 criterion was met while the data was a mock function; the function was removed on purpose when the data moved to the backend.

**Why the like needs no preflight but the enrollment does.** The like is a `POST` with no body and no custom headers, which counts as a "simple" request, so the browser sends it directly. The enrollment sends `Content-Type: application/json`, which is not allowed for simple requests, so the browser first sends an `OPTIONS` preflight to ask the server for permission. The server answers with `access-control-max-age: 600`, so the browser remembers the permission for 10 minutes and the next submissions go without `OPTIONS` (unless "Disable cache" is on).

## Breakage journal

Each breakage was introduced in `course-catalog-api/main.py`, checked in Chrome DevTools (Console + Network, Disable cache on) on `/filter`, the ❤ button, the enrollment form and `/courses`, then rolled back with `git restore main.py`.

### Breakage 1: CORS removed entirely

- What I did: commented out the whole `app.add_middleware(CORSMiddleware, ...)` block.
- Console: `Access to fetch at 'http://localhost:8000/courses' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.`
- Network: `courses` → CORS error (the backend log says `200 OK`); `like` → CORS error, but the backend log says `POST /courses/web-security/like 200 OK` and the like count on the server went up; `enrollments` OPTIONS → 405, the POST was not sent. `/courses` works normally.
- Cause: without CORSMiddleware the responses have no `access-control-allow-origin`, and OPTIONS goes to an ordinary route that doesn't support it (405). The server still executes the requests; only the browser hides the responses. Server Component requests are not affected.
- How I found it: step 3 (no `access-control-allow-origin` in Response Headers) and step 4 (preflight status 405 = CORS not connected).

### Breakage 2: trailing slash in the origin

- What I did: `allow_origins=["http://localhost:3000"]` → `allow_origins=["http://localhost:3000/"]`.
- Console: on `/filter` the same message as in #1; on the form: `Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.`
- Network: `courses` → CORS error; `like` → CORS error; `enrollments` OPTIONS → 400, the POST was not sent. `/courses` works.
- Cause: an origin never has a trailing slash, so `"http://localhost:3000/"` matches no origin and nobody gets permission (`curl` preflight body: `Disallowed CORS origin`).
- How I found it: step 4 (preflight 400, not 405, so CORS is connected but the origin is rejected), then step 3 (compared `allow_origins` with the page's origin character by character).

### Breakage 3: allow_methods removed

- What I did: deleted the line `allow_methods=["*"],`.
- Console: `/filter` and ❤ work without errors; on the form: `Response to preflight request doesn't pass access control check: It does not have HTTP ok status.`
- Network: `courses` → 200; `like` → 200; `enrollments` OPTIONS → 400, the POST was not sent. The OPTIONS response has `access-control-allow-origin: http://localhost:3000` and `access-control-allow-methods: GET`.
- Cause: by default CORSMiddleware allows only `GET`, so the preflight for `POST` is rejected (`Disallowed CORS method`). The like works because it is a simple request with no preflight. The origin is fine, so the methods are what needs fixing.
- How I found it: step 4 (preflight 400) and step 3 (the origin header is present, so the problem is not the origin).

### Breakage 4: the page opened from a different origin

- What I did: `main.py` unchanged; added `allowedDevOrigins: ["127.0.0.1"]` to `next.config.ts`, restarted `npm run dev`, and opened `http://127.0.0.1:3000/filter`.
- Console: `Access to fetch at 'http://localhost:8000/courses' from origin 'http://127.0.0.1:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.`
- Network: `courses` → CORS error, the backend log says `200 OK`. On a course page the page itself loads (Server Component), but `like` → CORS error and `enrollments` OPTIONS → 400.
- Cause: for the browser `localhost` and `127.0.0.1` are different hosts, so different origins; only `http://localhost:3000` is allowed. Fixed by opening the page at `http://localhost:3000` (or by adding the second origin to `allow_origins`).
- How I found it: step 3 (the Origin request header `http://127.0.0.1:3000` differs from the allowed origin).

### Breakage 5: a Python error that pretends to be CORS

- What I did: in `list_courses`, `return courses[p["offset"] : p["offset"] + p["limit"]]` → `return courses[p["ofset"] : p["offset"] + p["limit"]]`.
- Console: on `/filter`: `... has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.` The page shows "Failed to load courses".
- Network: `courses` → CORS error (red). ❤ (`like` → 200) and the form (`enrollments` → 201) work. `/courses` shows `error.tsx`.
- Backend terminal: `"GET /courses HTTP/1.1" 500 Internal Server Error` and a traceback ending with `KeyError: 'ofset'`.
- Cause: an unhandled exception turns into a 500 response produced outside CORSMiddleware, so it has no `access-control-*` headers and the browser reports it as a CORS error. CORS settings were fine.
- How I found it: step 1 (`/courses`, requested by the Next.js server without CORS, also failed, so the cause is not CORS) and step 5 (the Python traceback in the FastAPI terminal).

## Bonus (Lab 9, branch `lab9-extras`)

Pairs with bonus 3 of `course-catalog-api` (branch `lab9-extras`, `token_version`).
`/account` got a second button, **Log out on all devices**: the `logoutAll` Server Action
reads the token from the cookie, calls `POST /auth/logout-all` with it, then deletes the
cookie and redirects to `/login`. Checked: the action answered `303 /login` with
`Set-Cookie: session=; Expires=1970`, and the old token sent straight to the API now gets
**401** (in experiment 8, after an ordinary "Log out", it still got 200);
`asel@example.com | token_version 1`. The ordinary "Log out" stays cookie-only.
