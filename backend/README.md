# Smart Task Automation — Backend

Node.js, Express.js, and MongoDB Atlas (Mongoose) backend for the Smart Employee Task Automation System.

## Setup Instructions

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Configure environment variables in `backend/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/smart-task-automation?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   TZ=Asia/Kolkata

   # Initial Admin Setup (for npm run seed:admin)
   ADMIN_NAME=Your Admin Name
   ADMIN_EMAIL=admin@yourcompany.com
   ADMIN_PASSWORD=YourStrongPassword
   ADMIN_EMPLOYEE_ID=ADMIN-01
   ```

3. Create the initial Admin account in MongoDB Atlas:
   ```bash
   npm run seed:admin
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Verify the health check endpoint:
   ```text
   GET http://localhost:5000/api/health
   ```

## Authentication Endpoints (MongoDB Server-Side Sessions)

- `POST /api/auth/signup` — Registers an employee account (`role: 'employee'`, `status: 'pending'`) with `bcryptjs`-hashed password.
- `POST /api/auth/login` — Verifies email & password with `bcryptjs`, checks DB `role` & `status`, creates a session in MongoDB Atlas, and sets an HTTP-only `sta_session_id` cookie.
- `POST /api/auth/logout` — Revokes the session in MongoDB Atlas and clears the cookie.
- `GET /api/auth/me` — Returns the authenticated user profile verified fresh from MongoDB Atlas.
