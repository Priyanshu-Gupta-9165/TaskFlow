# 📋 TaskFlow — Real-Time Task & Project Collaboration Tool

A full-stack **Trello/Asana-like** web application for team collaboration with real-time updates.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat&logo=socket.io&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

<br>

**🎥 Project Demo Recording:**
![TaskFlow App Demo](./taskflow_demo.webp)

## ✨ Features

- 🔐 **JWT Authentication** — Secure register/login with bcrypt password hashing
- 📋 **Kanban Board** — Drag-and-drop task management (To Do → In Progress → Done)
- ⚡ **Real-Time Collaboration** — Instant updates via Socket.io WebSockets
- 💬 **Comments System** — Add comments with timestamps on any task
- ✅ **Subtask Checklists** — Track progress with subtasks and progress bars
- 🔔 **Notifications** — Real-time alerts for task assignments and comments
- 🤝 **Team Invite System** — Share invite codes to add members to projects
- 🎨 **Modern UI** — Beautiful, responsive design with Tailwind CSS

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Tailwind CSS 4, Vite, @hello-pangea/dnd |
| Backend | Node.js, Express.js, Socket.io |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local, Atlas, or auto in-memory fallback)

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/task-collab-tool.git
cd task-collab-tool

# Install backend
cd server && npm install

# Install frontend
cd ../client && npm install
```

### 2. Configure Environment
Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task-collab-tool
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:5173
```

### 3. Run
```bash
# Terminal 1 — Backend
cd server && node server.js

# Terminal 2 — Frontend
cd client && npm run dev
```

### 4. Open
Navigate to **http://localhost:5173**

### 5. Stop and Close
When you are done testing or working on the project:
1. Go back to the frontend terminal and press **`Ctrl + C`**, then type **`Y`** to terminate.
2. Go back to the backend terminal and press **`Ctrl + C`**, then type **`Y`** to terminate.
3. Simply close the browser tabs!

## 📖 Documentation

See [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) for:
- Complete architecture & folder structure
- All API endpoints with request/response examples
- A-to-Z testing guide (43 test cases)
- Database schema documentation
- Real-time Socket.io event reference

## 📁 Project Structure

```
task-collab-tool/
├── server/          ← Backend (Express + MongoDB + Socket.io)
│   ├── controllers/ ← Business logic
│   ├── models/      ← Mongoose schemas
│   ├── routes/      ← API endpoints
│   ├── sockets/     ← Real-time event handlers
│   └── server.js    ← Entry point
├── client/          ← Frontend (React + Vite + Tailwind)
│   └── src/
│       ├── pages/       ← Login, Register, Dashboard, ProjectBoard
│       ├── components/  ← TaskDetailPanel, NotificationDropdown
│       ├── services/    ← API service layer (Axios)
│       ├── context/     ← AuthContext (React Context)
│       └── socket/      ← Socket.io client
└── PROJECT_GUIDE.md ← Full documentation
```

## 📄 License

MIT


# 📋 TaskFlow — Project Guide & Documentation

> **A Full-Stack Task & Project Collaboration Tool** built with React.js, Node.js, Express, MongoDB, and Socket.io.
> This guide explains everything about the project — how it works, how to run it, architecture details, and API documentation.

---

