import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StudentService } from '../../services/student.service';
import { CourseService } from '../../services/course.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../../shared/confirm-modal/confirm-modal.component';
import { Student, Course, Enrollment } from '../../models/models';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmModalComponent],
  template: `
    <div class="page animate-in">
      <!-- Page Header -->
      <div class="page-header">
        <div class="page-title-group">
          <h1>Students</h1>
          <p class="page-subtitle">Manage enrolled students and their courses</p>
        </div>
        <button class="btn btn-primary" (click)="openCreateModal()">
          <span>＋</span> Add Student
        </button>
      </div>

      <!-- Stats Bar -->
      <div class="stats-bar">
        <div class="stat-item">
          <span class="stat-value">{{ students().length }}</span>
          <span class="stat-label">Total Students</span>
        </div>
        <div class="stat-item">
          <span class="stat-value text-amber">{{ totalEnrollments() }}</span>
          <span class="stat-label">Enrollments</span>
        </div>
        <div class="stat-item">
          <span class="stat-value text-teal">{{ uniqueMajors() }}</span>
          <span class="stat-label">Majors</span>
        </div>
      </div>

      <!-- Search -->
      <div class="search-bar">
        <span class="search-icon">⌕</span>
        <input
          class="search-input"
          type="text"
          placeholder="Search by name, email, or major…"
          [(ngModel)]="searchTerm"
        />
        @if (searchTerm) {
          <button class="search-clear" (click)="searchTerm = ''">✕</button>
        }
      </div>

      <!-- Table -->
      @if (studentService.loading$ | async) {
        <div class="loading-state">
          <div class="loading-spinner"></div>
          <span>Loading students…</span>
        </div>
      } @else if (filteredStudents().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">◎</div>
          <h3>No students found</h3>
          <p>{{ searchTerm ? 'Try a different search term' : 'Add your first student to get started' }}</p>
        </div>
      } @else {
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Contact</th>
                <th>Major</th>
                <th>Enrolled Since</th>
                <th>Courses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (student of filteredStudents(); track student.id) {
                <tr>
                  <td>
                    <div class="student-cell">
                      <div class="avatar">{{ getInitials(student) }}</div>
                      <div>
                        <div class="student-name">{{ student.firstName }} {{ student.lastName }}</div>
                        <div class="student-id">ID #{{ student.id }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="contact-cell">
                      <span class="contact-email">{{ student.email }}</span>
                      @if (student.phone) {
                        <span class="contact-phone">{{ student.phone }}</span>
                      }
                    </div>
                  </td>
                  <td>
                    @if (student.major) {
                      <span class="badge badge-violet">{{ student.major }}</span>
                    } @else {
                      <span class="text-muted">—</span>
                    }
                  </td>
                  <td class="text-secondary">{{ formatDate(student.enrollmentDate) }}</td>
                  <td>
                    <button class="courses-badge" (click)="openEnrollments(student)">
                      {{ student.enrollmentCount || 0 }} courses
                    </button>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-secondary btn-sm" (click)="openEditModal(student)" title="Edit">✎</button>
                      <button class="btn btn-danger btn-sm" (click)="openDeleteConfirm(student)" title="Delete">✕</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Create/Edit Modal -->
    @if (showFormModal()) {
      <div class="modal-backdrop" (click)="closeFormModal()">
        <div class="modal-panel" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ isEditing() ? 'Edit Student' : 'New Student' }}</h2>
            <button class="btn btn-ghost" (click)="closeFormModal()">✕</button>
          </div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert alert-error mb-16">⚠ {{ formError() }}</div>
            }
            <form [formGroup]="studentForm" (ngSubmit)="submitForm()">
              <div class="grid-2">
                <div class="form-group">
                  <label>First Name *</label>
                  <input class="form-control" [class.is-invalid]="isInvalid('firstName')" formControlName="firstName" placeholder="Alice" />
                  @if (isInvalid('firstName')) {
                    <div class="invalid-feedback">{{ getError('firstName') }}</div>
                  }
                </div>
                <div class="form-group">
                  <label>Last Name *</label>
                  <input class="form-control" [class.is-invalid]="isInvalid('lastName')" formControlName="lastName" placeholder="Johnson" />
                  @if (isInvalid('lastName')) {
                    <div class="invalid-feedback">{{ getError('lastName') }}</div>
                  }
                </div>
              </div>
              <div class="form-group mt-16">
                <label>Email *</label>
                <input class="form-control" [class.is-invalid]="isInvalid('email')" formControlName="email" type="email" placeholder="alice@university.edu" />
                @if (isInvalid('email')) {
                  <div class="invalid-feedback">{{ getError('email') }}</div>
                }
              </div>
              <div class="grid-2 mt-16">
                <div class="form-group">
                  <label>Phone</label>
                  <input class="form-control" formControlName="phone" placeholder="555-0101" />
                </div>
                <div class="form-group">
                  <label>Major</label>
                  <input class="form-control" formControlName="major" placeholder="Computer Science" />
                </div>
              </div>
              <div class="grid-2 mt-16">
                <div class="form-group">
                  <label>Date of Birth</label>
                  <input class="form-control" formControlName="dateOfBirth" type="date" />
                </div>
                <div class="form-group">
                  <label>Enrollment Date</label>
                  <input class="form-control" formControlName="enrollmentDate" type="date" />
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeFormModal()">Cancel</button>
            <button class="btn btn-primary" [disabled]="saving()" (click)="submitForm()">
              @if (saving()) { <span class="loading-spinner" style="width:14px;height:14px"></span> }
              {{ isEditing() ? 'Save Changes' : 'Create Student' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Enrollment Modal -->
    @if (showEnrollmentModal()) {
      <div class="modal-backdrop" (click)="closeEnrollmentModal()">
        <div class="modal-panel" style="max-width:640px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <h2>{{ selectedStudent()?.firstName }}'s Courses</h2>
              <p style="color:var(--text-muted);font-size:0.85rem;margin-top:4px">
                {{ selectedStudent()?.enrollmentCount || 0 }} enrolled
              </p>
            </div>
            <button class="btn btn-ghost" (click)="closeEnrollmentModal()">✕</button>
          </div>
          <div class="modal-body">
            <!-- Enroll in Course -->
            <div class="enroll-form">
              <h4>Enroll in New Course</h4>
              <div class="enroll-row">
                <select class="form-control" [(ngModel)]="selectedCourseId">
                  <option value="">Select a course…</option>
                  @for (course of availableCourses(); track course.id) {
                    <option [value]="course.id">{{ course.name }} ({{ course.credits }} cr.)</option>
                  }
                </select>
                <button class="btn btn-primary" [disabled]="!selectedCourseId || enrolling()" (click)="enrollStudent()">
                  @if (enrolling()) { <span class="loading-spinner" style="width:14px;height:14px"></span> }
                  Enroll
                </button>
              </div>
            </div>

            <!-- Current Enrollments -->
            <div class="enrollments-list">
              <h4>Current Enrollments</h4>
              @if (!selectedStudent()?.enrollments?.length) {
                <div class="empty-enrollments">No courses enrolled yet</div>
              } @else {
                @for (enrollment of selectedStudent()?.enrollments; track enrollment.id) {
                  <div class="enrollment-item">
                    <div class="enrollment-info">
                      <div class="enrollment-name">{{ enrollment.courseName }}</div>
                      <div class="enrollment-meta">
                        {{ enrollment.courseInstructor }} · {{ enrollment.courseCredits }} credits ·
                        Enrolled {{ formatDate(enrollment.enrolledDate) }}
                      </div>
                    </div>
                    <div class="enrollment-right">
                      @if (enrollment.grade) {
                        <span class="grade-badge">{{ enrollment.grade }}</span>
                      } @else {
                        <span class="text-muted" style="font-size:0.8rem">No grade</span>
                      }
                      <button class="btn btn-danger btn-sm" (click)="unenrollStudent(enrollment)" title="Unenroll">✕</button>
                    </div>
                  </div>
                }
              }
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Delete Confirm -->
    @if (showDeleteConfirm()) {
      <app-confirm-modal
        title="Delete Student"
        [message]="'Remove ' + (deleteTarget()?.firstName || '') + ' ' + (deleteTarget()?.lastName || '') + ' and all their enrollments?'"
        confirmLabel="Delete Student"
        (confirmed)="confirmDelete()"
        (cancelled)="showDeleteConfirm.set(false)"
      />
    }
  `,
  styles: [`
    .page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 24px;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 28px;
      h1 {
        font-family: var(--font-display);
        font-size: 2rem;
        font-weight: 500;
        color: var(--text-primary);
      }
    }

    .page-subtitle {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-top: 4px;
    }

    .stats-bar {
      display: flex;
      gap: 1px;
      background: var(--border-subtle);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
      margin-bottom: 20px;
    }

    .stat-item {
      flex: 1;
      background: var(--bg-card);
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .stat-value {
      font-family: var(--font-display);
      font-size: 1.625rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .stat-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      font-weight: 500;
    }

    .search-bar {
      position: relative;
      margin-bottom: 20px;
    }

    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: 1.1rem;
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-family: var(--font-body);
      font-size: 0.9375rem;
      padding: 11px 40px;
      outline: none;
      transition: border-color var(--transition-fast);
      &::placeholder { color: var(--text-muted); }
      &:focus { border-color: var(--border-accent); }
    }

    .search-clear {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.75rem;
      padding: 4px;
      &:hover { color: var(--text-primary); }
    }

    .loading-state {
      display: flex;
      align-items: center;
      gap: 12px;
      justify-content: center;
      padding: 60px;
      color: var(--text-secondary);
    }

    .student-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: var(--accent-amber-glow);
      border: 1px solid var(--border-accent);
      color: var(--accent-amber);
      font-size: 0.8rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .student-name { font-weight: 500; font-size: 0.9375rem; }
    .student-id { color: var(--text-muted); font-size: 0.775rem; margin-top: 1px; }

    .contact-cell {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .contact-email { font-size: 0.875rem; }
    .contact-phone { color: var(--text-muted); font-size: 0.8rem; }

    .courses-badge {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 100px;
      color: var(--text-secondary);
      font-size: 0.8125rem;
      font-weight: 500;
      padding: 3px 12px;
      cursor: pointer;
      transition: all var(--transition-fast);
      font-family: var(--font-body);
      &:hover {
        border-color: var(--accent-amber);
        color: var(--accent-amber);
        background: var(--accent-amber-glow);
      }
    }

    .action-buttons {
      display: flex;
      gap: 6px;
    }

    .mt-16 { margin-top: 16px; }
    .mb-16 { margin-bottom: 16px; }

    /* Enrollment Modal */
    .enroll-form {
      background: var(--bg-secondary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 16px;
      margin-bottom: 20px;

      h4 {
        font-size: 0.8125rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--text-muted);
        margin-bottom: 12px;
      }
    }

    .enroll-row {
      display: flex;
      gap: 10px;
      align-items: center;

      select { flex: 1; }
    }

    .enrollments-list {
      h4 {
        font-size: 0.8125rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--text-muted);
        margin-bottom: 12px;
      }
    }

    .enrollment-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      background: var(--bg-secondary);
      margin-bottom: 8px;
      transition: border-color var(--transition-fast);
      &:hover { border-color: var(--border-medium); }
    }

    .enrollment-name {
      font-weight: 500;
      font-size: 0.9375rem;
      margin-bottom: 3px;
    }

    .enrollment-meta {
      color: var(--text-muted);
      font-size: 0.8rem;
    }

    .enrollment-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .grade-badge {
      background: var(--accent-amber-glow);
      border: 1px solid var(--border-accent);
      color: var(--accent-amber);
      font-size: 0.8125rem;
      font-weight: 700;
      padding: 2px 10px;
      border-radius: 4px;
    }

    .empty-enrollments {
      text-align: center;
      padding: 24px;
      color: var(--text-muted);
      font-size: 0.9rem;
      border: 1px dashed var(--border-subtle);
      border-radius: var(--radius-md);
    }

    @media (max-width: 768px) {
      .page-header { flex-direction: column; gap: 16px; }
      .stats-bar { flex-direction: column; }
    }
  `]
})
export class StudentsComponent implements OnInit {
  studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  students = signal<Student[]>([]);
  searchTerm = '';
  showFormModal = signal(false);
  showEnrollmentModal = signal(false);
  showDeleteConfirm = signal(false);
  isEditing = signal(false);
  saving = signal(false);
  enrolling = signal(false);
  formError = signal('');
  selectedStudent = signal<Student | null>(null);
  deleteTarget = signal<Student | null>(null);
  selectedCourseId = '';

