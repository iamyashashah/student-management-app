package com.studentmgmt.service;

import com.studentmgmt.dto.StudentDTO;
import com.studentmgmt.exception.DuplicateResourceException;
import com.studentmgmt.exception.ResourceNotFoundException;
import com.studentmgmt.model.Course;
import com.studentmgmt.model.Enrollment;
import com.studentmgmt.model.Student;
import com.studentmgmt.repository.CourseRepository;
import com.studentmgmt.repository.EnrollmentRepository;
import com.studentmgmt.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("StudentService Unit Tests")
class StudentServiceTest {

    @Mock 
    private StudentRepository studentRepository;
    @Mock 
    private CourseRepository courseRepository;
    @Mock 
    private EnrollmentRepository enrollmentRepository;

    @InjectMocks
    private StudentService studentService;

    private Student student;
    private StudentDTO studentDTO;

    @BeforeEach
    void setUp() {
        student = new Student();
        student.setId(1L);
        student.setFirstName("Alice");
        student.setLastName("Johnson");
        student.setEmail("alice@test.com");
        student.setPhone("555-0101");
        student.setMajor("Computer Science");
        student.setEnrollmentDate(LocalDate.now());
        student.setEnrollments(new HashSet<>());

        studentDTO = new StudentDTO();
        studentDTO.setFirstName("Alice");
        studentDTO.setLastName("Johnson");
        studentDTO.setEmail("alice@test.com");
        studentDTO.setPhone("555-0101");
        studentDTO.setMajor("Computer Science");
    }

    @Test
    @DisplayName("Should return all students")
    void getAllStudents_returnsAllStudents() {
        when(studentRepository.findAllWithEnrollments()).thenReturn(List.of(student));
        List<StudentDTO> result = studentService.getAllStudents();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getEmail()).isEqualTo("alice@test.com");
        verify(studentRepository).findAllWithEnrollments();
    }

    @Test
    @DisplayName("Should return student by ID")
    void getStudentById_existingId_returnsStudent() {
        when(studentRepository.findByIdWithEnrollments(1L)).thenReturn(Optional.of(student));
        StudentDTO result = studentService.getStudentById(1L);
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getFirstName()).isEqualTo("Alice");
    }

    @Test
    @DisplayName("Should throw exception when student not found")
    void getStudentById_nonExistingId_throwsException() {
        when(studentRepository.findByIdWithEnrollments(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> studentService.getStudentById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Student not found with id: 99");
    }

    @Test
    @DisplayName("Should create student successfully")
    void createStudent_validData_returnsCreatedStudent() {
        when(studentRepository.existsByEmail("alice@test.com")).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenReturn(student);
        StudentDTO result = studentService.createStudent(studentDTO);
        assertThat(result.getEmail()).isEqualTo("alice@test.com");
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    @DisplayName("Should throw exception when email already exists on create")
    void createStudent_duplicateEmail_throwsException() {
        when(studentRepository.existsByEmail("alice@test.com")).thenReturn(true);
        assertThatThrownBy(() -> studentService.createStudent(studentDTO))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("alice@test.com");
        verify(studentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should update student successfully")
    void updateStudent_validData_returnsUpdatedStudent() {
        studentDTO.setFirstName("Alicia");
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(studentRepository.existsByEmailAndIdNot("alice@test.com", 1L)).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenReturn(student);
        when(studentRepository.findByIdWithEnrollments(1L)).thenReturn(Optional.of(student));

        StudentDTO result = studentService.updateStudent(1L, studentDTO);
        assertThat(result).isNotNull();
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    @DisplayName("Should throw exception when updating non-existing student")
    void updateStudent_nonExistingId_throwsException() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> studentService.updateStudent(99L, studentDTO))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("Should delete student successfully")
    void deleteStudent_existingId_deletesSuccessfully() {
        when(studentRepository.existsById(1L)).thenReturn(true);
        doNothing().when(studentRepository).deleteById(1L);
        studentService.deleteStudent(1L);
        verify(studentRepository).deleteById(1L);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existing student")
    void deleteStudent_nonExistingId_throwsException() {
        when(studentRepository.existsById(99L)).thenReturn(false);
        assertThatThrownBy(() -> studentService.deleteStudent(99L))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(studentRepository, never()).deleteById(any());
    }

    @Test
    @DisplayName("Should enroll student in course successfully")
    void enrollStudentInCourse_validIds_returnsEnrollment() {
        Course course = new Course();
        course.setId(1L);
        course.setName("CS101");
        course.setInstructor("Prof. X");
        course.setCredits(3);
        course.setEnrollments(new HashSet<>());

        Enrollment enrollment = new Enrollment();
        enrollment.setId(1L);
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrolledDate(LocalDate.now());

        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.existsByStudentIdAndCourseId(1L, 1L)).thenReturn(false);
        when(enrollmentRepository.save(any(Enrollment.class))).thenReturn(enrollment);

        var result = studentService.enrollStudentInCourse(1L, 1L);
        assertThat(result).isNotNull();
        assertThat(result.getStudentId()).isEqualTo(1L);
        assertThat(result.getCourseId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("Should throw exception when student already enrolled in course")
    void enrollStudentInCourse_alreadyEnrolled_throwsException() {
        Course course = new Course();
        course.setId(1L);
        course.setName("CS101");
        course.setInstructor("Prof. X");
        course.setCredits(3);
        course.setEnrollments(new HashSet<>());

        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.existsByStudentIdAndCourseId(1L, 1L)).thenReturn(true);

        assertThatThrownBy(() -> studentService.enrollStudentInCourse(1L, 1L))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("already enrolled");
    }
}
