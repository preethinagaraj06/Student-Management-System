import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const allowedStatuses = ["Active", "Inactive", "Graduated"];
const allowedCourseStatuses = ["Active", "Inactive"];

// Helper functions
const pick = (object, fields) => {
  const result = {};

  fields.forEach((field) => {
    result[field] = object[field];
  });

  return result;
};

const validateStudent = (data) => {
  const requiredFields = [
    "student_code",
    "full_name",
    "email",
    "phone",
    "course",
    "year_level",
    "status",
    "enrollment_date",
  ];

  for (const field of requiredFields) {
    if (
      data[field] === undefined ||
      data[field] === null ||
      String(data[field]).trim() === ""
    ) {
      return `${field.replaceAll("_", " ")} is required`;
    }
  }

  if (!allowedStatuses.includes(data.status)) {
    return "Invalid student status";
  }

  const year = Number(data.year_level);

  if (!Number.isInteger(year) || year < 1 || year > 6) {
    return "Year level must be between 1 and 6";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return "Enter a valid email address";
  }

  return null;
};

const validateCourse = (data) => {
  const requiredFields = [
    "course_code",
    "course_name",
    "department",
    "duration_years",
    "status",
  ];

  for (const field of requiredFields) {
    if (
      data[field] === undefined ||
      data[field] === null ||
      String(data[field]).trim() === ""
    ) {
      return `${field.replaceAll("_", " ")} is required`;
    }
  }

  if (!allowedCourseStatuses.includes(data.status)) {
    return "Invalid course status";
  }

  const duration = Number(data.duration_years);

  if (!Number.isInteger(duration) || duration < 1 || duration > 10) {
    return "Course duration must be between 1 and 10 years";
  }

  return null;
};

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      database: "disconnected",
      message: error.message,
    });
  }
});

// ===============================
// STUDENT APIs
// ===============================

// Get all students
app.get("/api/students", async (req, res) => {
  try {
    const { search = "", status = "", course = "" } = req.query;

    let sql = `
      SELECT *
      FROM students
      WHERE 1 = 1
    `;

    const values = [];

    if (search) {
      sql += `
        AND (
          student_code LIKE ?
          OR full_name LIKE ?
          OR email LIKE ?
          OR phone LIKE ?
        )
      `;

      const keyword = `%${search}%`;

      values.push(keyword, keyword, keyword, keyword);
    }

    if (status) {
      sql += " AND status = ?";
      values.push(status);
    }

    if (course) {
      sql += " AND course = ?";
      values.push(course);
    }

    sql += " ORDER BY id DESC";

    const [students] = await pool.query(sql, values);

    res.json(students);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch students",
      error: error.message,
    });
  }
});

// Get student by ID
app.get("/api/students/:id", async (req, res) => {
  try {
    const [students] = await pool.query(
      "SELECT * FROM students WHERE id = ?",
      [req.params.id]
    );

    if (students.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json(students[0]);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch student",
      error: error.message,
    });
  }
});

// Add student
app.post("/api/students", async (req, res) => {
  try {
    const data = req.body;
    const validationError = validateStudent(data);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const [courses] = await pool.query(
      `SELECT id FROM courses
       WHERE course_name = ? AND status = 'Active'`,
      [data.course]
    );

    if (courses.length === 0) {
      return res.status(400).json({
        message: "Please select an active course",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO students
      (
        name,
        full_name,
        student_code,
        email,
        phone,
        course,
        year_level,
        status,
        enrollment_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.full_name,
        data.full_name,
        data.student_code,
        data.email,
        data.phone,
        data.course,
        data.year_level,
        data.status,
        data.enrollment_date,
      ]
    );

    res.status(201).json({
      message: "Student added successfully",
      id: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Student code or email already exists",
      });
    }

    res.status(500).json({
      message: "Failed to add student",
      error: error.message,
    });
  }
});

// Update student
app.put("/api/students/:id", async (req, res) => {
  try {
    const data = req.body;
    const validationError = validateStudent(data);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const [courses] = await pool.query(
      `SELECT id FROM courses
       WHERE course_name = ? AND status = 'Active'`,
      [data.course]
    );

    if (courses.length === 0) {
      return res.status(400).json({
        message: "Please select an active course",
      });
    }

    const [result] = await pool.query(
      `UPDATE students
       SET
        name = ?,
        full_name = ?,
        student_code = ?,
        email = ?,
        phone = ?,
        course = ?,
        year_level = ?,
        status = ?,
        enrollment_date = ?
       WHERE id = ?`,
      [
        data.full_name,
        data.full_name,
        data.student_code,
        data.email,
        data.phone,
        data.course,
        data.year_level,
        data.status,
        data.enrollment_date,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student updated successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Student code or email already exists",
      });
    }

    res.status(500).json({
      message: "Failed to update student",
      error: error.message,
    });
  }
});

// Delete student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM students WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete student",
      error: error.message,
    });
  }
});

