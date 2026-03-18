-- Sample Courses
INSERT INTO courses (id, name, description, credits, instructor) VALUES (1,'Introduction to Computer Science', 'Fundamentals of programming and computational thinking', 3, 'Dr. Alan Turing');
INSERT INTO courses (id,name, description, credits, instructor) VALUES (2,'Calculus I', 'Limits, derivatives, and integrals', 4, 'Dr. Isaac Newton');
INSERT INTO courses (id,name, description, credits, instructor) VALUES (3,'English Composition', 'Academic writing and critical thinking', 3, 'Prof. Jane Austen');
INSERT INTO courses (id,name, description, credits, instructor) VALUES (4,'Data Structures & Algorithms', 'Arrays, linked lists, trees, sorting algorithms', 4, 'Dr. Donald Knuth');
INSERT INTO courses (id,name, description, credits, instructor) VALUES (5,'Linear Algebra', 'Vectors, matrices, and transformations', 3, 'Dr. Carl Gauss');

-- Sample Students
INSERT INTO students (id, first_name, last_name, email, phone, date_of_birth, major, enrollment_date) VALUES (1, 'Alice', 'Johnson', 'alice.johnson@university.edu', '555-0101', '2002-03-15', 'Computer Science', '2023-09-01');
INSERT INTO students (id, first_name, last_name, email, phone, date_of_birth, major, enrollment_date) VALUES (2, 'Bob', 'Smith', 'bob.smith@university.edu', '555-0102', '2001-07-22', 'Mathematics', '2022-09-01');
INSERT INTO students (id, first_name, last_name, email, phone, date_of_birth, major, enrollment_date) VALUES (3, 'Carol', 'Williams', 'carol.williams@university.edu', '555-0103', '2003-11-08', 'English Literature', '2024-01-15');
INSERT INTO students (id, first_name, last_name, email, phone, date_of_birth, major, enrollment_date) VALUES (4, 'David', 'Brown', 'david.brown@university.edu', '555-0104', '2002-05-30', 'Computer Science', '2023-09-01');

-- Sample Enrollments
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (1, 1, 'A', '2023-09-05');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (1, 4, 'B+', '2023-09-05');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (1, 2, NULL, '2024-01-15');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (2, 2, 'A-', '2022-09-05');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (2, 5, 'B', '2022-09-05');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (3, 3, 'A+', '2024-01-20');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (4, 1, 'B+', '2023-09-05');
INSERT INTO enrollments (student_id, course_id, grade, enrolled_date) VALUES (4, 4, 'A', '2023-09-05');


ALTER TABLE courses ALTER COLUMN id RESTART WITH 6;
ALTER TABLE students ALTER COLUMN id RESTART WITH 5;