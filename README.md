# 3W Mini Social Post - Full (with Cloudinary)

This repository contains a full starter app (React + Node/Express + MongoDB) for the 3W assignment.
Cloudinary integration is included for persistent image uploads in production.

## Quick start (local)
1. Start backend
   - cd backend
   - npm install
   - cp .env.example .env   (set MONGODB_URI and JWT_SECRET; optionally add Cloudinary vars)
   - mkdir uploads
   - npm run dev
2. Start frontend
   - cd frontend
   - npm install
   - cp .env.example .env   (set REACT_APP_API_BASE, e.g. http://localhost:5000)
   - npm start

## Deploy notes
- Backend: Render (set MONGODB_URI, JWT_SECRET, and Cloudinary env vars)
- Frontend: Vercel or Netlify (set REACT_APP_API_BASE to backend URL)
- Database: MongoDB Atlas
