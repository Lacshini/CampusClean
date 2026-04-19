# CampusClean — PSNA College

Cleanliness rating and task management system for campus. Students and faculty rate areas, MGS workers receive real-time task notifications, admins monitor everything via analytics.

---

## Project Structure

```
campusclean/
├── backend/        Node.js + Express + MongoDB + Socket.io
└── frontend/       React + Recharts
```

---

## Setup

### 1. MongoDB
Install MongoDB locally or use MongoDB Atlas (free tier).

### 2. Cloudinary
Create a free account at cloudinary.com. Get your cloud name, API key, and API secret.

### 3. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in .env with your values
npm run dev
```

The backend runs on http://localhost:5000

### 4. Frontend

```bash
cd frontend
npm install
npm start
```

The frontend runs on http://localhost:3000

---

## Roles

| Role | What they do |
|------|-------------|
| student | Browse locations, rate via star + photo |
| faculty | View unresolved poor ratings, rate areas |
| mgs_worker | See assigned tasks, mark as in_progress / completed |
| admin | Full dashboard, create locations, view analytics, manage users |

---

## Key Features

- QR code per location: Admin generates, prints and pastes on wall. Students scan to go directly to the rating page.
- Real-time notifications: When a student rates an area "poor", the assigned MGS worker gets an instant browser notification via Socket.io. No page refresh needed.
- Photo upload: Up to 3 photos per rating, stored on Cloudinary.
- Analytics: 30-day trends, block-wise performance, worst locations, task resolution time.
- Before/After photos: Workers can upload after-photo when marking a task complete.

---

## API Routes

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
GET  /api/auth/users          (admin)

GET  /api/locations
GET  /api/locations/:id
POST /api/locations           (admin)
PUT  /api/locations/:id       (admin)
DELETE /api/locations/:id     (admin)

POST /api/ratings             (multipart, with photos)
GET  /api/ratings/location/:id
GET  /api/ratings/poor        (admin, faculty)

GET  /api/tasks/my            (mgs_worker)
GET  /api/tasks               (admin)
PUT  /api/tasks/:id/status    (mgs_worker, admin)

GET  /api/analytics/overview
GET  /api/analytics/worst-locations
GET  /api/analytics/trend
GET  /api/analytics/blocks
```

---

## Environment Variables

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/campusclean
JWT_SECRET=pick_any_long_random_string
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLIENT_URL=http://localhost:3000
```