  courses = signal<Course[]>([]);

  availableCourses = computed(() => {
    const enrolled = this.selectedStudent()?.enrollments?.map(e => e.courseId) || [];
    return this.courses().filter(c => !enrolled.includes(c.id!));
  });

  filteredStudents = computed(() => {
    const term = this.searchTerm.toLowerCase();
    if (!term) return this.students();
    return this.students().filter(s =>
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(term) ||
      s.email.toLowerCase().includes(term) ||
      (s.major?.toLowerCase().includes(term))
    );
  });

  totalEnrollments = computed(() => this.students().reduce((sum, s) => sum + (s.enrollmentCount || 0), 0));
  uniqueMajors = computed(() => new Set(this.students().filter(s => s.major).map(s => s.major)).size);

  studentForm!: FormGroup;
  editingId = signal<number | null>(null);

  ngOnInit() {
    this.initForm();
    this.studentService.students$.subscribe(s => this.students.set(s));
    this.studentService.loadStudents().subscribe();
    this.courseService.courses$.subscribe(c => this.courses.set(c));
    this.courseService.loadCourses().subscribe();
  }

  initForm(student?: Student) {
    this.studentForm = this.fb.group({
      firstName: [student?.firstName || '', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: [student?.lastName || '', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: [student?.email || '', [Validators.required, Validators.email]],
      phone: [student?.phone || ''],
      major: [student?.major || ''],
      dateOfBirth: [student?.dateOfBirth || ''],
      enrollmentDate: [student?.enrollmentDate || '']
    });
  }

  openCreateModal() {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.formError.set('');
    this.initForm();
    this.showFormModal.set(true);
  }

  openEditModal(student: Student) {
    this.isEditing.set(true);
    this.editingId.set(student.id!);
    this.formError.set('');
    this.initForm(student);
    this.showFormModal.set(true);
  }

  closeFormModal() { this.showFormModal.set(false); }

  submitForm() {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.formError.set('');
    const data = this.studentForm.value;

    const obs = this.isEditing()
      ? this.studentService.updateStudent(this.editingId()!, data)
      : this.studentService.createStudent(data);

    obs.subscribe({
      next: () => {
        this.toast.success(this.isEditing() ? 'Student updated!' : 'Student created!');
        this.closeFormModal();
        this.saving.set(false);
      },
      error: (err: HttpErrorResponse) => {
        if (err.error?.validationErrors) {
          const msgs = Object.values(err.error.validationErrors).join('; ');
          this.formError.set(msgs);
        } else {
          this.formError.set(err.error?.message || 'An error occurred');
        }
        this.saving.set(false);
      }
    });
  }

  openEnrollments(student: Student) {
    this.selectedStudent.set(student);
    this.selectedCourseId = '';
    this.showEnrollmentModal.set(true);
  }

  closeEnrollmentModal() { this.showEnrollmentModal.set(false); }

  enrollStudent() {
    if (!this.selectedCourseId) return;
    this.enrolling.set(true);
    const studentId = this.selectedStudent()!.id!;
    const courseId = Number(this.selectedCourseId);

    this.studentService.enrollInCourse(studentId, courseId).subscribe({
      next: () => {
        this.toast.success('Enrolled successfully!');
        this.selectedCourseId = '';
        this.enrolling.set(false);
        // Refresh selected student
        this.studentService.getStudent(studentId).subscribe(s => this.selectedStudent.set(s));
      },
      error: () => this.enrolling.set(false)
    });
  }

  unenrollStudent(enrollment: Enrollment) {
    const studentId = this.selectedStudent()!.id!;
    this.studentService.unenrollFromCourse(studentId, enrollment.courseId).subscribe({
      next: () => {
        this.toast.success('Unenrolled successfully');
        this.studentService.getStudent(studentId).subscribe(s => this.selectedStudent.set(s));
      }
    });
  }

  openDeleteConfirm(student: Student) {
    this.deleteTarget.set(student);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete() {
    this.studentService.deleteStudent(this.deleteTarget()!.id!).subscribe({
      next: () => {
        this.toast.success('Student deleted');
        this.showDeleteConfirm.set(false);
      }
    });
  }

  isInvalid(field: string) {
    const c = this.studentForm.get(field);
    return c?.invalid && c?.touched;
  }

  getError(field: string): string {
    const c = this.studentForm.get(field);
    if (!c?.errors) return '';
    if (c.errors['required']) return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
    if (c.errors['email']) return 'Must be a valid email';
    if (c.errors['minlength']) return `Minimum ${c.errors['minlength'].requiredLength} characters`;
    return 'Invalid value';
  }

  getInitials(student: Student) {
    return `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
  }

  formatDate(date?: string) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
