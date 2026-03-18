package com.studentmgmt.repository;

import com.studentmgmt.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    @Query("SELECT DISTINCT c FROM Course c LEFT JOIN FETCH c.enrollments e LEFT JOIN FETCH e.student")
    List<Course> findAllWithEnrollments();

    @Query("SELECT DISTINCT c FROM Course c LEFT JOIN FETCH c.enrollments e LEFT JOIN FETCH e.student WHERE c.id = :id")
    Optional<Course> findByIdWithEnrollments(Long id);
}