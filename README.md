# Civil Issue Manager

A full-stack **MERN** web application for reporting, tracking, and resolving local civic issues (potholes, streetlights, garbage, water leaks, etc.) on an interactive map.

---

## Key Features

### Citizen / User Flow
- **Authentication & Role-Based Access:** JWT-based signup/login with protected routes for citizens and admins.
- **Interactive Map Reporting:** Click anywhere on the Leaflet map to pin an issue, attach an image (stored on **Cloudinary**), and auto-recenter the map on submission.
- **Geospatial Duplicate Detection:** Uses MongoDB `$nearSphere` (50m radius) to detect nearby active issues and prompt users to corroborate instead of creating duplicates.
- **Corroboration Toggle (`+1` / `-1`):** Citizens can upvote/un-upvote existing issues to help prioritize urgent problems.
- **Issue Detail & Status Timeline:** Dedicated `/issues/:id` page showing full issue details and a chronological `IssueUpdate` audit log with admin notes.
- **Edit & Delete Own Issues:** Users can edit or delete their own issues while the status is still `"submitted"` (with cascade cleanup across MongoDB and Cloudinary).
- **In-App Notifications:** Polling notification bell in the navbar alerts users when an admin updates their issue's status, with one-click mark-as-read.

### Admin Flow
- **Admin Dashboard (`/admin`):** View all reported issues, filter by `status` or `type`, assign issues to municipal departments, update statuses with custom notes, and delete issues.

---

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, React-Leaflet / Leaflet
- **Backend:** Node.js, Express.js, Mongoose, Multer, Cloudinary, JSON Web Tokens (JWT)
- **Database:** MongoDB (with `2dsphere` geospatial indexing)

---

## Project Structure

```text
civil/
├── backend/
│   ├── controller/     # Auth, Issue, Corroboration, Department, Notification logic
│   ├── middleware/     # JWT auth & Multer memory upload middleware
│   ├── models/         # Mongoose schemas (Issue, IssueUpdate, IssueMedia, Corroboration, Notification, Department, User)
│   └── routes/         # Express API routes
└── frontend/
    └── src/
        ├── api/        # Axios instance
        ├── context/    # AuthContext
        └── pages/      # MapView, MyIssues, IssueDetail, AdminDashboard, Login, Signup
```

---

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
```
Create a `backend/.env` file:
```env
PORT=5005
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
