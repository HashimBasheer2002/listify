# Listify — Task Management Application

Listify is a responsive full-stack task management application built using the MERN stack. It provides a clean, intuitive interface for organizing, managing, and tracking personal tasks.

Developed as part of a technical machine test for Pokak Technologies.

## Features

- User registration and authentication
- JWT authentication using HttpOnly cookies
- Secure password hashing with bcrypt
- Protected frontend routes and backend APIs
- Create, view, update, and delete tasks
- Task status management — Pending, In Progress, and Completed
- Custom task card colors
- Interactive calendar
- Custom delete confirmation dialog
- Toast notifications
- Client-side and server-side validation
- User-specific task management
- Responsive user interface
- Custom 404 page

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| State Management | React Context API |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt, HttpOnly Cookies |
| Validation | Zod |
| Security | Helmet, CORS, Origin Validation, Rate Limiting |
| UI Components | Lucide React, React Icons, React Toastify |

## Project Structure

```text
listify/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── constants/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       └── utils/
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── utils/
│       └── validators/
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js 22.12+ or a compatible newer version
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### Backend Setup

```bash
cd server
npm ci
```

Create a `.env` file using `.env.example` as a reference and configure the MongoDB connection string, JWT secret, client URL, and server port.

Start the development server:

```bash
npm run dev
```

### Frontend Setup

```bash
cd client
npm ci
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/logout | Log out |
| GET | /api/auth/me | Retrieve authenticated user |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Retrieve user tasks |
| POST | /api/tasks | Create a task |
| GET | /api/tasks/:id | Retrieve a specific task |
| PATCH | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

Task endpoints require authentication. State-changing requests must originate from the configured client origin.

## Security

- Passwords are hashed before database storage.
- JWTs are stored in HttpOnly cookies.
- Protected APIs validate authenticated users.
- Task operations are restricted to their respective owners.
- Request payloads are validated on the backend.
- Sensitive environment variables are excluded from version control.

## Production Build

```bash
cd client
npm run lint
npm run build
```

## Deployment

Planned deployment:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

The live application URL will be added after deployment.

## Author

**Hashim Basheer**

Full Stack Developer

Developed for the Pokak Technologies technical assessment.