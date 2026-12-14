# FindIt – Smart Lost & Found Management System

A full-stack **MERN** web application where students and community members report lost belongings, post found items, search and filter reports, and track recovery.

> **Assessment:** Software Developer Intern – Frigga Cloud Labs
> **Repository name:** `findit-lost-and-found`

---

## 1. Problem statement

When someone loses a bag, ID card or set of keys, the information is scattered across notice boards, chat groups and word of mouth. Finders do not know whom to contact, and owners do not know where to look. There is no single, searchable record, and nobody knows when an item has been returned.

## 2. Objectives

- Give people one place to **report lost items** and **post found items**.
- Make reports **searchable and filterable** by keyword, category, type and status.
- Let owners and finders **contact each other** and **mark items as recovered**.
- Provide a **dashboard** with live statistics.
- Demonstrate clean MERN architecture: REST API, validated Mongoose models, centralised error handling and a responsive React UI.

## 3. Features

| Area | What you get |
|---|---|
| Reporting | Lost/Found form with client **and** server validation, success/error messages |
| Browsing | Card grid with Lost/Found and Open/Recovered badges |
| Search & filter | Keyword (name + description), category, type, status, clear filters (debounced) |
| Item details | Full information, mailto contact link, mark recovered / reopen, edit, delete |
| Dashboard | Total, lost, found and recovered counts, recovery rate, reports by category, recent reports |
| Data safety | Delete confirmation dialog, duplicate-report protection (HTTP 409), field whitelisting on updates |
| UX | Loading spinners, empty and error states with retry, toasts, responsive (desktop/tablet/mobile), reduced-motion support |

## 4. Technologies

MongoDB (Atlas) · Express.js · React 18 (Vite) · Node.js · Mongoose · Axios · React Router · Lucide React · Jest + Supertest · HTML5/CSS3/JavaScript · Git/GitHub

## 5. Architecture

```
┌──────────────┐   HTTPS / JSON    ┌───────────────────────┐   Mongoose   ┌───────────────┐
│ React (Vite) │ ───────────────▶ │ Express REST API      │ ──────────▶ │ MongoDB Atlas │
│ Vercel       │ ◀─────────────── │ Render                │ ◀────────── │               │
└──────────────┘   Axios           │ routes → controllers  │              └───────────────┘
                                    │ → model → error mw    │
                                    └───────────────────────┘
```

Request flow: `routes/itemRoutes.js` (ID validation) → `controllers/itemController.js` → `models/Item.js` (schema validation) → errors forwarded to `middleware/errorMiddleware.js`, which returns a consistent JSON error.

## 6. Folder structure

```
findit-lost-and-found/
├── backend/
│   ├── config/db.js
│   ├── controllers/itemController.js
│   ├── middleware/{errorMiddleware,notFoundMiddleware}.js
│   ├── models/Item.js
│   ├── routes/itemRoutes.js
│   ├── tests/{validation.test.js,items.integration.test.js}
│   ├── app.js            # Express app (importable by tests)
│   ├── server.js         # DB connection + listen
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/   # Navbar, Footer, ItemCard, FilterBar, Badges, States, Toast, ConfirmDialog
│   │   ├── pages/        # Home, Dashboard, Items, ItemDetails, ReportItem (create + edit)
│   │   ├── utils/constants.js
│   │   ├── App.jsx, main.jsx, index.css
│   ├── index.html, vite.config.js, vercel.json, package.json, .env.example
├── docs/FindIt.postman_collection.json
├── screenshots/
├── .gitignore
└── README.md
```

## 7. Database schema (`Item`)

| Field | Type | Rules |
|---|---|---|
| `itemName` | String | required, 2–100 chars, trimmed |
| `description` | String | required, 10–1000 chars |
| `category` | String | required, one of: Electronics, Documents & IDs, Bags & Wallets, Keys, Clothing, Accessories, Books & Stationery, Other |
| `reportType` | String | required, `Lost` or `Found` |
| `location` | String | required, ≤150 chars |
| `date` | Date | required, not in the future |
| `contactName` | String | required, 2–80 chars |
| `contactEmail` | String | required, valid email, stored lowercase |
| `imageUrl` | String | optional, must be `http(s)://` if present, default `""` |
| `status` | String | `Open` (default) or `Recovered` |
| `createdAt`, `updatedAt` | Date | automatic (`timestamps: true`) |

Indexes: `createdAt` (newest first), `reportType+status+category` (filters), and a **unique** compound index on `itemName+contactEmail+reportType+location+date` to stop accidental double submissions.

## 8. API documentation

Base URL (local): `http://localhost:5000/api`. All responses are JSON: `{ "success": true|false, ... }`.

| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/health` | Liveness check | 200 | – |
| GET | `/items` | List items. Query: `search`, `category`, `reportType`, `status`, `limit` (max 100) | 200 `{count, data[]}` | 503 DB down |
| GET | `/items/stats` | Dashboard statistics | 200 | 503 |
| GET | `/items/:id` | One item | 200 | 400 invalid id, 404 not found |
| POST | `/items` | Create item | 201 | 400 validation, 409 duplicate |
| PUT | `/items/:id` | Update item (partial allowed) | 200 | 400 invalid id/validation, 404, 409 |
| DELETE | `/items/:id` | Delete item | 200 | 400, 404 |

Example – create:

```bash
curl -X POST http://localhost:5000/api/items -H "Content-Type: application/json" -d '{
  "itemName": "Blue Backpack",
  "description": "Navy backpack with a laptop sleeve and a keychain",
  "category": "Bags & Wallets",
  "reportType": "Lost",
  "location": "Central Library, 2nd floor",
  "date": "2026-12-01",
  "contactName": "Asha Kumar",
  "contactEmail": "asha@example.com"
}'
```

Validation error example (400):

```json
{ "success": false, "message": "Validation failed",
  "errors": [{ "field": "contactEmail", "message": "Please provide a valid email address" }] }
```

Stats response: `{ total, lost, found, recovered, open, byCategory: [{category, count}], recent: [Item] }`.

## 9. Installation and setup

**Prerequisites:** Node.js 18+, npm, Git, a free MongoDB Atlas account.

### MongoDB Atlas setup

1. Sign up at <https://www.mongodb.com/cloud/atlas> and create a **free (M0)** cluster.
2. **Database Access → Add New Database User.** Choose a username and password and give it *Read and write to any database*. Avoid special characters in the password, or URL-encode them.
3. **Network Access → Add IP Address.** Use *Allow access from anywhere* (`0.0.0.0/0`) so Render can connect, or add specific IPs.
4. **Database → Connect → Drivers.** Copy the connection string and add the database name `findit` before the `?`:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/findit?retryWrites=true&w=majority`
5. Put it in `backend/.env` as `MONGODB_URI`. **Never commit `.env`.**

### Clone and install

```bash
git clone https://github.com/<your-username>/findit-lost-and-found.git
cd findit-lost-and-found

cd backend  && npm install && cp .env.example .env   # then edit .env
cd ../frontend && npm install && cp .env.example .env
```

### Environment variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `PORT` | API port (default 5000) |
| | `MONGODB_URI` | Atlas connection string |
| | `CLIENT_URL` | Comma-separated allowed frontend origins (CORS) |
| | `NODE_ENV` | `development` / `production` |
| | `MONGODB_URI_TEST` | *Optional.* Throwaway DB for integration tests (**wiped on every run**) |
| `frontend/.env` | `VITE_API_URL` | Leave empty locally. In production set to `https://<api>.onrender.com/api` |

### Run

```bash
# Terminal 1 – API on http://localhost:5000
cd backend && npm run dev

# Terminal 2 – UI on http://localhost:5173 (proxies /api to :5000)
cd frontend && npm run dev
```

If the API cannot reach MongoDB it prints the reason and exits with code 1.

## 10. Testing

### Automated backend tests (Jest + Supertest)

```bash
cd backend
npm test                                   # 13 tests, no database needed; integration suite is skipped
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/findit_test npm test   # all 26 tests
```

The integration suite needs a real MongoDB (local or a separate Atlas database). **Use a throwaway database: it deletes all items.**

### Actual test status

These results come from runs performed while preparing this repository (Node.js, Jest 29, MongoDB 8.0 running locally in a Linux sandbox):

| Check | Result |
|---|---|
| `npm test` without a database | **13 passed**, 13 skipped |
| `npm test` with `MONGODB_URI_TEST` set to a local MongoDB 8.0 | **26 passed, 0 failed** |
| Live server smoke test (create, stats, CORS allowed/blocked) | Worked as expected |
| Server start with an unreachable DB or a missing `MONGODB_URI` | Exits with code 1 and a clear message |
| `npm run build` in `frontend/` | Succeeds |

**Not verified yet (do these before you submit and update this table):**

- Connection to **your MongoDB Atlas** cluster.
- The React UI in a real browser (there are no automated frontend tests).
- Vercel and Render deployment.

### Manual test cases

Use the UI, or Postman/Thunder Client with the included collection `docs/FindIt.postman_collection.json` (import it, set the `baseUrl` variable, and run **Create lost item** first so `itemId` is saved).

| # | Test | Steps | Expected |
|---|---|---|---|
| 1 | Create lost item | UI: Report item → *I lost something* → fill all → Submit. API: `POST /items` | 201; redirected to details; appears in lists |
| 2 | Create found item | Same, *I found something* | 201, badge shows **Found** |
| 3 | Retrieve all | `GET /items` / All items page | 200 and every record |
| 4 | Retrieve one | `GET /items/:id` / View details | 200 with full data |
| 5 | Update | `PUT /items/:id` with `{"location":"Main Gate"}` / Edit page | 200, value changed, `updatedAt` newer |
| 6 | Delete | `DELETE /items/:id` / Delete + confirm | 200; item gone; second delete returns 404 |
| 7 | Search | `GET /items?search=backpack` / search box | Only matching name or description |
| 8 | Filter | `?category=Keys&reportType=Found&status=Open` / dropdowns | Only matching items; **Clear filters** resets |
| 9 | Recovery status | Details → **Mark as recovered**; API `PUT {"status":"Recovered"}` | Badge turns green; dashboard Recovered +1 |
| 10 | Invalid form | Submit empty or with a bad email | UI shows field errors; API 400 with `errors[]` |
| 11 | Invalid ID | `GET /items/123` | 400 "Invalid item id" |
| 12 | Missing record | `GET /items/64b64c5f1c9d440000a1b2c3` | 404 "Item not found" |
| 13 | DB connection failure | Set a wrong `MONGODB_URI`, run `npm start` | Message "Failed to start server…", exit code 1 |
| 14 | Duplicate | POST the same body twice | Second returns 409 |

