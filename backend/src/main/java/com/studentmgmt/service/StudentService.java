package com.studentmgmt.service;

import com.studentmgmt.dto.EnrollmentDTO;
import com.studentmgmt.dto.StudentDTO;
import com.studentmgmt.exception.DuplicateResourceException;
import com.studentmgmt.exception.ResourceNotFoundException;
import com.studentmgmt.model.Course;
import com.studentmgmt.model.Enrollment;
import com.studentmgmt.model.Student;
import com.studentmgmt.repository.CourseRepository;
import com.studentmgmt.repository.EnrollmentRepository;
import com.studentmgmt.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Transactional(readOnly = true)
    public List<StudentDTO> getAllStudents() {
        log.debug("Fetching all students");
        return studentRepository.findAllWithEnrollments().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentDTO getStudentById(Long id) {
        log.debug("Fetching student with id: {}", id);
        Student student = studentRepository.findByIdWithEnrollments(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));
        return mapToDTO(student);
    }

    public StudentDTO createStudent(StudentDTO dto) {
        log.debug("Creating student: {}", dto.getEmail());
        if (studentRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Student with email '" + dto.getEmail() + "' already exists");
        }
        Student student = mapToEntity(dto);
        if (student.getEnrollmentDate() == null) {
            student.setEnrollmentDate(LocalDate.now());
        }
        Student saved = studentRepository.save(student);
        return mapToDTO(saved);
    }

    public StudentDTO updateStudent(Long id, StudentDTO dto) {
        log.debug("Updating student with id: {}", id);
        Student existing = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));

        if (studentRepository.existsByEmailAndIdNot(dto.getEmail(), id)) {
            throw new DuplicateResourceException("Student with email '" + dto.getEmail() + "' already exists");
        }

        existing.setFirstName(dto.getFirstName());
        existing.setLastName(dto.getLastName());
        existing.setEmail(dto.getEmail());
        existing.setPhone(dto.getPhone());
        existing.setDateOfBirth(dto.getDateOfBirth());
        existing.setMajor(dto.getMajor());
        if (dto.getEnrollmentDate() != null) {
            existing.setEnrollmentDate(dto.getEnrollmentDate());
        }

        Student saved = studentRepository.save(existing);
        return getStudentById(saved.getId());
    }

    public void deleteStudent(Long id) {
        log.debug("Deleting student with id: {}", id);
        if (!studentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Student", id);
        }
        studentRepository.deleteById(id);
    }

    public EnrollmentDTO enrollStudentInCourse(Long studentId, Long courseId) {
        log.debug("Enrolling student {} in course {}", studentId, courseId);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new DuplicateResourceException("Student is already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrolledDate(LocalDate.now());
        Enrollment saved = enrollmentRepository.save(enrollment);
        return mapEnrollmentToDTO(saved);
    }

    public void unenrollStudentFromCourse(Long studentId, Long courseId) {
        log.debug("Unenrolling student {} from course {}", studentId, courseId);
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found for student " + studentId + " and course " + courseId));
        enrollmentRepository.delete(enrollment);
    }

    public EnrollmentDTO updateGrade(Long studentId, Long courseId, String grade) {
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));
        enrollment.setGrade(grade);
        Enrollment saved = enrollmentRepository.save(enrollment);
        return mapEnrollmentToDTO(saved);
    }

    private StudentDTO mapToDTO(Student student) {
        StudentDTO dto = new StudentDTO();
        dto.setId(student.getId());
        dto.setFirstName(student.getFirstName());
        dto.setLastName(student.getLastName());
        dto.setEmail(student.getEmail());
        dto.setPhone(student.getPhone());
        dto.setDateOfBirth(student.getDateOfBirth());
        dto.setMajor(student.getMajor());
        dto.setEnrollmentDate(student.getEnrollmentDate());

        List<EnrollmentDTO> enrollments = student.getEnrollments().stream()
                .map(this::mapEnrollmentToDTO)
                .collect(Collectors.toList());
        dto.setEnrollments(enrollments);
        dto.setEnrollmentCount(enrollments.size());
        return dto;
    }

    private Student mapToEntity(StudentDTO dto) {
        Student student = new Student();
        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setEmail(dto.getEmail());
        student.setPhone(dto.getPhone());
        student.setDateOfBirth(dto.getDateOfBirth());
        student.setMajor(dto.getMajor());
        student.setEnrollmentDate(dto.getEnrollmentDate());
        return student;
    }

    private EnrollmentDTO mapEnrollmentToDTO(Enrollment enrollment) {
        EnrollmentDTO dto = new EnrollmentDTO();
        dto.setId(enrollment.getId());
        dto.setStudentId(enrollment.getStudent().getId());
        dto.setStudentName(enrollment.getStudent().getFirstName() + " " + enrollment.getStudent().getLastName());
        dto.setCourseId(enrollment.getCourse().getId());
        dto.setCourseName(enrollment.getCourse().getName());
        dto.setCourseInstructor(enrollment.getCourse().getInstructor());
        dto.setCourseCredits(enrollment.getCourse().getCredits());
        dto.setGrade(enrollment.getGrade());
        dto.setEnrolledDate(enrollment.getEnrolledDate());
        return dto;
    }
}
