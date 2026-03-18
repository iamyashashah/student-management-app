package com.studentmgmt.service;

import com.studentmgmt.dto.CourseDTO;
import com.studentmgmt.exception.DuplicateResourceException;
import com.studentmgmt.exception.ResourceNotFoundException;
import com.studentmgmt.model.Course;
import com.studentmgmt.repository.CourseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("CourseService Unit Tests")
class CourseServiceTest {

    @Mock private CourseRepository courseRepository;

    @InjectMocks
    private CourseService courseService;

    private Course course;
    private CourseDTO courseDTO;

    @BeforeEach
    void setUp() {
        course = new Course();
        course.setId(1L);
        course.setName("Introduction to CS");
        course.setDescription("Fundamentals of programming");
        course.setCredits(3);
        course.setInstructor("Dr. Smith");
        course.setEnrollments(new HashSet<>());

        courseDTO = new CourseDTO();
        courseDTO.setName("Introduction to CS");
        courseDTO.setDescription("Fundamentals of programming");
        courseDTO.setCredits(3);
        courseDTO.setInstructor("Dr. Smith");
    }

    @Test
    @DisplayName("Should return all courses")
    void getAllCourses_returnsAllCourses() {
        when(courseRepository.findAllWithEnrollments()).thenReturn(List.of(course));
        List<CourseDTO> result = courseService.getAllCourses();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Introduction to CS");
    }

    @Test
    @DisplayName("Should return course by ID")
    void getCourseById_existingId_returnsCourse() {
        when(courseRepository.findByIdWithEnrollments(1L)).thenReturn(Optional.of(course));
        CourseDTO result = courseService.getCourseById(1L);
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getName()).isEqualTo("Introduction to CS");
    }

    @Test
    @DisplayName("Should throw exception when course not found")
    void getCourseById_nonExistingId_throwsException() {
        when(courseRepository.findByIdWithEnrollments(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> courseService.getCourseById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Course not found with id: 99");
    }

    @Test
    @DisplayName("Should create course successfully")
    void createCourse_validData_returnsCourse() {
        when(courseRepository.existsByNameIgnoreCase("Introduction to CS")).thenReturn(false);
        when(courseRepository.save(any(Course.class))).thenReturn(course);
        CourseDTO result = courseService.createCourse(courseDTO);
        assertThat(result.getName()).isEqualTo("Introduction to CS");
        verify(courseRepository).save(any(Course.class));
    }

    @Test
    @DisplayName("Should throw exception for duplicate course name")
    void createCourse_duplicateName_throwsException() {
        when(courseRepository.existsByNameIgnoreCase("Introduction to CS")).thenReturn(true);
        assertThatThrownBy(() -> courseService.createCourse(courseDTO))
                .isInstanceOf(DuplicateResourceException.class);
        verify(courseRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should update course successfully")
    void updateCourse_validData_returnsUpdatedCourse() {
        courseDTO.setInstructor("Dr. Jones");
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByNameIgnoreCaseAndIdNot("Introduction to CS", 1L)).thenReturn(false);
        when(courseRepository.save(any(Course.class))).thenReturn(course);
        when(courseRepository.findByIdWithEnrollments(1L)).thenReturn(Optional.of(course));

        CourseDTO result = courseService.updateCourse(1L, courseDTO);
        assertThat(result).isNotNull();
        verify(courseRepository).save(any(Course.class));
    }

    @Test
    @DisplayName("Should delete course successfully")
    void deleteCourse_existingId_deletesSuccessfully() {
        when(courseRepository.existsById(1L)).thenReturn(true);
        doNothing().when(courseRepository).deleteById(1L);
        courseService.deleteCourse(1L);
        verify(courseRepository).deleteById(1L);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existing course")
    void deleteCourse_nonExistingId_throwsException() {
        when(courseRepository.existsById(99L)).thenReturn(false);
        assertThatThrownBy(() -> courseService.deleteCourse(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