## 11. Screenshots

Add your own screenshots to `screenshots/` and keep the file names below (or edit the links).

| Home | Dashboard |
|---|---|
| ![Home](screenshots/home.png) | ![Dashboard](screenshots/dashboard.png) |

| All items + filters | Report form | Item details |
|---|---|---|
| ![Items](screenshots/items.png) | ![Form](screenshots/report-form.png) | ![Details](screenshots/details.png) |

## 12. AI-Assisted Development Using Code0

The assessment requires using the **Code0** VS Code extension. The table below is a **template**: the prompts are suggestions to run in Code0 yourself. The "How Code0 Was Used", "Independent Verification" and "Final Outcome" cells must be filled in **by you**, from what you actually did and observed. Do not claim anything Code0 did not do.

| Development Activity | How Code0 Was Used (fill in) | Independent Verification (fill in) | Final Outcome (fill in) |
|---|---|---|---|
| 1. React component development | *Suggested prompt:* "Review `frontend/src/components/FilterBar.jsx` and suggest accessibility improvements (labels, keyboard use, focus states). Explain each change." | *e.g.* Tab through the filters, test with a screen reader, confirm filtering still works | *Your result* |
| 2. Express REST API development | *Suggested prompt:* "Add an optional `sort` query parameter (`newest`, `oldest`, `name`) to `getItems` in `itemController.js`, whitelisting allowed values." | *e.g.* Test with Postman, add a Jest test, confirm unknown values are ignored | *Your result* |
| 3. MongoDB schema and database integration | *Suggested prompt:* "Review `models/Item.js` for missing validation or indexes. Explain trade-offs before changing anything." | *e.g.* Compare suggestions with the Mongoose docs; run the integration tests against a test DB | *Your result* |
| 4. Debugging and error handling | *Suggested prompt:* "Here is the error I get when [paste a real error you hit]. Find the root cause in this repo and propose a minimal fix." | *e.g.* Reproduce the bug first, apply the fix, confirm it is gone and no test broke | *Your result* |
| 5. Code refactoring and testing | *Suggested prompt:* "Extract the repeated loading/error/fetch logic from `Home.jsx`, `Dashboard.jsx` and `Items.jsx` into a `useFetch` hook without changing behaviour." | *e.g.* `npm run build`, manually click through all three pages, `git diff` review | *Your result* |

Tips: commit before each Code0 session, so `git diff` shows exactly what changed. Review every suggestion before accepting it, and record any suggestion you rejected and why.

## 13. Deployment

**Order:** database → backend → frontend → update CORS.

1. **MongoDB Atlas:** follow the setup above. Network Access must allow Render (`0.0.0.0/0` is simplest).
2. **Backend on Render:** push the repo to GitHub, then *New → Web Service* and connect it.
   - Root directory: `backend`  ·  Build: `npm install`  ·  Start: `npm start`
   - Environment variables: `MONGODB_URI`, `NODE_ENV=production`, `CLIENT_URL=http://localhost:5173` (temporary)
   - Check `https://<your-api>.onrender.com/api/health`. The free tier sleeps when idle, so the first request can take ~30–60 s.
3. **Frontend on Vercel:** *Add New → Project*, import the repo.
   - Root directory: `frontend`  ·  Framework: Vite  ·  Build: `npm run build`  ·  Output: `dist`
   - Environment variable: `VITE_API_URL=https://<your-api>.onrender.com/api`
   - `vercel.json` makes page refreshes on routes like `/items/123` work.
4. **Fix CORS:** in Render set `CLIENT_URL=https://<your-app>.vercel.app` (several origins can be comma-separated, with no trailing slash) and redeploy.
5. Open the Vercel URL, create a report and confirm it appears in Atlas.

## 14. Known limitations

- No user accounts: anyone can edit or delete any report.
- Images are URLs only; there is no file upload.
- No automated frontend tests; the UI has not been tested across browsers.
- No pagination in the UI; the API caps `limit` at 100.
- Contact emails are shown publicly on item pages.
- No automatic matching between lost and found items.
- Render's free tier cold-starts slowly.

## 15. Future enhancements

Authentication with owner-only edit/delete · image upload (Cloudinary/S3) · automatic lost/found matching · email notifications · pagination and sorting · map-based locations · admin moderation · frontend tests (Vitest + React Testing Library) and CI with GitHub Actions.

## License

MIT