## 📌 Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack](#-tech-stack)
3. [Folder Structure](#-folder-structure)
4. [How to Install & Run](#-how-to-install--run)
5. [How to See the Backend](#-how-to-see-the-backend)
6. [How the Application Works](#-how-the-application-works)
7. [Database Schema](#-database-schema)
8. [API Endpoints (Backend)](#-api-endpoints-backend)
9. [Real-Time Features (Socket.io)](#-real-time-features-socketio)
10. [Frontend Architecture](#-frontend-architecture)
11. [Authentication Flow](#-authentication-flow)
12. [Key Code Explanations](#-key-code-explanations)
13. [How to Test](#-how-to-test)
14. [Troubleshooting](#-troubleshooting)

---

## 🎯 Project Overview

**TaskFlow** is a Trello/Asana-like web application where multiple users can:
- **Register/Login** with secure authentication
- **Create projects** and invite team members via invite codes
- **Manage tasks** on a Kanban board (To Do → In Progress → Done)
- **Drag and drop** tasks between columns
- **Add comments** and **subtasks** to tasks
- **Get real-time updates** — when any user makes a change, all connected users see it instantly

---

## 🧱 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React.js 19 | UI Components (functional components + hooks) |
| **Styling** | Tailwind CSS 4 | Modern, responsive CSS framework |
| **Routing** | React Router v7 | Client-side page navigation |
| **Drag & Drop** | @hello-pangea/dnd | Drag tasks between Kanban columns |
| **HTTP Client** | Axios | API calls from frontend to backend |
| **Backend** | Node.js + Express.js | REST API server |
| **Database** | MongoDB + Mongoose | Data storage with ODM |
| **Real-Time** | Socket.io | WebSocket communication for live updates |
| **Auth** | JWT + bcrypt | Token-based authentication + password hashing |
| **Build Tool** | Vite | Fast development server and bundler |

---

## 📁 Folder Structure

```
task-collab-tool/
│
├── server/                          ← BACKEND (Node.js + Express)
│   ├── config/
│   │   └── db.js                    ← MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js        ← Register, Login, GetMe logic
│   │   ├── projectController.js     ← Project CRUD + join/invite
│   │   ├── taskController.js        ← Task CRUD + drag-drop reorder
│   │   ├── commentController.js     ← Add/get comments
│   │   └── notificationController.js← Get/mark notifications
│   ├── middleware/
│   │   └── auth.js                  ← JWT verification middleware
│   ├── models/
│   │   ├── User.js                  ← User schema (name, email, password)
│   │   ├── Project.js               ← Project schema (name, members, inviteCode)
│   │   ├── Task.js                  ← Task schema (title, status, priority, etc.)
│   │   ├── Comment.js               ← Comment schema (text, userId, taskId)
│   │   └── Notification.js          ← Notification schema
│   ├── routes/
│   │   ├── auth.js                  ← Auth API routes
│   │   ├── projects.js              ← Project API routes
│   │   ├── tasks.js                 ← Task API routes
│   │   ├── comments.js              ← Comment API routes
│   │   └── notifications.js         ← Notification API routes
│   ├── sockets/
│   │   └── socketHandler.js         ← Socket.io event handlers
│   ├── server.js                    ← Main server entry point
│   ├── .env                         ← Environment variables
│   └── package.json                 ← Backend dependencies
│
├── client/                          ← FRONTEND (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx   ← Route guard (redirects if not logged in)
│   │   │   ├── TaskDetailPanel.jsx  ← Right-side task detail panel
│   │   │   └── NotificationDropdown.jsx ← Bell icon + notification list
│   │   ├── context/
│   │   │   └── AuthContext.jsx      ← Global auth state (user, token, login/logout)
│   │   ├── pages/
│   │   │   ├── Login.jsx            ← Login page
│   │   │   ├── Register.jsx         ← Registration page
│   │   │   ├── Dashboard.jsx        ← Projects list + create/join modals
│   │   │   └── ProjectBoard.jsx     ← Kanban board with drag-and-drop
│   │   ├── services/
│   │   │   ├── api.js               ← Axios instance with JWT interceptor
│   │   │   ├── authService.js       ← Auth API calls
│   │   │   ├── projectService.js    ← Project API calls
│   │   │   ├── taskService.js       ← Task API calls
│   │   │   ├── commentService.js    ← Comment API calls
│   │   │   └── notificationService.js ← Notification API calls
│   │   ├── socket/
│   │   │   └── socket.js            ← Socket.io client connection
│   │   ├── App.jsx                  ← Route definitions
│   │   ├── main.jsx                 ← App entry point
│   │   └── index.css                ← Tailwind CSS + custom styles
│   ├── index.html                   ← HTML template
│   └── vite.config.js               ← Vite config (proxy + Tailwind plugin)
│
└── PROJECT_GUIDE.md                 ← THIS FILE
```

---

## 🚀 How to Install & Run

### Prerequisites
1. **Node.js** (version 18 or later) — [Download](https://nodejs.org)
2. **MongoDB** — Either:
   - Install MongoDB locally — [Download](https://www.mongodb.com/try/download/community)
   - OR use **MongoDB Atlas** (free cloud) — [Sign up](https://www.mongodb.com/atlas)
   - OR the app auto-uses **in-memory MongoDB** if no external DB is found

### Step 1: Install Backend Dependencies
```bash
cd server
npm install
```

### Step 2: Configure Environment Variables
Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task-collab-tool
JWT_SECRET=task_collab_super_secret_key_2024
CLIENT_URL=http://localhost:5173
```
> If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### Step 3: Start the Backend Server
```bash
cd server
npm run dev
```
You should see:
```
MongoDB Connected: 127.0.0.1
Server running on port 5000
Socket.io ready
```

### Step 4: Install Frontend Dependencies
Open a **new terminal** (keep the server running):
```bash
cd client
npm install
```

### Step 5: Start the Frontend Dev Server
```bash
cd client
npm run dev
```
You should see:
```
VITE ready in 300ms
➜ Local: http://localhost:5173/
```

### Step 6: Open in Browser
Go to **http://localhost:5173** in your browser.

---

## ⚡ Quick Start — How to Run Next Time (After First Setup)

> **You only need `npm install` ONCE.** After that, every time you want to run the project, follow these 3 simple steps:

### Step 1: Open Terminal #1 → Start Backend
```bash
cd Full-Stack_Development/Project/task-collab-tool/server
node server.js
```
✅ You should see: `Server running on port 5000` and `MongoDB In-Memory Connected`

### Step 2: Open Terminal #2 → Start Frontend
```bash
cd Full-Stack_Development/Project/task-collab-tool/client
npm run dev
```
✅ You should see: `VITE ready` and `Local: http://localhost:5173/`

### Step 3: Open Browser
Go to **http://localhost:5173** → Login or Register → Start using!

### How to Stop the Servers
- Press `Ctrl + C` in each terminal to stop the server

### How to Monitor Backend Activity
- **Watch the backend terminal** — Every API request, Socket.io connection, and error will be printed there
- Example logs you'll see:
  ```
  Server running on port 5000
  MongoDB In-Memory Connected: 127.0.0.1
  Socket.io ready
  User connected: 69d2a7b627d646e7c66156c8
  User joined project 69d2a7d627d646e7c66156cf
  ```
- If a user registers, makes a task, or any error happens — the backend terminal shows it

### How to Monitor Frontend Activity
- Open **Browser DevTools** (Press `F12` or `Ctrl + Shift + I`)
- Go to **Console** tab → See all frontend logs, errors, socket events
- Go to **Network** tab → See all API requests going to the backend (status codes, response data)

### Important Note About Data
- **If using in-memory MongoDB** (no MongoDB installed): All data resets when you restart the backend server. You'll need to register again each time.
- **If using real MongoDB** (local or Atlas): Data persists between restarts. You can login with existing accounts.

---

## 🔍 How to See the Backend

### 1. Backend Server Logs (Terminal)
When you run `npm run dev` in the `server/` folder, all backend activity is logged in that terminal:
- Database connection status
- User connections via Socket.io
- Any errors

### 2. Test API Endpoints with Browser / Postman
You can directly hit the backend APIs:

| What to Test | URL | Method |
|---|---|---|
| Health Check | http://localhost:5000/api/health | GET |
| Register User | http://localhost:5000/api/auth/register | POST |
| Login | http://localhost:5000/api/auth/login | POST |
| Get Projects | http://localhost:5000/api/projects | GET (needs token) |

**Using Postman:**
1. Open Postman → Create a new request
2. For POST `/api/auth/register`, set Body → JSON:
   ```json
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "password123"
   }
   ```
3. Click Send → You'll get back a JWT `token` and `user` object
4. For protected routes (like GET `/api/projects`), add header:  
   `Authorization: Bearer <your_token_here>`

### 3. See the Database
- **If using local MongoDB**: Install **MongoDB Compass** (GUI) → Connect to `mongodb://localhost:27017` → Open database `task-collab-tool`
- **If using MongoDB Atlas**: Go to Atlas dashboard → Browse Collections
- **If using in-memory**: Data is only in RAM and resets when server restarts

### 4. Backend Code Location
All backend code is in the `server/` folder. Key files:
- `server.js` — Main entry point, starts Express + Socket.io
- `controllers/` — Business logic for each feature
- `models/` — Database schemas (what data looks like)
- `routes/` — URL endpoints mapped to controller functions
- `middleware/auth.js` — Verifies JWT tokens

---

## ⚙️ How the Application Works

### User Flow:
```
1. User opens http://localhost:5173
2. Sees Login page → Clicks "Sign up" → Registers
3. Gets redirected to Dashboard
4. Creates a new project (or joins one with invite code)
5. Clicks project → Opens Kanban Board
6. Creates tasks in columns (To Do, In Progress, Done)
7. Drags tasks between columns
8. Clicks a task → Opens detail panel → Edits, adds comments, checks subtasks
9. All changes are broadcast in real-time to other users via Socket.io
```

### Request Flow (Frontend → Backend):
```
React Component
    ↓ calls service function
Service (e.g., taskService.js)
    ↓ makes HTTP request via Axios
Axios Interceptor (api.js)
    ↓ adds JWT token to Authorization header
Express Server (server.js)
    ↓ checks route
Route (routes/tasks.js)
    ↓ calls middleware
Auth Middleware (middleware/auth.js)
    ↓ verifies JWT token
Controller (controllers/taskController.js)
    ↓ interacts with database
Mongoose Model (models/Task.js)
    ↓ queries MongoDB
Response sent back to frontend
```

### Real-Time Flow (Socket.io):
```
User A creates a task
    ↓
Frontend emits socket event: "task-created"
    ↓
Server receives event
    ↓
Server broadcasts to all users in the same project room
    ↓
User B's frontend receives "task-created" event
    ↓
React state updates → UI re-renders with new task
```

---

## 🗄️ Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,          // "John Doe"
  email: String,         // "john@example.com" (unique)
  password: String,      // bcrypt hashed password
  createdAt: Date,
  updatedAt: Date
}
```

### Projects Collection
```javascript
{
  _id: ObjectId,
  name: String,          // "My Project"
  description: String,   // "Project description"
  inviteCode: String,    // "A1B2C3D4" (unique 8-char code)
  createdBy: ObjectId,   // → Users._id
  members: [{
    user: ObjectId,      // → Users._id
    role: "admin"|"member"
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Tasks Collection
```javascript
{
  _id: ObjectId,
  title: String,              // "Design homepage"
  description: String,        // "Create mockups for..."
  status: "todo"|"in-progress"|"done",
  priority: "low"|"medium"|"high",
  position: Number,           // Order within column (for drag-drop)
  assignedTo: ObjectId,       // → Users._id (or null)
  projectId: ObjectId,        // → Projects._id
  createdBy: ObjectId,        // → Users._id
  dueDate: Date,              // (or null)
  subtasks: [{
    text: String,             // "Setup database"
    completed: Boolean        // true/false
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Comments Collection
```javascript
{
  _id: ObjectId,
  taskId: ObjectId,    // → Tasks._id
  userId: ObjectId,    // → Users._id
  text: String,        // "This looks good!"
  createdAt: Date
}
```

### Notifications Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,           // Who receives the notification
  message: String,            // "You were assigned to task 'Design homepage'"
  type: "task_assigned"|"comment_added"|"task_updated",
  read: Boolean,
  relatedTask: ObjectId,
  relatedProject: ObjectId,
  createdAt: Date
}
```

---

## 🔌 API Endpoints (Backend)

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get logged-in user info | ✅ |

### Projects
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| GET | `/api/projects` | List user's projects | ✅ |
| GET | `/api/projects/:id` | Get single project | ✅ |
| POST | `/api/projects` | Create new project | ✅ |
| POST | `/api/projects/join` | Join project via invite code | ✅ |
| PUT | `/api/projects/:id` | Update project | ✅ (admin) |
| DELETE | `/api/projects/:id` | Delete project | ✅ (admin) |
| DELETE | `/api/projects/:id/members/:userId` | Remove member | ✅ (admin) |

### Tasks
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| GET | `/api/tasks/:projectId` | Get all tasks in project | ✅ |
| POST | `/api/tasks` | Create new task | ✅ |
| PUT | `/api/tasks/:id` | Update task | ✅ |
| PUT | `/api/tasks/reorder` | Reorder tasks (drag-drop) | ✅ |
| DELETE | `/api/tasks/:id` | Delete task | ✅ |

### Comments
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| GET | `/api/comments/:taskId` | Get comments for a task | ✅ |
| POST | `/api/comments` | Add comment to a task | ✅ |

### Notifications
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| GET | `/api/notifications` | Get user's notifications | ✅ |
| PUT | `/api/notifications/:id/read` | Mark one notification read | ✅ |
| PUT | `/api/notifications/read-all` | Mark all notifications read | ✅ |

---

## ⚡ Real-Time Features (Socket.io)

### How It Works
1. When a user opens a project board, the frontend **connects to the Socket.io server** with their JWT token
2. The user **joins a "room"** for that specific project
3. When any user makes a change, the event is **broadcast to all users in that room**

### Socket Events

| Event Name | Direction | Description |
|-----------|-----------|-------------|
| `join-project` | Client → Server | User joins a project room |
| `leave-project` | Client → Server | User leaves a project room |
| `task-created` | Both directions | A new task was created |
| `task-updated` | Both directions | A task was edited |
| `task-deleted` | Both directions | A task was deleted |
| `tasks-reordered` | Both directions | Tasks were reordered via drag-drop |
| `comment-added` | Both directions | A comment was added |
| `notification` | Server → Client | A notification for a specific user |

### Testing Real-Time:
1. Open the app in **two browser tabs** (or two different browsers)
2. Login with two different users (or the same user)
3. Both open the same project
4. Create a task in Tab 1 → It instantly appears in Tab 2!

---

## 🏗️ Frontend Architecture

### State Management
- **AuthContext** — Stores logged-in user info and JWT token using React Context API
- **Local state** (useState hooks) — Each page manages its own data
- **Socket events** — Real-time updates modify component state via event listeners

### Routing
```
/login          → Login page
/register       → Register page
/dashboard      → Projects list
/project/:id    → Kanban board for a specific project
```

### Key Components
1. **ProtectedRoute** — Wraps authenticated pages, redirects to /login if no token
2. **ProjectBoard** — The main Kanban board with DragDropContext
3. **TaskDetailPanel** — Slide-in panel from the right showing full task details
4. **NotificationDropdown** — Bell icon in navbar with notification list

---

## 🔐 Authentication Flow

```
REGISTRATION:
1. User fills form (name, email, password)
2. Frontend sends POST /api/auth/register
3. Backend hashes password with bcrypt (12 salt rounds)
4. Saves user to MongoDB
5. Generates JWT token (valid for 7 days)
6. Returns { token, user } to frontend
7. Frontend saves token + user in localStorage
8. Redirects to /dashboard

LOGIN:
1. User enters email + password
2. Frontend sends POST /api/auth/login
3. Backend finds user by email
4. Compares password with bcrypt.compare()
5. If match → Generates JWT, returns { token, user }
6. Frontend saves to localStorage, redirects to /dashboard

EVERY API CALL:
1. Axios interceptor reads token from localStorage
2. Adds "Authorization: Bearer <token>" header
3. Backend auth middleware verifies JWT
4. If valid → req.user is set, request proceeds
5. If invalid → 401 Unauthorized response
```

---

## 🔑 Key Code Explanations

### 1. Password Hashing (server/models/User.js)
```javascript
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```
This runs BEFORE saving a user. It hashes the password so the plain text password is never stored in the database.

### 2. JWT Middleware (server/middleware/auth.js)
```javascript
const token = req.header('Authorization')?.replace('Bearer ', '');
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findById(decoded.id);
req.user = user;
```
This extracts the token from the request header, verifies it, and attaches the user to the request object.

### 3. Drag & Drop (client/src/pages/ProjectBoard.jsx)
Uses `@hello-pangea/dnd` library:
- `DragDropContext` wraps the entire board
- `Droppable` makes each column a drop target
- `Draggable` makes each task card draggable
- `onDragEnd` callback updates task positions in DB and broadcasts via Socket.io

### 4. Real-Time Updates (client/src/pages/ProjectBoard.jsx)
```javascript
socket.on('task-created', (task) => {
  setTasks(prev => [...prev, task]);
});
```
When another user creates a task, this listener adds it to the local state, causing React to re-render the board.

### 5. Axios Interceptor (client/src/services/api.js)
```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```
This automatically attaches the JWT token to every API request so you don't have to do it manually.

---

## 🧪 Complete A-to-Z Testing Guide

This section covers **everything** you need to test the application — API testing, response verification, UI testing, real-time testing, and database verification.

---

### 📋 Part 1: API Testing with Postman (or Browser)

> Download Postman from https://www.postman.com/downloads/ (free)
> Or use the VS Code extension "Thunder Client"

#### Setting Up Postman
1. Open Postman → Click **"New"** → **"Collection"** → Name it "TaskFlow API"
2. Set Base URL variable: `http://localhost:5000`

---

#### Test 1: Register a User
```
Method: POST
URL: http://localhost:5000/api/auth/register
Headers: Content-Type: application/json
Body (raw JSON):
{
  "name": "Anshu Kumar",
  "email": "anshu@test.com",
  "password": "password123"
}
```

**✅ Expected Response (Status 201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "69d2a7b627d646e7c66156c8",
    "name": "Anshu Kumar",
    "email": "anshu@test.com"
  }
}
```
**📌 SAVE the `token` value — you need it for all next requests!**

**❌ Error Response (Status 400 — user already exists):**
```json
{
  "message": "User already exists"
}
```

---

#### Test 2: Login
```
Method: POST
URL: http://localhost:5000/api/auth/login
Headers: Content-Type: application/json
Body (raw JSON):
{
  "email": "anshu@test.com",
  "password": "password123"
}
```

**✅ Expected Response (Status 200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "69d2a7b627d646e7c66156c8",
    "name": "Anshu Kumar",
    "email": "anshu@test.com"
  }
}
```

**❌ Error Response (Status 401 — wrong password):**
```json
{
  "message": "Invalid credentials"
}
```

---

#### Test 3: Get Current User Profile
```
Method: GET
URL: http://localhost:5000/api/auth/me
Headers:
  Authorization: Bearer <paste_your_token_here>
```

**✅ Expected Response (Status 200):**
```json
{
  "_id": "69d2a7b627d646e7c66156c8",
  "name": "Anshu Kumar",
  "email": "anshu@test.com",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**❌ Error Response (Status 401 — no token or invalid token):**
```json
{
  "message": "Not authorized, no token"
}
```

---

#### Test 4: Create a Project
```
Method: POST
URL: http://localhost:5000/api/projects
Headers:
  Content-Type: application/json
  Authorization: Bearer <your_token>
Body (raw JSON):
{
  "name": "Marketing Campaign",
  "description": "Q2 2024 marketing initiatives"
}
```

**✅ Expected Response (Status 201):**
```json
{
  "_id": "69d2a7d627d646e7c66156cf",
  "name": "Marketing Campaign",
  "description": "Q2 2024 marketing initiatives",
  "inviteCode": "A1B2C3D4",
  "createdBy": "69d2a7b627d646e7c66156c8",
  "members": [
    {
      "user": "69d2a7b627d646e7c66156c8",
      "role": "admin"
    }
  ]
}
```
**📌 SAVE the `_id` value — you need it for task operations!**
**📌 SAVE the `inviteCode` — other users use this to join!**

---

#### Test 5: Get All Projects
```
Method: GET
URL: http://localhost:5000/api/projects
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):** Array of projects
```json
[
  {
    "_id": "69d2a7d627d646e7c66156cf",
    "name": "Marketing Campaign",
    "description": "Q2 2024 marketing initiatives",
    "inviteCode": "A1B2C3D4",
    "members": [...]
  }
]
```

---

#### Test 6: Join a Project (with Invite Code)
```
Method: POST
URL: http://localhost:5000/api/projects/join
Headers:
  Content-Type: application/json
  Authorization: Bearer <different_user_token>
Body (raw JSON):
{
  "inviteCode": "A1B2C3D4"
}
```

**✅ Expected Response (Status 200):** The full project with you added as member

**❌ Error Response (Status 404):**
```json
{
  "message": "Invalid invite code"
}
```

---

#### Test 7: Create a Task
```
Method: POST
URL: http://localhost:5000/api/tasks
Headers:
  Content-Type: application/json
  Authorization: Bearer <your_token>
Body (raw JSON):
{
  "title": "Design landing page",
  "description": "Create mockups for the homepage",
  "status": "todo",
  "priority": "high",
  "projectId": "<paste_project_id_here>",
  "dueDate": "2024-12-31"
}
```

**✅ Expected Response (Status 201):**
```json
{
  "_id": "69d2a8f627d646e7c66156d5",
  "title": "Design landing page",
  "description": "Create mockups for the homepage",
  "status": "todo",
  "priority": "high",
  "position": 0,
  "projectId": "69d2a7d627d646e7c66156cf",
  "createdBy": { "_id": "...", "name": "Anshu Kumar", "email": "anshu@test.com" },
  "assignedTo": null,
  "subtasks": [],
  "dueDate": "2024-12-31T00:00:00.000Z"
}
```

---

#### Test 8: Get All Tasks for a Project
```
Method: GET
URL: http://localhost:5000/api/tasks/<project_id>
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):** Array of tasks sorted by position

---

#### Test 9: Update a Task
```
Method: PUT
URL: http://localhost:5000/api/tasks/<task_id>
Headers:
  Content-Type: application/json
  Authorization: Bearer <your_token>
Body (raw JSON):
{
  "title": "Design landing page v2",
  "priority": "medium",
  "status": "in-progress",
  "subtasks": [
    { "text": "Create wireframe", "completed": false },
    { "text": "Choose color palette", "completed": true }
  ]
}
```

**✅ Expected Response (Status 200):** Updated task object

---

#### Test 10: Delete a Task
```
Method: DELETE
URL: http://localhost:5000/api/tasks/<task_id>
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):**
```json
{
  "message": "Task deleted",
  "taskId": "69d2a8f627d646e7c66156d5"
}
```

---

#### Test 11: Add a Comment
```
Method: POST
URL: http://localhost:5000/api/comments
Headers:
  Content-Type: application/json
  Authorization: Bearer <your_token>
Body (raw JSON):
{
  "taskId": "<task_id>",
  "text": "Great progress on this task!"
}
```

**✅ Expected Response (Status 201):**
```json
{
  "_id": "69d2b00027d646e7c6615700",
  "taskId": "69d2a8f627d646e7c66156d5",
  "userId": { "_id": "...", "name": "Anshu Kumar" },
  "text": "Great progress on this task!",
  "createdAt": "2024-01-01T12:00:00.000Z"
}
```

---

#### Test 12: Get Comments for a Task
```
Method: GET
URL: http://localhost:5000/api/comments/<task_id>
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):** Array of comments

---

#### Test 13: Get Notifications
```
Method: GET
URL: http://localhost:5000/api/notifications
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):**
```json
[
  {
    "_id": "69d2b10027d646e7c6615710",
    "message": "You were assigned to task \"Design landing page\"",
    "type": "task_assigned",
    "read": false,
    "createdAt": "2024-01-01T12:30:00.000Z"
  }
]
```

---

#### Test 14: Mark Notification as Read
```
Method: PUT
URL: http://localhost:5000/api/notifications/<notification_id>/read
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):** Updated notification with `read: true`

---

#### Test 15: Mark All Notifications as Read
```
Method: PUT
URL: http://localhost:5000/api/notifications/read-all
Headers:
  Authorization: Bearer <your_token>
```

**✅ Expected Response (Status 200):**
```json
{
  "message": "All notifications marked as read"
}
```

---

### 📋 Part 2: HTTP Response Codes Reference

| Status Code | Meaning | When It Happens |
|:-----------:|---------|-----------------|
| **200** | OK - Success | GET, PUT requests succeed |
| **201** | Created | POST creates a new resource (user, project, task, comment) |
| **400** | Bad Request | Missing required fields (e.g., no title for task) |
| **401** | Unauthorized | No token, expired token, or invalid token |
| **403** | Forbidden | User doesn't have permission (e.g., not a project member) |
| **404** | Not Found | Resource doesn't exist (wrong ID or invalid invite code) |
| **500** | Server Error | Bug in backend code or database connection issue |

### How to Check Response Codes:
- **Postman**: Look at the status code in the top-right of response area
- **Browser DevTools**: Press `F12` → Network tab → Click any request → See "Status" column
- **Backend Terminal**: Errors (500) are logged with details

---

### 📋 Part 3: Frontend UI Testing (Step-by-Step)

#### Authentication Tests
| # | Test Case | Steps | Expected Result |
|:---:|-----------|-------|-----------------|
| 1 | Register with valid data | Go to /register → Fill all fields → Submit | Redirect to /dashboard, welcome toast |
| 2 | Register with existing email | Use same email again | Error toast: "User already exists" |
| 3 | Register with mismatched passwords | Type different confirm password | Form shows error, submit disabled |
| 4 | Login with valid credentials | Go to /login → Enter email/password → Submit | Redirect to /dashboard |
| 5 | Login with wrong password | Enter wrong password | Error toast: "Invalid credentials" |
| 6 | Access protected page without login | Go to /dashboard directly (no login) | Redirect to /login |
| 7 | Logout | Click logout icon (top-right) | Redirect to /login, token cleared |

#### Project Tests
| # | Test Case | Steps | Expected Result |
|:---:|-----------|-------|-----------------|
| 8 | Create project | Dashboard → New Project → Fill name → Create | Project card appears on dashboard |
| 9 | Open project | Click project card | Kanban board opens with 3 columns |
| 10 | Join project | Dashboard → Join → Enter invite code | Project added to dashboard |
| 11 | Join with invalid code | Enter wrong invite code | Error toast |
| 12 | View invite code | Open project → Click "Members" | Shows invite code + member list |

#### Task Tests
| # | Test Case | Steps | Expected Result |
|:---:|-----------|-------|-----------------|
| 13 | Create task (To Do) | Click "+" on To Do → Type title → Enter | Task card appears in To Do column |
| 14 | Create task (In Progress) | Click "+" on In Progress → Type → Enter | Task appears in In Progress |
| 15 | Create task (Done) | Click "+" on Done → Type → Enter | Task appears in Done |
| 16 | Drag task to another column | Drag "Design" from To Do → Drop on In Progress | Task moves to In Progress |
| 17 | Open task details | Click on any task card | Side panel slides open from right |
| 18 | Edit task title | Click pencil → Change title → Save | Title updates on card |
| 19 | Change priority | Edit mode → Select "High" → Save | Priority badge changes to red |
| 20 | Set due date | Edit mode → Pick date → Save | Date shown on detail panel |
| 21 | Delete task | Click trash icon in detail panel | Task removed from board |

#### Subtask Tests
| # | Test Case | Steps | Expected Result |
|:---:|-----------|-------|-----------------|
| 22 | Add subtask | Type in subtask input → Click Add | Subtask appears with checkbox |
| 23 | Mark subtask complete | Check the checkbox | Strikethrough text + progress bar fills |
| 24 | Uncheck subtask | Uncheck the checkbox | Text normal + progress bar decreases |
| 25 | Delete subtask | Hover subtask → Click X | Subtask removed |
| 26 | Progress bar | Add 2 subtasks, complete 1 | Bar shows 50% filled |

#### Comment Tests
| # | Test Case | Steps | Expected Result |
|:---:|-----------|-------|-----------------|
| 27 | Add comment | Type in comment input → Click Send | Comment appears with name + time |
| 28 | Empty comment | Click Send without typing | Nothing happens (button disabled) |

#### Notification Tests
| # | Test Case | Steps | Expected Result |
|:---:|-----------|-------|-----------------|
| 29 | Notification bell | After getting notified | Red badge with count on bell icon |
| 30 | View notifications | Click bell icon | Dropdown shows notification list |
| 31 | Mark as read | Click on unread notification | Blue dot disappears |
| 32 | Mark all read | Click "Mark all read" | All notifications clear |

---

### 📋 Part 4: Real-Time (Socket.io) Testing

#### How to Test Real-Time Updates:

**Setup:** Open the app in **two browser tabs** (or two different browsers)

| # | Test | Steps | Expected Result |
|:---:|------|-------|-----------------|
| 33 | Task created | Tab 1: Create a task | Tab 2: Task appears automatically |
| 34 | Task moved | Tab 1: Drag task to another column | Tab 2: Task moves to same column |
| 35 | Task deleted | Tab 1: Delete a task | Tab 2: Task disappears |
| 36 | Comment added | Tab 1: Add comment (open same task) | Tab 2: Comment appears in real-time |
| 37 | Task updated | Tab 1: Edit task priority | Tab 2: Priority badge updates |

#### How to Verify Socket.io is Working:
1. Open browser DevTools (F12) → **Network** tab
2. Filter by **"WS"** (WebSocket)
3. Click on the WebSocket connection → **Messages** tab
4. You'll see real-time messages being sent/received like:
   ```
   42["task-created", {...task data...}]
   42["join-project", "69d2a7d627d646e7c66156cf"]
   ```

---

### 📋 Part 5: Database Verification

#### Option A: MongoDB Compass (GUI — Recommended)
1. Download MongoDB Compass from https://www.mongodb.com/try/download/compass
2. Connect to `mongodb://localhost:27017`
3. Click database `task-collab-tool`
4. You'll see 5 collections:
   - `users` — Check registered users (password is hashed!)
   - `projects` — Check created projects with members array
   - `tasks` — Check tasks with status, priority, position
   - `comments` — Check comments linked to tasks
   - `notifications` — Check notifications linked to users

#### Option B: MongoDB Shell (Terminal)
```bash
mongosh
use task-collab-tool
db.users.find().pretty()
db.projects.find().pretty()
db.tasks.find().pretty()
db.comments.find().pretty()
db.notifications.find().pretty()
```

#### Option C: In-Memory MongoDB (No Install Needed)
If you're using in-memory MongoDB, data is only in RAM. You can verify through API responses (Postman or browser Network tab).

---

### 📋 Part 6: Error Handling Tests

| # | Scenario | How to Test | Expected Behavior |
|:---:|----------|-------------|-------------------|
| 38 | No auth token | Remove token, call GET /api/projects | 401 error, "Not authorized" |
| 39 | Invalid token | Use fake token string | 401 error |
| 40 | Access other's project | Use your token to GET /api/tasks/wrong_project_id | 403 or 404 error |
| 41 | Create task without title | POST /api/tasks with empty title | 400 error, "Title required" |
| 42 | Invalid project ID | GET /api/projects/invalid_id | 500 or 404 error |
| 43 | Duplicate email register | Register with existing email | 400 error, "User already exists" |

---

### 📋 Part 7: Browser DevTools Testing Guide

#### Console Tab (F12 → Console)
- See JavaScript errors (red), warnings (yellow), and logs (gray)
- Socket.io connection messages appear here
- Type `localStorage.getItem('token')` to see your stored JWT token
- Type `localStorage.getItem('user')` to see your stored user data

#### Network Tab (F12 → Network)
- See EVERY API request your app makes
- Click any request to see:
  - **Headers** — Authorization token being sent
  - **Payload** — Request body (what you sent)
  - **Response** — Server response data (what came back)
  - **Status** — 200, 201, 400, 401, 500 etc.
- Filter by **XHR** to see only API calls (hide CSS/JS/images)
- Filter by **WS** to see WebSocket (Socket.io) messages

#### Application Tab (F12 → Application)
- **Local Storage** → See stored `token` and `user`
- Clear storage to simulate "logged out" state

---

## ❗ Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoDB not available` | The app auto-uses in-memory MongoDB. Or install MongoDB locally. |
| `Port 5000 in use` | Change PORT in `.env` or kill the process using port 5000 |
| `Port 5173 in use` | Run `npx vite --port 3000` to use a different port |
| `Cannot connect to backend` | Make sure backend is running (`npm run dev` in server/) |
| `Token expired` | Login again to get a new JWT token |
| `Task update fails` | Check server terminal for error messages |
| `Socket not connecting` | Ensure backend is running and CLIENT_URL is correct in `.env` |

---

## 🏆 Features Summary

| Feature | Implementation |
|---------|---------------|
| ✅ User Registration & Login | JWT + bcrypt |
| ✅ Protected Routes | Auth middleware (backend) + ProtectedRoute (frontend) |
| ✅ Project CRUD | Express routes + Mongoose |
| ✅ Team Invite System | Unique 8-char invite codes |
| ✅ Kanban Board (3 columns) | React + @hello-pangea/dnd |
| ✅ Task CRUD | Full create/read/update/delete |
| ✅ Drag & Drop | @hello-pangea/dnd with position tracking |
| ✅ Task Priorities | Low / Medium / High with color coding |
| ✅ Due Dates | Date picker with display |
| ✅ Task Assignment | Assign to project members |
| ✅ Subtask Checklist | Add/check/remove subtasks with progress bar |
| ✅ Comments System | Add comments with user name + timestamp |
| ✅ Real-Time Updates | Socket.io broadcasting |
| ✅ Notifications | Bell icon with unread count |
| ✅ Responsive UI | Tailwind CSS responsive design |

---

## 🚀 Deployment (For Production)

### Frontend → Vercel / Netlify
```bash
cd client
npm run build    # Creates dist/ folder
# Upload dist/ to Vercel or Netlify
```

### Backend → Render / Railway
1. Push server/ code to GitHub
2. Connect GitHub repo to Render/Railway
3. Set environment variables (PORT, MONGODB_URI, JWT_SECRET, CLIENT_URL)
4. Deploy

### Database → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Get connection string
3. Set MONGODB_URI in backend env vars

---

*Built with ❤️ using React, Node.js, Express, MongoDB, and Socket.io*
