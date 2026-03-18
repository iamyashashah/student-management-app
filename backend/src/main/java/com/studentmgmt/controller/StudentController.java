package com.studentmgmt.controller;

import com.studentmgmt.dto.EnrollmentDTO;
import com.studentmgmt.dto.StudentDTO;
import com.studentmgmt.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "http://localhost:4200")
public class StudentController {

    private final StudentService studentService;

    @GetMapping
    public ResponseEntity<List<StudentDTO>> getAllStudents() {
        log.info("GET /api/students");
        return ResponseEntity.ok(studentService.getAllStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentDTO> getStudentById(@PathVariable Long id) {
        log.info("GET /api/students/{}", id);
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @PostMapping
    public ResponseEntity<StudentDTO> createStudent(@Valid @RequestBody StudentDTO dto) {
        log.info("POST /api/students");
        StudentDTO created = studentService.createStudent(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentDTO> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentDTO dto) {
        log.info("PUT /api/students/{}", id);
        return ResponseEntity.ok(studentService.updateStudent(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteStudent(@PathVariable Long id) {
        log.info("DELETE /api/students/{}", id);
        studentService.deleteStudent(id);
        return ResponseEntity.ok(Map.of("message", "Student deleted successfully"));
    }

    @PostMapping("/{studentId}/enroll/{courseId}")
    public ResponseEntity<EnrollmentDTO> enrollInCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        log.info("POST /api/students/{}/enroll/{}", studentId, courseId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentService.enrollStudentInCourse(studentId, courseId));
    }

    @DeleteMapping("/{studentId}/unenroll/{courseId}")
    public ResponseEntity<Map<String, String>> unenrollFromCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        log.info("DELETE /api/students/{}/unenroll/{}", studentId, courseId);
        studentService.unenrollStudentFromCourse(studentId, courseId);
        return ResponseEntity.ok(Map.of("message", "Student unenrolled successfully"));
    }

    @PatchMapping("/{studentId}/grade/{courseId}")
    public ResponseEntity<EnrollmentDTO> updateGrade(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            @RequestBody Map<String, String> body) {
        String grade = body.get("grade");
        if (grade == null || grade.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(studentService.updateGrade(studentId, courseId, grade));
    }
}
