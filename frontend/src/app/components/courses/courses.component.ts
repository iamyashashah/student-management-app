import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CourseService } from '../../services/course.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../../shared/confirm-modal/confirm-modal.component';
import { Course } from '../../models/models';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmModalComponent],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div>
          <h1>Courses</h1>
          <p class="page-subtitle">Manage academic courses and their offerings</p>
        </div>
        <button class="btn btn-primary" (click)="openCreateModal()">
          <span>＋</span> Add Course
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-bar">
        <div class="stat-item">
          <span class="stat-value">{{ courses().length }}</span>
          <span class="stat-label">Total Courses</span>
        </div>
        <div class="stat-item">
          <span class="stat-value text-amber">{{ totalStudents() }}</span>
          <span class="stat-label">Enrollments</span>
        </div>
        <div class="stat-item">
          <span class="stat-value text-teal">{{ avgCredits() }}</span>
          <span class="stat-label">Avg Credits</span>
        </div>
      </div>

      <!-- Search -->
      <div class="search-bar">
        <span class="search-icon">⌕</span>
        <input class="search-input" type="text" placeholder="Search courses or instructors…" [(ngModel)]="searchTerm" />
        @if (searchTerm) {
          <button class="search-clear" (click)="searchTerm = ''">✕</button>
        }
      </div>

      <!-- Course Grid -->
      @if (courseService.loading$ | async) {
        <div class="loading-state">
          <div class="loading-spinner"></div>
          <span>Loading courses…</span>
        </div>
      } @else if (filteredCourses().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">◎</div>
          <h3>No courses found</h3>
          <p>{{ searchTerm ? 'Try a different search' : 'Create your first course' }}</p>
        </div>
      } @else {
        <div class="courses-grid">
          @for (course of filteredCourses(); track course.id) {
            <div class="course-card card card-hover">
              <div class="course-header">
                <div class="course-credits">
                  <span>{{ course.credits }}</span>
                  <span class="credits-label">cr</span>
                </div>
                <div class="course-actions">
                  <button class="btn btn-ghost btn-sm" (click)="openEditModal(course)">✎</button>
                  <button class="btn btn-danger btn-sm" (click)="openDeleteConfirm(course)">✕</button>
                </div>
              </div>
              <h3 class="course-name">{{ course.name }}</h3>
              <p class="course-description">{{ course.description || 'No description provided.' }}</p>
              <div class="course-footer">
                <span class="instructor-tag">
                  <span class="instructor-icon">◉</span>
                  {{ course.instructor }}
                </span>
                <button class="students-count" (click)="openStudentsList(course)">
                  {{ course.enrollmentCount || 0 }} students
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Create/Edit Modal -->
    @if (showFormModal()) {
      <div class="modal-backdrop" (click)="closeFormModal()">
        <div class="modal-panel" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ isEditing() ? 'Edit Course' : 'New Course' }}</h2>
            <button class="btn btn-ghost" (click)="closeFormModal()">✕</button>
          </div>
          <div class="modal-body">
            @if (formError()) {
              <div class="alert alert-error mb-16">⚠ {{ formError() }}</div>
            }
            <form [formGroup]="courseForm" (ngSubmit)="submitForm()">
              <div class="form-group">
                <label>Course Name *</label>
                <input class="form-control" [class.is-invalid]="isInvalid('name')" formControlName="name" placeholder="Introduction to Computer Science" />
                @if (isInvalid('name')) { <div class="invalid-feedback">{{ getError('name') }}</div> }
              </div>
              <div class="form-group mt-16">
                <label>Description</label>
                <textarea class="form-control" formControlName="description" rows="3" placeholder="Course overview and objectives…"></textarea>
              </div>
              <div class="grid-2 mt-16">
                <div class="form-group">
                  <label>Credits *</label>
                  <input class="form-control" [class.is-invalid]="isInvalid('credits')" formControlName="credits" type="number" min="1" max="6" placeholder="3" />
                  @if (isInvalid('credits')) { <div class="invalid-feedback">{{ getError('credits') }}</div> }
                </div>
                <div class="form-group">
                  <label>Instructor *</label>
                  <input class="form-control" [class.is-invalid]="isInvalid('instructor')" formControlName="instructor" placeholder="Dr. Smith" />
                  @if (isInvalid('instructor')) { <div class="invalid-feedback">{{ getError('instructor') }}</div> }
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeFormModal()">Cancel</button>
            <button class="btn btn-primary" [disabled]="saving()" (click)="submitForm()">
              @if (saving()) { <span class="loading-spinner" style="width:14px;height:14px"></span> }
              {{ isEditing() ? 'Save Changes' : 'Create Course' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Students List Modal -->
    @if (showStudentsModal()) {
      <div class="modal-backdrop" (click)="showStudentsModal.set(false)">
        <div class="modal-panel" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <h2>{{ viewingCourse()?.name }}</h2>
              <p style="color:var(--text-muted);font-size:0.85rem;margin-top:4px">
                {{ viewingCourse()?.enrollmentCount || 0 }} enrolled students
              </p>
            </div>
            <button class="btn btn-ghost" (click)="showStudentsModal.set(false)">✕</button>
          </div>
          <div class="modal-body">
            @if (!viewingCourse()?.enrollments?.length) {
              <div class="empty-enrollments">No students enrolled in this course yet.</div>
            } @else {
              @for (enrollment of viewingCourse()?.enrollments; track enrollment.id) {
                <div class="enrollment-item">
                  <div class="enrollment-info">
                    <div class="enrollment-name">{{ enrollment.studentName }}</div>
                    <div class="enrollment-meta">
                      Enrolled {{ formatDate(enrollment.enrolledDate) }}
                    </div>
                  </div>
                  @if (enrollment.grade) {
                    <span class="grade-badge">{{ enrollment.grade }}</span>
                  } @else {
                    <span class="text-muted" style="font-size:0.8rem">No grade</span>
                  }
                </div>
              }
            }
          </div>
        </div>
      </div>
    }

    <!-- Delete Confirm -->
    @if (showDeleteConfirm()) {
      <app-confirm-modal
        title="Delete Course"
        [message]="'Delete ' + (deleteTarget()?.name || '') + '? All student enrollments in this course will also be removed.'"
        confirmLabel="Delete Course"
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
      h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 500; }
    }

    .page-subtitle { color: var(--text-muted); font-size: 0.9rem; margin-top: 4px; }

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

    .stat-value { font-family: var(--font-display); font-size: 1.625rem; font-weight: 500; }
    .stat-label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 500; }

    .search-bar { position: relative; margin-bottom: 24px; }
    .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 1.1rem; pointer-events: none; }
    .search-input {
      width: 100%; background: var(--bg-card); border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-body);
      font-size: 0.9375rem; padding: 11px 40px; outline: none; transition: border-color var(--transition-fast);
      &::placeholder { color: var(--text-muted); }
      &:focus { border-color: var(--border-accent); }
    }
    .search-clear { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 0.75rem; padding: 4px; &:hover { color: var(--text-primary); } }

    .loading-state { display: flex; align-items: center; gap: 12px; justify-content: center; padding: 60px; color: var(--text-secondary); }

    .courses-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }

    .course-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .course-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .course-credits {
      display: flex;
      align-items: baseline;
      gap: 3px;
      font-family: var(--font-display);
      font-size: 1.75rem;
      font-weight: 500;
      color: var(--accent-amber);
    }

    .credits-label {
      font-size: 0.875rem;
      color: var(--accent-amber-dim);
      font-family: var(--font-body);
      font-weight: 500;
    }

    .course-actions { display: flex; gap: 6px; }

    .course-name {
      font-family: var(--font-display);
      font-size: 1.125rem;
      font-weight: 500;
      line-height: 1.3;
    }

    .course-description {
      color: var(--text-secondary);
      font-size: 0.875rem;
      line-height: 1.5;
      flex: 1;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .course-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 4px;
      padding-top: 14px;
      border-top: 1px solid var(--border-subtle);
    }

    .instructor-tag {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-secondary);
      font-size: 0.8125rem;
    }

    .instructor-icon { color: var(--accent-teal); font-size: 0.65rem; }

    .students-count {
      background: none;
      border: 1px solid var(--border-subtle);
      border-radius: 100px;
      color: var(--text-muted);
      font-size: 0.8rem;
      font-weight: 500;
      padding: 3px 10px;
      cursor: pointer;
      font-family: var(--font-body);
      transition: all var(--transition-fast);
      &:hover { border-color: var(--accent-teal); color: var(--accent-teal); background: rgba(56, 189, 248, 0.08); }
    }

    .mt-16 { margin-top: 16px; }
    .mb-16 { margin-bottom: 16px; }

    .enrollment-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 14px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md);
      background: var(--bg-secondary); margin-bottom: 8px;
    }
    .enrollment-name { font-weight: 500; font-size: 0.9375rem; }
    .enrollment-meta { color: var(--text-muted); font-size: 0.8rem; margin-top: 2px; }
    .grade-badge { background: var(--accent-amber-glow); border: 1px solid var(--border-accent); color: var(--accent-amber); font-size: 0.8125rem; font-weight: 700; padding: 2px 10px; border-radius: 4px; }
    .empty-enrollments { text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.9rem; border: 1px dashed var(--border-subtle); border-radius: var(--radius-md); }

    @media (max-width: 768px) {
      .page-header { flex-direction: column; gap: 16px; }
      .courses-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CoursesComponent implements OnInit {
  courseService = inject(CourseService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  courses = signal<Course[]>([]);
  searchTerm = '';
  showFormModal = signal(false);
  showStudentsModal = signal(false);
  showDeleteConfirm = signal(false);
  isEditing = signal(false);
  saving = signal(false);
  formError = signal('');
  deleteTarget = signal<Course | null>(null);
  viewingCourse = signal<Course | null>(null);
  editingId = signal<number | null>(null);

  filteredCourses = computed(() => {
    const term = this.searchTerm.toLowerCase();
    if (!term) return this.courses();
    return this.courses().filter(c =>
      c.name.toLowerCase().includes(term) ||
      c.instructor.toLowerCase().includes(term) ||
      (c.description?.toLowerCase().includes(term))
    );
  });

  totalStudents = computed(() => this.courses().reduce((s, c) => s + (c.enrollmentCount || 0), 0));
  avgCredits = computed(() => {
    if (!this.courses().length) return '—';
    const avg = this.courses().reduce((s, c) => s + (c.credits || 0), 0) / this.courses().length;
    return avg.toFixed(1);
  });

  courseForm!: FormGroup;

  ngOnInit() {
    this.initForm();
    this.courseService.courses$.subscribe(c => this.courses.set(c));
    this.courseService.loadCourses().subscribe();
  }

  initForm(course?: Course) {
    this.courseForm = this.fb.group({
      name: [course?.name || '', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: [course?.description || ''],
      credits: [course?.credits || 3, [Validators.required, Validators.min(1), Validators.max(6)]],
      instructor: [course?.instructor || '', [Validators.required, Validators.minLength(2)]]
    });
  }

  openCreateModal() {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.formError.set('');
    this.initForm();
    this.showFormModal.set(true);
  }

  openEditModal(course: Course) {
    this.isEditing.set(true);
    this.editingId.set(course.id!);
    this.formError.set('');
    this.initForm(course);
    this.showFormModal.set(true);
  }

  closeFormModal() { this.showFormModal.set(false); }

  submitForm() {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.formError.set('');
    const data = this.courseForm.value;

    const obs = this.isEditing()
      ? this.courseService.updateCourse(this.editingId()!, data)
      : this.courseService.createCourse(data);

    obs.subscribe({
      next: () => {
        this.toast.success(this.isEditing() ? 'Course updated!' : 'Course created!');
        this.closeFormModal();
        this.saving.set(false);
      },
      error: (err: HttpErrorResponse) => {
        if (err.error?.validationErrors) {
          this.formError.set(Object.values(err.error.validationErrors).join('; '));
        } else {
          this.formError.set(err.error?.message || 'An error occurred');
        }
        this.saving.set(false);
      }
    });
  }

  openStudentsList(course: Course) {
    this.viewingCourse.set(course);
    this.showStudentsModal.set(true);
  }

  openDeleteConfirm(course: Course) {
    this.deleteTarget.set(course);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete() {
    this.courseService.deleteCourse(this.deleteTarget()!.id!).subscribe({
      next: () => {
        this.toast.success('Course deleted');
        this.showDeleteConfirm.set(false);
      }
    });
  }

  isInvalid(field: string) {
    const c = this.courseForm.get(field);
    return c?.invalid && c?.touched;
  }

  getError(field: string): string {
    const c = this.courseForm.get(field);
    if (!c?.errors) return '';
    if (c.errors['required']) return 'This field is required';
    if (c.errors['minlength']) return `Minimum ${c.errors['minlength'].requiredLength} characters`;
    if (c.errors['min']) return `Minimum value is ${c.errors['min'].min}`;
    if (c.errors['max']) return `Maximum value is ${c.errors['max'].max}`;
    return 'Invalid value';
  }

  formatDate(date?: string) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
