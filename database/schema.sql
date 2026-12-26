CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_code VARCHAR(24) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(24) DEFAULT '',
  course VARCHAR(100) NOT NULL,
  year_level TINYINT UNSIGNED NOT NULL DEFAULT 1,
  status ENUM('Active','Inactive','Graduated') NOT NULL DEFAULT 'Active',
  enrollment_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO students
(student_code, full_name, email, phone, course, year_level, status, enrollment_date)
VALUES
('STU-2026-001','Aarav Sharma','aarav.sharma@example.com','9876543210','Computer Science',3,'Active','2024-06-10'),
('STU-2026-002','Diya Nair','diya.nair@example.com','9876543211','Information Technology',2,'Active','2025-06-12'),
('STU-2026-003','Ishaan Patel','ishaan.patel@example.com','9876543212','Artificial Intelligence',4,'Graduated','2022-08-01'),
('STU-2026-004','Meera Krishnan','meera.krishnan@example.com','9876543213','Computer Science',1,'Inactive','2026-06-15'),
('STU-2026-005','Kabir Reddy','kabir.reddy@example.com','9876543214','Data Science',3,'Active','2024-06-10'),
('STU-2026-006','Ananya Das','ananya.das@example.com','9876543215','Electronics',2,'Active','2025-06-12');