// ===============================
// COURSE APIs
// ===============================

// Get all courses
app.get("/api/courses", async (req, res) => {
  try {
    const { search = "", status = "" } = req.query;

    let sql = `
      SELECT
        c.*,
        (
          SELECT COUNT(*)
          FROM students s
          WHERE s.course = c.course_name
        ) AS enrolled_count
      FROM courses c
      WHERE 1 = 1
    `;

    const values = [];

    if (search) {
      sql += `
        AND (
          c.course_code LIKE ?
          OR c.course_name LIKE ?
          OR c.department LIKE ?
        )
      `;

      const keyword = `%${search}%`;

      values.push(keyword, keyword, keyword);
    }

    if (status) {
      sql += " AND c.status = ?";
      values.push(status);
    }

    sql += " ORDER BY c.id DESC";

    const [courses] = await pool.query(sql, values);

    res.json(courses);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch courses",
      error: error.message,
    });
  }
});

// Get course by ID
app.get("/api/courses/:id", async (req, res) => {
  try {
    const [courses] = await pool.query(
      "SELECT * FROM courses WHERE id = ?",
      [req.params.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.json(courses[0]);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch course",
      error: error.message,
    });
  }
});

// Add course
app.post("/api/courses", async (req, res) => {
  try {
    const data = req.body;
    const validationError = validateCourse(data);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO courses
      (
        course_code,
        course_name,
        department,
        duration_years,
        status
      )
      VALUES (?, ?, ?, ?, ?)`,
      [
        data.course_code,
        data.course_name,
        data.department,
        data.duration_years,
        data.status,
      ]
    );

    res.status(201).json({
      message: "Course added successfully",
      id: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Course code or course name already exists",
      });
    }

    res.status(500).json({
      message: "Failed to add course",
      error: error.message,
    });
  }
});

// Update course
app.put("/api/courses/:id", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const data = req.body;
    const validationError = validateCourse(data);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    await connection.beginTransaction();

    const [existing] = await connection.query(
      "SELECT * FROM courses WHERE id = ? FOR UPDATE",
      [req.params.id]
    );

    if (existing.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Course not found",
      });
    }

    const oldCourseName = existing[0].course_name;

    await connection.query(
      `UPDATE courses
       SET
        course_code = ?,
        course_name = ?,
        department = ?,
        duration_years = ?,
        status = ?
       WHERE id = ?`,
      [
        data.course_code,
        data.course_name,
        data.department,
        data.duration_years,
        data.status,
        req.params.id,
      ]
    );

    if (oldCourseName !== data.course_name) {
      await connection.query(
        "UPDATE students SET course = ? WHERE course = ?",
        [data.course_name, oldCourseName]
      );
    }

    await connection.commit();

    res.json({
      message: "Course updated successfully",
    });
  } catch (error) {
    await connection.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Course code or course name already exists",
      });
    }

    res.status(500).json({
      message: "Failed to update course",
      error: error.message,
    });
  } finally {
    connection.release();
  }
});

// Delete course
app.delete("/api/courses/:id", async (req, res) => {
  try {
    const [courses] = await pool.query(
      "SELECT course_name FROM courses WHERE id = ?",
      [req.params.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    const [students] = await pool.query(
      "SELECT COUNT(*) AS total FROM students WHERE course = ?",
      [courses[0].course_name]
    );

    if (students[0].total > 0) {
      return res.status(409).json({
        message: "Cannot delete a course that has enrolled students",
      });
    }

    await pool.query(
      "DELETE FROM courses WHERE id = ?",
      [req.params.id]
    );

    res.json({
      message: "Course deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete course",
      error: error.message,
    });
  }
});

// ===============================
// ANALYTICS API
// ===============================

app.get("/api/analytics", async (req, res) => {
  try {
    const [[studentCount]] = await pool.query(
      "SELECT COUNT(*) AS total_students FROM students"
    );

    const [[activeCount]] = await pool.query(
      "SELECT COUNT(*) AS active_students FROM students WHERE status = 'Active'"
    );

    const [[inactiveCount]] = await pool.query(
      "SELECT COUNT(*) AS inactive_students FROM students WHERE status = 'Inactive'"
    );

    const [[graduatedCount]] = await pool.query(
      "SELECT COUNT(*) AS graduated_students FROM students WHERE status = 'Graduated'"
    );

    const [[courseCount]] = await pool.query(
      "SELECT COUNT(*) AS total_courses FROM courses"
    );

    const [courses] = await pool.query(`
      SELECT course, COUNT(*) AS count
      FROM students
      GROUP BY course
      ORDER BY count DESC
    `);

    res.json({
      total_students: studentCount.total_students,
      active_students: activeCount.active_students,
      inactive_students: inactiveCount.inactive_students,
      graduated_students: graduatedCount.graduated_students,
      total_courses: courseCount.total_courses,
      courses,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch analytics",
      error: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});