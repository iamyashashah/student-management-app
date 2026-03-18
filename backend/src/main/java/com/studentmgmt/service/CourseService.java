package com.studentmgmt.service;

import com.studentmgmt.dto.CourseDTO;
import com.studentmgmt.dto.EnrollmentDTO;
import com.studentmgmt.exception.DuplicateResourceException;
import com.studentmgmt.exception.ResourceNotFoundException;
import com.studentmgmt.model.Course;
import com.studentmgmt.model.Enrollment;
import com.studentmgmt.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;

    @Transactional(readOnly = true)
    public List<CourseDTO> getAllCourses() {
        log.debug("Fetching all courses");
        return courseRepository.findAllWithEnrollments().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CourseDTO getCourseById(Long id) {
        log.debug("Fetching course with id: {}", id);
        Course course = courseRepository.findByIdWithEnrollments(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", id));
        return mapToDTO(course);
    }

    public CourseDTO createCourse(CourseDTO dto) {
        log.debug("Creating course: {}", dto.getName());
        if (courseRepository.existsByNameIgnoreCase(dto.getName())) {
            throw new DuplicateResourceException("Course with name '" + dto.getName() + "' already exists");
        }
        Course course = mapToEntity(dto);
        Course saved = courseRepository.save(course);
        return mapToDTO(saved);
    }

    public CourseDTO updateCourse(Long id, CourseDTO dto) {
        log.debug("Updating course with id: {}", id);
        Course existing = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", id));

        if (courseRepository.existsByNameIgnoreCaseAndIdNot(dto.getName(), id)) {
            throw new DuplicateResourceException("Course with name '" + dto.getName() + "' already exists");
        }

        existing.setName(dto.getName());
        existing.setDescription(dto.getDescription());
        existing.setCredits(dto.getCredits());
        existing.setInstructor(dto.getInstructor());

        Course saved = courseRepository.save(existing);
        return getCourseById(saved.getId());
    }

    public void deleteCourse(Long id) {
        log.debug("Deleting course with id: {}", id);
        if (!courseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Course", id);
        }
        courseRepository.deleteById(id);
    }

    private CourseDTO mapToDTO(Course course) {
        CourseDTO dto = new CourseDTO();
        dto.setId(course.getId());
        dto.setName(course.getName());
        dto.setDescription(course.getDescription());
        dto.setCredits(course.getCredits());
        dto.setInstructor(course.getInstructor());

        List<EnrollmentDTO> enrollments = course.getEnrollments().stream()
                .map(this::mapEnrollmentToDTO)
                .collect(Collectors.toList());
        dto.setEnrollments(enrollments);
        dto.setEnrollmentCount(enrollments.size());
        return dto;
    }

    private Course mapToEntity(CourseDTO dto) {
        Course course = new Course();
        course.setName(dto.getName());
        course.setDescription(dto.getDescription());
        course.setCredits(dto.getCredits());
        course.setInstructor(dto.getInstructor());
        return course;
    }

    private EnrollmentDTO mapEnrollmentToDTO(Enrollment enrollment) {
        EnrollmentDTO dto = new EnrollmentDTO();
        dto.setId(enrollment.getId());
        dto.setStudentId(enrollment.getStudent().getId());
        dto.setStudentName(enrollment.getStudent().getFirstName() + " " + enrollment.getStudent().getLastName());
        dto.setCourseId(enrollment.getCourse().getId());
        dto.setCourseName(enrollment.getCourse().getName());
        dto.setGrade(enrollment.getGrade());
        dto.setEnrolledDate(enrollment.getEnrolledDate());
        return dto;
    }
}
