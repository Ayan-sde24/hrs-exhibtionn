# Holy Rock School – Digital Science & Computer Exhibition 2026

Full-stack web portal and CMS for **Holy Rock School, Burdwan** (Est. 1982 • ICSE / ISC (CISCE)) showcasing the school's identity and its interactive Digital Science & Computer Exhibition 2026.

---

## 1. Project Structure

```
hrs exhibition/
├── backend/                     # FastAPI REST API + SQLAlchemy + JWT Auth
│   ├── app/
│   │   ├── main.py              # App entry, CORS, static /uploads, auto-seed
│   │   ├── config.py            # Environment settings
│   │   ├── database.py          # SQLite (dev) / PostgreSQL (prod) engine
│   │   ├── models.py            # 17 relational SQLAlchemy entities
│   │   ├── schemas.py           # Pydantic v2 validation schemas
│   │   ├── security.py          # bcrypt password hashing + JWT Bearer auth
│   │   ├── uploads.py           # Validated image upload & safe local deletion
│   │   ├── seed.py              # Idempotent seed for all classes/groups/students
│   │   └── routers/
│   │       ├── auth.py          # /api/auth/login, /api/auth/me
│   │       ├── public.py        # Public site, classes, projects, gallery, enquiries
│   │       └── admin.py         # Protected full CMS CRUD + uploads
│   ├── create_admin.py          # Secure CLI to create/update admin accounts
│   ├── requirements.txt
│   ├── render.yaml              # Render blueprint (Web Service + PostgreSQL)
│   └── .env.example
├── frontend/                    # React + Vite + TypeScript + Tailwind CSS
│   ├── public/
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── api/client.ts        # Fetch wrapper with JWT + upload helpers
│   │   ├── context/             # AuthContext, SiteContext
│   │   ├── components/
│   │   │   ├── shared/          # Navbar, Footer, Cards, Modals, QRCodeModal, Uploader
│   │   │   ├── simulations/     # 12 interactive CS & networking simulators
│   │   │   └── admin/           # 9 CMS tabs + ProtectedRoute
│   │   └── pages/               # Public pages + AdminLogin + AdminDashboard
│   ├── vercel.json              # SPA route rewrite for Vercel refresh support
│   └── .env.example
└── README.md
```

---

## 2. Features Implemented

