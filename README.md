# DevTrack 🚀

**DevTrack** is a Developer Progress & Interview Analytics Platform. It is a premium, minimal dashboard application designed for developers to track Data Structures & Algorithms (DSA) progression, schedule spaced repetitions, visualize coding consistency, and generate AI-driven roadmap preparation plans.

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router, Tailwind CSS, TypeScript)
- **State Management**: Zustand
- **Analytics Charts**: Recharts
- **Icons**: Lucide React
- **Animations**: Framer Motion

### Backend
- **Framework**: Node.js & Express.js (TypeScript)
- **Database**: MongoDB & Mongoose
- **Authentication**: JSON Web Token (JWT) & bcryptjs
- **AI Integrations**: Google Gemini Pro (via `@google/generative-ai` SDK)

---

## 📂 Project Directory Structure

```text
DevTrack/
├── backend/                   # Node.js + Express + TS Backend
│   ├── src/
│   │   ├── controllers/      # Route request/response handlers
│   │   ├── middleware/       # JWT and auth verification checks
│   │   ├── models/           # Mongoose schemas (User, Problem, Revision)
│   │   ├── routes/           # Router groups (auth, problems, revisions, profile, ai)
│   │   └── index.ts          # Server initialization entry point
│   ├── tsconfig.json
│   └── package.json
└── frontend/                  # Next.js 15 App Router Frontend
    ├── src/
    │   ├── app/              # App router path trees
    │   │   ├── (dashboard)/  # Authenticated workspace paths (layout, tracker, revisions, etc.)
    │   │   ├── login/        # Sign-in path
    │   │   ├── signup/       # Account creation path
    │   │   ├── globals.css   # Tailored dark-mode CSS variables & styles
    │   │   └── page.tsx      # Landing page hero presentation
    │   ├── components/       # Heatmap, skeletons, empty-states, sidebar layout
    │   ├── store/            # Zustand global stores (authStore, trackerStore)
    │   └── utils/            # Axios client configuration with API interceptors
    ├── tsconfig.json
    └── package.json
```

---

## ⚙️ Environment Configuration

Set up configuration variables by creating `.env` files.

### Backend Environment Configuration (`backend/.env`)
Create a `.env` file under the `/backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/devtrack
JWT_SECRET=your_super_secure_jwt_secret_token_here
GEMINI_API_KEY=your_google_gemini_api_key_here
```

### Frontend Environment Configuration (`frontend/.env.local`)
Create a `.env.local` file under the `/frontend` folder:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🚀 Installation & Local Launch

### Prerequisites
- Install **Node.js** (v18+ recommended)
- Install and launch **MongoDB** locally, or set up a MongoDB Atlas URI

### Setup Backend
1. Open your terminal in the `backend/` directory:
   ```bash
   cd backend
   npm install
   ```
2. Spin up the backend server (starts on port `5000`):
   ```bash
   npm run dev
   ```

### Setup Frontend
1. Open a new terminal in the `frontend/` directory:
   ```bash
   cd frontend
   npm install
   ```
2. Start the local Next.js client (starts on port `3000`):
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 API Endpoints List

### Authentication
- `POST /api/auth/register` — Create a new developer account.
- `POST /api/auth/login` — Sign in and receive a JWT.
- `GET /api/auth/me` — Retrieve active profile credentials (verified via JWT).

### Problems Tracker
- `GET /api/problems` — Fetch logged solved problems (supports search query, topic, difficulty, platform, and revisionStatus filters).
- `POST /api/problems` — Log a new solved problem.
- `PUT /api/problems/:id` — Edit an existing problem.
- `DELETE /api/problems/:id` — Delete a problem log and clean its active revision schedules.
- `GET /api/problems/stats` — Retrieve analytics aggregation (difficulty splits, topic mastery counts, weekly consistency rates, streak scores, and 365-day heatmap series).

### Revisions (Spaced Repetition Scheduler)
- `GET /api/revisions` — Fetch revision lists categorized into `overdue`, `today`, and `upcoming` arrays.
- `POST /api/revisions/:id/complete` — Mark a revision task completed (marks parent problem's status as `Revised`).
- `POST /api/revisions/:id/reschedule` — Re-plan a revision schedule for a custom date.

### AI Generator
- `POST /api/ai/roadmap` — Generates a customized, weekly preparation syllabus based on target company, timeline (months), and current DSA skills. Fallback mocks are automatically provided if the API key is not supplied.

### User Profile
- `GET /api/profile` — Retrieves calculated analytics profile (strongest topic, weakest topic, streak scores, ratings).
- `PUT /api/profile` — Update contest rating stats.

---

## 🧠 Key Product System Design

### Spaced Repetition Logic
When logging a problem, setting the Revision Strategy to `"Mark for revision"` creates a matching item in the `Revision` collection scheduled precisely **3 days** in the future.
- When completed, the problem status moves to `"Revised"`.
- If a problem is flagged as `"For Revision"` again from the tracker table, it automatically re-schedules another revision card for spaced practice.

### Consistency Heatmap
The frontend generates a 365-day grid calendar starting from today, grouped into 53 horizontal columns (weeks) and 7 vertical rows (days, Sunday to Saturday). It aligns active solve dates directly to shades of gray/white, visually mapping developer progression.
