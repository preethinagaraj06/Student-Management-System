import { useEffect, useMemo, useState } from "react";
import "./styles.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

const emptyStudent = {
  student_code: "",
  full_name: "",
  email: "",
  phone: "",
  course: "",
  year_level: "1",
  status: "Active",
  enrollment_date: new Date().toISOString().slice(0, 10),
};

const emptyCourse = {
  course_code: "",
  course_name: "",
  department: "Engineering",
  duration_years: "4",
  status: "Active",
};

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

function App() {
  const [page, setPage] = useState("Dashboard");
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [health, setHealth] = useState("checking");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [studentSearch, setStudentSearch] = useState("");
  const [studentStatus, setStudentStatus] = useState("All");
  const [studentCourse, setStudentCourse] = useState("All");

  const [courseSearch, setCourseSearch] = useState("");
  const [courseStatus, setCourseStatus] = useState("All");

  const [studentModal, setStudentModal] = useState(false);
  const [courseModal, setCourseModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);

  const [studentForm, setStudentForm] = useState(emptyStudent);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [saving, setSaving] = useState(false);

  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    setError("");

    try {
      const [studentData, courseData, analyticsData] = await Promise.all([
        apiRequest("/students"),
        apiRequest("/courses"),
        apiRequest("/analytics"),
      ]);

      setStudents(Array.isArray(studentData) ? studentData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
      setAnalytics(analyticsData || {});
      setHealth("connected");
    } catch (err) {
      setError(err.message);
      setHealth("disconnected");
    } finally {
      setLoading(false);
    }
  }

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  const activeCourses = useMemo(
    () => courses.filter((course) => course.status === "Active"),
    [courses]
  );

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const keyword = studentSearch.toLowerCase();

      const matchesSearch =
        !keyword ||
        [
          student.student_code,
          student.full_name || student.name,
          student.email,
          student.phone,
          student.course,
        ].some((value) => String(value || "").toLowerCase().includes(keyword));

      const matchesStatus =
        studentStatus === "All" || student.status === studentStatus;

      const matchesCourse =
        studentCourse === "All" || student.course === studentCourse;

      return matchesSearch && matchesStatus && matchesCourse;
    });
  }, [students, studentSearch, studentStatus, studentCourse]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const keyword = courseSearch.toLowerCase();

      const matchesSearch =
        !keyword ||
        [
          course.course_code,
          course.course_name,
          course.department,
        ].some((value) => String(value || "").toLowerCase().includes(keyword));

      const matchesStatus =
        courseStatus === "All" || course.status === courseStatus;

      return matchesSearch && matchesStatus;
    });
  }, [courses, courseSearch, courseStatus]);

  function openAddStudent() {
    setEditingStudent(null);
    setStudentForm({
      ...emptyStudent,
      course: activeCourses[0]?.course_name || "",
    });
    setStudentModal(true);
  }

  function openEditStudent(student) {
    setEditingStudent(student);
    setStudentForm({
      student_code: student.student_code || "",
      full_name: student.full_name || student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      course: student.course || "",
      year_level: String(student.year_level || "1"),
      status: student.status || "Active",
      enrollment_date: student.enrollment_date
        ? String(student.enrollment_date).slice(0, 10)
        : "",
    });
    setStudentModal(true);
  }

  async function saveStudent(event) {
    event.preventDefault();

    if (!studentForm.course) {
      showNotice("Please select an active course.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...studentForm,
        year_level: Number(studentForm.year_level),
      };

      if (editingStudent) {
        await apiRequest(`/students/${editingStudent.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showNotice("Student updated successfully.");
      } else {
        await apiRequest("/students", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotice("Student added successfully.");
      }

      setStudentModal(false);
      setEditingStudent(null);
      setStudentForm(emptyStudent);
      await loadAll();
    } catch (err) {
      showNotice(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.full_name || student.name}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/students/${student.id}`, {
        method: "DELETE",
      });
      showNotice("Student deleted successfully.");
      await loadAll();
    } catch (err) {
      showNotice(err.message);
    }
  }

  function openAddCourse() {
    setEditingCourse(null);
    setCourseForm(emptyCourse);
    setCourseModal(true);
  }

  function openEditCourse(course) {
    setEditingCourse(course);
    setCourseForm({
      course_code: course.course_code || "",
      course_name: course.course_name || "",
      department: course.department || "",
      duration_years: String(course.duration_years || "4"),
      status: course.status || "Active",
    });
    setCourseModal(true);
  }

  async function saveCourse(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...courseForm,
        duration_years: Number(courseForm.duration_years),
      };

      if (editingCourse) {
        await apiRequest(`/courses/${editingCourse.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showNotice("Course updated successfully.");
      } else {
        await apiRequest("/courses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotice("Course added successfully.");
      }

      setCourseModal(false);
      setEditingCourse(null);
      setCourseForm(emptyCourse);
      await loadAll();
    } catch (err) {
      showNotice(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteCourse(course) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${course.course_name}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/courses/${course.id}`, {
        method: "DELETE",
      });
      showNotice("Course deleted successfully.");
      await loadAll();
    } catch (err) {
      showNotice(err.message);
    }
  }

  function exportStudents() {
    if (filteredStudents.length === 0) {
      showNotice("There are no students to export.");
      return;
    }

    const headers = [
      "Student Code",
      "Full Name",
      "Email",
      "Phone",
      "Course",
      "Year",
      "Status",
      "Enrollment Date",
    ];

    const rows = filteredStudents.map((student) => [
      student.student_code,
      student.full_name || student.name,
      student.email,
      student.phone,
      student.course,
      student.year_level,
      student.status,
      student.enrollment_date,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-report.csv";
    link.click();

    URL.revokeObjectURL(url);
    showNotice("Student report exported.");
  }

  const totalStudents =
    Number(analytics.total_students) || students.length;

  const activeStudents =
    Number(analytics.active_students) ||
    students.filter((student) => student.status === "Active").length;

  const inactiveStudents =
    Number(analytics.inactive_students) ||
    students.filter((student) => student.status === "Inactive").length;

  const graduatedStudents =
    Number(analytics.graduated_students) ||
    students.filter((student) => student.status === "Graduated").length;

  const totalCourses =
    Number(analytics.total_courses) || courses.length;

  const courseStats = Array.isArray(analytics.courses)
    ? analytics.courses
    : [];

  const maxCourseCount = Math.max(
    1,
    ...courseStats.map((item) => Number(item.count) || 0)
  );

  function changePage(nextPage) {
    setPage(nextPage);
    setError("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>StudentHub</h2>
            <p>Management System</p>
          </div>
        </div>

        <div className="nav-label">MENU</div>

        <nav className="navigation">
          {[
            ["Dashboard", "▦"],
            ["Students", "♙"],
            ["Courses", "▤"],
            ["Reports", "▥"],
          ].map(([name, icon]) => (
            <button
              key={name}
              className={`nav-link ${page === name ? "active" : ""}`}
              onClick={() => changePage(name)}
            >
              <span className="nav-icon">{icon}</span>
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">?</div>
            <div>
              <strong>Need help?</strong>
              <p>Manage your institution easily.</p>
            </div>
          </div>
          <p className="sidebar-version">StudentHub · Version 1.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / {page}</p>
            <h1>{page}</h1>
          </div>

          <div className="topbar-right">
            <span
              className={`connection-status ${
                health === "connected" ? "online" : "offline"
              }`}
            >
              <span className="status-dot"></span>
              {health === "connected"
                ? "API Connected"
                : health === "checking"
                ? "Checking API"
                : "API Disconnected"}
            </span>

            <button className="icon-button" onClick={loadAll} title="Refresh">
              ↻
            </button>

            <div className="profile-avatar">A</div>
          </div>
        </header>

        {notice && <div className="toast-message">{notice}</div>}

        {error && (
          <div className="error-banner">
            <strong>Unable to load data:</strong> {error}
            <button onClick={loadAll}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="loading-panel">Loading your data...</div>
        ) : (
          <>
            {page === "Dashboard" && (
              <section className="page-section">
                <div className="welcome-row">
                  <div>
                    <h2>Welcome back!</h2>
                    <p>Here's what's happening with your institution today.</p>
                  </div>
                  <button className="primary-button" onClick={openAddStudent}>
                    + Add Student
                  </button>
                </div>

                <div className="stats-grid">
                  <StatCard
                    icon="♙"
                    label="Total Students"
                    value={totalStudents}
                    color="blue"
                  />
                  <StatCard
                    icon="✓"
                    label="Active Students"
                    value={activeStudents}
                    color="green"
                  />
                  <StatCard
                    icon="◷"
                    label="Inactive Students"
                    value={inactiveStudents}
                    color="orange"
                  />
                  <StatCard
                    icon="🎓"
                    label="Graduated Students"
                    value={graduatedStudents}
                    color="purple"
                  />
                </div>

                <div className="dashboard-grid">
                  <div className="panel course-chart-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Students by Course</h3>
                        <p>Student distribution across courses</p>
                      </div>
                      <button
                        className="text-button"
                        onClick={() => changePage("Reports")}
                      >
                        View reports →
                      </button>
                    </div>

                    {courseStats.length === 0 ? (
                      <div className="empty-state">
                        No course analytics available yet.
                      </div>
                    ) : (
                      <div className="bar-chart">
                        {courseStats.map((item) => (
                          <div className="bar-row" key={item.course}>
                            <span className="bar-label">{item.course}</span>
                            <div className="bar-track">
                              <div
                                className="bar-fill"
                                style={{
                                  width: `${
                                    (Number(item.count) / maxCourseCount) * 100
                                  }%`,
                                }}
                              ></div>
                            </div>
                            <strong>{item.count}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="panel overview-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Quick Overview</h3>
                        <p>Current system summary</p>
                      </div>
                    </div>

                    <div className="overview-item">
                      <span>Total Courses</span>
                      <strong>{totalCourses}</strong>
                    </div>
                    <div className="overview-item">
                      <span>Active Courses</span>
                      <strong>{activeCourses.length}</strong>
                    </div>
                    <div className="overview-item">
                      <span>Total Students</span>
                      <strong>{totalStudents}</strong>
                    </div>

                    <button
                      className="secondary-button full-button"
                      onClick={() => changePage("Courses")}
                    >
                      Manage Courses
                    </button>
                  </div>
                </div>

                <div className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent Students</h3>
                      <p>Latest student records</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => changePage("Students")}
                    >
                      View all →
                    </button>
                  </div>

                  <StudentTable
                    students={students.slice(0, 5)}
                    onEdit={openEditStudent}
                    onDelete={deleteStudent}
                  />
                </div>
              </section>
            )}

            {page === "Students" && (
              <section className="page-section">
                <div className="section-intro">
                  <div>
                    <h2>Student Directory</h2>
                    <p>View and manage all student records.</p>
                  </div>
                  <div className="action-row">
                    <button className="secondary-button" onClick={exportStudents}>
                      ↓ Export CSV
                    </button>
                    <button className="primary-button" onClick={openAddStudent}>
                      + Add Student
                    </button>
                  </div>
                </div>

                <div className="panel">
                  <div className="filter-row">
                    <input
                      className="search-input"
                      placeholder="Search by name, ID, email or phone..."
                      value={studentSearch}
                      onChange={(event) =>
                        setStudentSearch(event.target.value)
                      }
                    />

                    <select
                      value={studentStatus}
                      onChange={(event) =>
                        setStudentStatus(event.target.value)
                      }
                    >
                      <option value="All">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Graduated">Graduated</option>
                    </select>

                    <select
                      value={studentCourse}
                      onChange={(event) =>
                        setStudentCourse(event.target.value)
                      }
                    >
                      <option value="All">All Courses</option>
                      {courses.map((course) => (
                        <option
                          key={course.id}
                          value={course.course_name}
                        >
                          {course.course_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <StudentTable
                    students={filteredStudents}
                    onEdit={openEditStudent}
                    onDelete={deleteStudent}
                  />

                  <div className="table-footer">
                    Showing {filteredStudents.length} of {students.length} students
                  </div>
                </div>
              </section>
            )}

            {page === "Courses" && (
              <section className="page-section">
                <div className="section-intro">
                  <div>
                    <h2>Course Directory</h2>
                    <p>Create, update and manage institution courses.</p>
                  </div>
                  <button className="primary-button" onClick={openAddCourse}>
                    + Add Course
                  </button>
                </div>

                <div className="stats-grid course-stats">
                  <StatCard
                    icon="▤"
                    label="Total Courses"
                    value={courses.length}
                    color="blue"
                  />
                  <StatCard
                    icon="✓"
                    label="Active Courses"
                    value={activeCourses.length}
                    color="green"
                  />
                  <StatCard
                    icon="♙"
                    label="Enrolled Students"
                    value={totalStudents}
                    color="purple"
                  />
                </div>

                <div className="panel">
                  <div className="filter-row">
                    <input
                      className="search-input"
                      placeholder="Search course name, code or department..."
                      value={courseSearch}
                      onChange={(event) =>
                        setCourseSearch(event.target.value)
                      }
                    />

                    <select
                      value={courseStatus}
                      onChange={(event) => setCourseStatus(event.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="table-wrapper">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Course Code</th>
                          <th>Course Name</th>
                          <th>Department</th>
                          <th>Duration</th>
                          <th>Students</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCourses.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="empty-cell">
                              No courses found.
                            </td>
                          </tr>
                        ) : (
                          filteredCourses.map((course) => (
                            <tr key={course.id}>
                              <td>
                                <strong>{course.course_code}</strong>
                              </td>
                              <td>{course.course_name}</td>
                              <td>{course.department}</td>
                              <td>{course.duration_years} years</td>
                              <td>{course.enrolled_count ?? 0}</td>
                              <td>
                                <StatusBadge status={course.status} />
                              </td>
                              <td>
                                <div className="table-actions">
                                  <button
                                    className="edit-action"
                                    onClick={() => openEditCourse(course)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="delete-action"
                                    onClick={() => deleteCourse(course)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="table-footer">
                    Showing {filteredCourses.length} of {courses.length} courses
                  </div>
                </div>
              </section>
            )}

            {page === "Reports" && (
              <section className="page-section">
                <div className="section-intro">
                  <div>
                    <h2>Reports & Analytics</h2>
                    <p>Overview of student enrollment and course distribution.</p>
                  </div>
                  <button className="primary-button" onClick={exportStudents}>
                    ↓ Export Student CSV
                  </button>
                </div>

                <div className="stats-grid">
                  <StatCard
                    icon="♙"
                    label="Total Students"
                    value={totalStudents}
                    color="blue"
                  />
                  <StatCard
                    icon="✓"
                    label="Active Students"
                    value={activeStudents}
                    color="green"
                  />
                  <StatCard
                    icon="◷"
                    label="Inactive Students"
                    value={inactiveStudents}
                    color="orange"
                  />
                  <StatCard
                    icon="🎓"
                    label="Graduated Students"
                    value={graduatedStudents}
                    color="purple"
                  />
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Course Enrollment Report</h3>
                      <p>Number of students enrolled in each course.</p>
                    </div>
                  </div>

                  {courseStats.length === 0 ? (
                    <div className="empty-state">
                      No enrollment data available.
                    </div>
                  ) : (
                    <div className="bar-chart report-chart">
                      {courseStats.map((item) => (
                        <div className="bar-row" key={item.course}>
                          <span className="bar-label">{item.course}</span>
                          <div className="bar-track">
                            <div
                              className="bar-fill"
                              style={{
                                width: `${
                                  (Number(item.count) / maxCourseCount) * 100
                                }%`,
                              }}
                            ></div>
                          </div>
                          <strong>{item.count}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {studentModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setStudentModal(false);
            }
          }}
        >
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>
                <p>Enter the student details below.</p>
              </div>
              <button
                className="close-button"
                onClick={() => setStudentModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveStudent}>
              <div className="form-grid">
                <FormField label="Student ID" required>
                  <input
                    required
                    value={studentForm.student_code}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        student_code: event.target.value,
                      })
                    }
                    placeholder="e.g. STU001"
                  />
                </FormField>

                <FormField label="Full Name" required>
                  <input
                    required
                    value={studentForm.full_name}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        full_name: event.target.value,
                      })
                    }
                    placeholder="Enter full name"
                  />
                </FormField>

                <FormField label="Email Address" required>
                  <input
                    required
                    type="email"
                    value={studentForm.email}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        email: event.target.value,
                      })
                    }
                    placeholder="student@example.com"
                  />
                </FormField>

                <FormField label="Phone Number" required>
                  <input
                    required
                    value={studentForm.phone}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        phone: event.target.value,
                      })
                    }
                    placeholder="Enter phone number"
                  />
                </FormField>

                <FormField label="Course" required>
                  <select
                    required
                    value={studentForm.course}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        course: event.target.value,
                      })
                    }
                  >
                    <option value="">Select course</option>
                    {activeCourses.map((course) => (
                      <option key={course.id} value={course.course_name}>
                        {course.course_name}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Year Level" required>
                  <select
                    required
                    value={studentForm.year_level}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        year_level: event.target.value,
                      })
                    }
                  >
                    {[1, 2, 3, 4, 5, 6].map((year) => (
                      <option key={year} value={year}>
                        Year {year}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Status" required>
                  <select
                    value={studentForm.status}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        status: event.target.value,
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </FormField>

                <FormField label="Enrollment Date" required>
                  <input
                    required
                    type="date"
                    value={studentForm.enrollment_date}
                    onChange={(event) =>
                      setStudentForm({
                        ...studentForm,
                        enrollment_date: event.target.value,
                      })
                    }
                  />
                </FormField>
              </div>

              {activeCourses.length === 0 && (
                <p className="form-warning">
                  No active courses found. Add or activate a course first.
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setStudentModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || activeCourses.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingStudent
                    ? "Save Changes"
                    : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {courseModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setCourseModal(false);
            }
          }}
        >
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>{editingCourse ? "Edit Course" : "Add New Course"}</h2>
                <p>Enter the course details below.</p>
              </div>
              <button
                className="close-button"
                onClick={() => setCourseModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveCourse}>
              <div className="form-grid">
                <FormField label="Course Code" required>
                  <input
                    required
                    value={courseForm.course_code}
                    onChange={(event) =>
                      setCourseForm({
                        ...courseForm,
                        course_code: event.target.value,
                      })
                    }
                    placeholder="e.g. CRS013"
                  />
                </FormField>

                <FormField label="Course Name" required>
                  <input
                    required
                    value={courseForm.course_name}
                    onChange={(event) =>
                      setCourseForm({
                        ...courseForm,
                        course_name: event.target.value,
                      })
                    }
                    placeholder="Enter course name"
                  />
                </FormField>

                <FormField label="Department" required>
                  <input
                    required
                    value={courseForm.department}
                    onChange={(event) =>
                      setCourseForm({
                        ...courseForm,
                        department: event.target.value,
                      })
                    }
                    placeholder="Enter department"
                  />
                </FormField>

                <FormField label="Duration (Years)" required>
                  <input
                    required
                    type="number"
                    min="1"
                    max="10"
                    value={courseForm.duration_years}
                    onChange={(event) =>
                      setCourseForm({
                        ...courseForm,
                        duration_years: event.target.value,
                      })
                    }
                  />
                </FormField>

                <FormField label="Status" required>
                  <select
                    value={courseForm.status}
                    onChange={(event) =>
                      setCourseForm({
                        ...courseForm,
                        status: event.target.value,
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </FormField>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setCourseModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCourse
                    ? "Save Changes"
                    : "Add Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <p>{label}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${String(status).toLowerCase()}`}>
      {status}
    </span>
  );
}

function StudentTable({ students, onEdit, onDelete }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Student ID</th>
            <th>Course</th>
            <th>Year</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="6" className="empty-cell">
                No student records found.
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student.id}>
                <td>
                  <div className="student-cell">
                    <div className="student-avatar">
                      {(student.full_name || student.name || "S")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div>
                      <strong>{student.full_name || student.name}</strong>
                      <small>{student.email}</small>
                    </div>
                  </div>
                </td>
                <td>{student.student_code}</td>
                <td>{student.course}</td>
                <td>Year {student.year_level}</td>
                <td>
                  <StatusBadge status={student.status} />
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      className="edit-action"
                      onClick={() => onEdit(student)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-action"
                      onClick={() => onDelete(student)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <label className="form-field">
      <span>
        {label} {required && <b>*</b>}
      </span>
      {children}
    </label>
  );
}

export default App;