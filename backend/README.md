# 3W Social - Backend (with Cloudinary support)

## Setup (local)
1. cd backend
2. npm install
3. copy .env.example to .env and fill:
   - MONGODB_URI (optional for local tests, but required for full functionality)
   - JWT_SECRET
   - CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET (optional)
4. mkdir uploads
5. npm run dev

## Cloudinary
- If you provide Cloudinary env vars, images will be uploaded to Cloudinary and persisted.
- If not provided, images uploaded locally will be saved to /uploads (suitable for local dev only).

## API endpoints:
- POST /api/auth/register  { name, email, password }
- POST /api/auth/login     { email, password }
- GET  /api/posts          (public feed) optionally ?page=1&limit=10
- POST /api/posts          (auth) form-data: text, image
- POST /api/posts/:id/like (auth)
- POST /api/posts/:id/comment (auth) { text }