- **Homepage (Sections A–H)**: Full-screen Hero, Welcome, Why Choose Us (8 pillars), ICSE/ISC Curriculum stages, Co-curricular activities, Legacy Timeline (1982 foundation + editable milestones), Exhibition Preview with live DB counts, Final CTA.
- **Exhibition Directory & Class Pages**:
  - `/exhibition` with class cards, live search, and category filters.
  - `/exhibition/class-8a` (5 groups), `/exhibition/class-8b` (4 groups), `/exhibition/class-9a` (9A1 & 9A2), `/exhibition/class-9b` (9B with preserved pending Chart #1 notice), `/exhibition/class-xi` (3 groups, 17 exact team assignments / 16 unique student records preserving `Prithish` in both XI-2 and XI-3).
- **Reusable Project Detail Pages** (`/project/:slug`): Hero, metadata badges, QR Code share modal, interactive working simulation(s), problem/importance/real-world explanation, step-by-step working principle, explanatory charts, technical explanation, team member cards, project gallery lightbox, related projects, and previous/next navigation.
- **12 Interactive Simulations**:
  1. `NetworkTopologySimulator` (Bus, Star, Ring, Mesh + fault simulation)
  2. `LogicGateSimulator` (AND, OR, NOT, NAND, NOR, XOR, XNOR + live truth tables)
  3. `ClientServerSimulator` (HTTP, HTTPS/TLS, FTP, SMTP)
  4. `RouterNetworkSimulator` (Internal/External/GPRS/USB modems, Hub vs Switch, bandwidth slider)
  5. `CloudComputingSimulator` (File upload, 2× replication, node failure & retrieval)
  6. `DNSResolutionSimulator` (URL anatomy + recursive DNS lookup flow)
  7. `JavaExecutionSimulator` (`.java` → `javac` → `.class` bytecode → JVM)
  8. `JavaControlFlowSimulator` (Scanner `nextInt`, `if-else-if`, Syntax vs Logical error toggle, `Math` sandbox)
  9. `ArtificialNeuralNetworkSimulator` (Input → Hidden → Output weighted signal propagation)
  10. `CyberSecuritySimulator` (5-bin sorting gate + local password strength lab)
  11. `AStarPathfindingSimulator` (Interactive grid, obstacles, start/goal move, animated search, G/H/F costs)
  12. `OOPConceptSimulator` (Abstraction, Encapsulation, Inheritance, Polymorphism + interactive Java demos)
- **Gallery** (`/gallery`): 13 seeded categories, responsive masonry grid, full-screen keyboard-accessible lightbox.
- **About Us** (`/about`): Legacy timeline, vision & mission, editable faculty directory, school pillars, educational philosophy.
- **Contact** (`/contact`): Configurable contact details, one-click `mailto:` button (once official email is configured), optional Google Maps embed, validated enquiry form with honeypot spam protection stored in DB.
- **Admin CMS** (`/admin/login` & `/admin/dashboard`): JWT-protected dashboard with Overview charts (Recharts), Projects CRUD (charts, sims, team members, images), Classes & Groups CRUD, Gallery multi-upload, Faculty CRUD, Homepage & About section editor, Legacy Timeline CRUD, Enquiries management, and Website Settings (incl. official logo uploader).

---

## 3. Database Setup

- **Local Development**: Automatically uses SQLite (`backend/hrs_exhibition.db`). Tables and seed data are created automatically when FastAPI starts.
- **Production (PostgreSQL)**: Set `DATABASE_URL` in `backend/.env` or Render environment variables:
  ```env
  DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME
  ```
  Both `postgres://` and `postgresql://` URL formats are supported automatically.

---

## 4. Admin Account Creation

No passwords are ever hardcoded. Create your administrator account securely using `backend/create_admin.py`:

```powershell
cd backend
.\.venv\Scripts\python.exe create_admin.py
```

Or non-interactively via environment variables:
```powershell
$env:ADMIN_EMAIL="admin@holyrockschool.org"
$env:ADMIN_NAME="Exhibition Administrator"
$env:ADMIN_PASSWORD="YourStrongPasswordHere"
.\.venv\Scripts\python.exe create_admin.py
```

---

## 5. Environment Variables

### Backend (`backend/.env`)
| Variable | Purpose |
| --- | --- |
| `APP_ENV` | `development` or `production` |
| `DATABASE_URL` | SQLite URL (dev) or PostgreSQL URL (prod) |
| `SECRET_KEY` | Strong random secret used to sign JWT tokens (required in production) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime in minutes (default `720`) |
| `CORS_ORIGINS` | Comma-separated frontend origins allowed by CORS |
| `UPLOAD_DIR` | Directory where uploaded images are stored |
| `MAX_UPLOAD_SIZE_MB` | Upload size limit per image (default `8`) |

### Frontend (`frontend/.env`)
| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Leave empty in local dev (uses Vite proxy). Set to your deployed Render API URL in Vercel (e.g. `https://hrs-exhibition-api.onrender.com`). |

---

## 6. Local Development Commands

### Terminal 1 — Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### Terminal 2 — Frontend
```powershell
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. API documentation is available at `http://localhost:8000/docs`.

---

## 7. Frontend Deployment (Vercel)

1. Import the repository into Vercel and set **Root Directory** to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Add environment variable: `VITE_API_BASE_URL=https://YOUR-RENDER-BACKEND.onrender.com`.
4. `frontend/vercel.json` is already configured to rewrite all nested SPA routes (`/project/8a-1`, `/exhibition/class-xi`, `/admin/dashboard`) to `index.html`.

---

## 8. Backend Deployment (Render + PostgreSQL)

1. Create a **PostgreSQL** database on Render (or deploy directly using `backend/render.yaml`).
2. Create a **Web Service** pointing to `backend/` with:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/api/health`
3. Set environment variables: `APP_ENV=production`, `DATABASE_URL`, `SECRET_KEY`, and `CORS_ORIGINS=https://YOUR-VERCEL-DOMAIN.vercel.app`.
4. Open the Render Shell and run `python create_admin.py` to create your admin login.

> **Note on production file uploads:** Render's free web service filesystem is ephemeral. For permanent photo storage in production, attach a Render Persistent Disk mounted at `UPLOAD_DIR` or connect an object store (S3 / Cloudinary).

---

## 9. Remaining Content / Assets Required from Holy Rock School

To preserve authenticity, none of the following were fabricated:
- Official **Holy Rock School logo** image (upload in Admin Dashboard → Website Settings).
- Verified **street address, official phone number, official email**, and optional **Google Maps embed URL**.
- Official **Exhibition 2026 event dates**.
- **Real school photographs** for Campus, Classrooms, Sports, Annual Function, Exhibitions, and student working models (upload via Admin Dashboard → Gallery / Projects).
- **Faculty profiles** (names, photos, designations, qualifications, bios) via Admin Dashboard → Faculty.
- **Class 9B Chart #1 topic** (left explicitly marked as *Pending Allocation* until confirmed by faculty).
- **Individual student names** for Classes 8A, 8B, 9A1, 9A2, and 9B (if the school wishes to publish them alongside the supplied Class XI list).
- Additional confirmed historical milestones for the **Legacy Timeline** (beyond 1982 foundation and ICSE/ISC framework).
