# Student Management System

A full-stack web application developed as part of my internship at **Codomax Digital Solutions**. The project focuses on simplifying student and course administration through a centralized dashboard with student management, course management, enrollment tracking, and analytical reports.

## Internship Project

**Organization:** Codomax Digital Solutions  
**Project:** Student Management System  
**Domain:** Full Stack Web Development  
**Project Type:** Internship Project

This project provided an opportunity to apply full-stack development concepts, work with REST APIs, integrate a relational database, and build a responsive web application.

## Features

### Dashboard
- Overview of total students.
- Active, inactive, and graduated student statistics.
- Course-wise student distribution.
- Quick access to student and course management.

### Student Management
- Add, view, update, and delete student records.
- Search students by name, student ID, email, or phone number.
- Filter students by course and status.
- Track enrollment dates and academic year levels.

### Course Management
- Add, edit, and delete courses.
- Manage course codes, names, departments, and duration.
- Activate or deactivate courses.
- Search and filter courses.
- Track enrolled student counts.
- Prevent deletion of courses with enrolled students.

### Reports and Analytics
- View student statistics.
- Analyze course-wise enrollment.
- Export student records as CSV files.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MySQL | Relational database |
| mysql2 | Database connectivity |
| CSS3 | Responsive user interface |
| JavaScript | Application logic |

## Project Structure

```text
Student-Management-System-Prototype/
│
├── server/
│   ├── db.js
│   └── index.js
│
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
│
├── index.html
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js
- npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/preethinagaraj06/Student-Management-System-Prototype.git
```

### 2. Navigate to the Project

```bash
cd Student-Management-System-Prototype
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure MySQL Database

Create the database:

```sql
CREATE DATABASE student_management;
```

Create the required `students` and `courses` tables using the project database schema.

### 5. Configure Environment Variables

Create a `.env` file in the location expected by the backend configuration.

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
```

Replace the example password with your local MySQL password. Do not upload actual credentials to GitHub.

### 6. Run the Application

```bash
npm run dev
```

Local development URLs:

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## API Endpoints

### Student APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students/:id` | Retrieve a student |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

### Course APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses` | Retrieve all courses |
| GET | `/api/courses/:id` | Retrieve a course |
| POST | `/api/courses` | Add a course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |

### Analytics API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics` | Retrieve dashboard statistics |

## Key Learning Outcomes

- Developed a responsive frontend using React.
- Built RESTful APIs using Node.js and Express.js.
- Integrated MySQL for relational data management.
- Implemented CRUD operations for students and courses.
- Connected frontend components with backend APIs.
- Worked with search, filtering, and data visualization.
- Implemented CSV report export functionality.

## Future Enhancements

- Administrator authentication and role-based access.
- Student profile management.
- Advanced reporting and data visualization.
- Cloud database integration.
- Production deployment and environment configuration.

## Internship

**Developed as part of the Full Stack Development Internship at Codomax Digital Solutions.**

## Author

**Preethi N**  
Computer Science and Engineering Student

GitHub: [preethinagaraj06](https://github.com/preethinagaraj06)

---

*This project demonstrates practical application of full-stack web development concepts, database integration, REST API development, and responsive UI design as part of my internship learning experience.*