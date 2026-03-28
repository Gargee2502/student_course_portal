# Student Course Portal

A full-stack web application where students can register, log in, view available courses, and enroll in them online.

---

## Tech Stack

- Frontend | HTML5, CSS3, Vanilla JavaScript 
- Backend | Node.js, Express.js 
- Database | MongoDB, Mongoose 
- Auth | JWT + bcryptjs 

---

## Features

- Student registration and login
- JWT-based authentication
- Enroll and drop courses
- Student dashboard with enrolled courses
- Form validation on frontend and backend
- Responsive yellow-themed UI

---

## Project Structure
```
student-registration/
├── backend/
│   ├── models/
│   │   ├── Student.js
│   │   ├── Course.js
│   │   └── Enrollment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   └── enrollmentRoutes.js
│   ├── server.js
│   └── seeder.js
├── frontend/
│   ├── index.html
│   ├── courses.html
│   ├── dashboard.html
│   ├── style.css
│   ├── app.js
│   ├── courses.js
│   └── dashboard.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Development Tools

- **VS Code** — code editor
- **Thunder Client** — API testing (VS Code extension)
- **MongoDB Compass** — database viewer
- **Browser DevTools** — frontend debugging
- **Git** — version control