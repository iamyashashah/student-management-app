import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { CourseService } from '../../services/course.service';
import { Student, Course } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page animate-in">
      <div class="dashboard-hero">
        <div class="hero-text">
          <div class="hero-eyebrow">Student Management Application</div>
          <h1>Welcome to <em>Academia</em></h1>
          <p>Manage students, courses, and enrollments from a single unified platform.</p>
        </div>
        <div class="hero-decoration">◈</div>
      </div>

      <!-- KPI Row -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-value">{{ students().length }}</div>
          <div class="kpi-label">Students</div>
          <a routerLink="/students" class="kpi-link">View all →</a>
        </div>
        <div class="kpi-card">
          <div class="kpi-value text-amber">{{ courses().length }}</div>
          <div class="kpi-label">Courses</div>
          <a routerLink="/courses" class="kpi-link">View all →</a>
        </div>
        <div class="kpi-card">
          <div class="kpi-value text-teal">{{ totalEnrollments() }}</div>
          <div class="kpi-label">Enrollments</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value" style="color:var(--accent-emerald)">{{ avgCourseLoad() }}</div>
          <div class="kpi-label">Avg Courses/Student</div>
        </div>
      </div>

      <!-- Two Columns -->
      <div class="dashboard-grid">
        <!-- Recent Students -->
        <div class="card section-card">
          <div class="section-header">
            <h2>Recent Students</h2>
            <a routerLink="/students" class="btn btn-secondary btn-sm">View all</a>
          </div>
          @for (student of recentStudents(); track student.id) {
            <div class="list-item">
              <div class="item-avatar">{{ getInitials(student) }}</div>
              <div class="item-info">
                <div class="item-name">{{ student.firstName }} {{ student.lastName }}</div>
                <div class="item-meta">{{ student.major || 'No major' }} · {{ student.enrollmentCount || 0 }} courses</div>
              </div>
              <span class="badge badge-muted">{{ formatDate(student.enrollmentDate) }}</span>
            </div>
          }
          @if (!recentStudents().length) {
            <div class="empty-list">No students yet</div>
          }
        </div>

        <!-- Top Courses -->
        <div class="card section-card">
          <div class="section-header">
            <h2>Popular Courses</h2>
            <a routerLink="/courses" class="btn btn-secondary btn-sm">View all</a>
          </div>
          @for (course of popularCourses(); track course.id) {
            <div class="list-item">
              <div class="item-credits">{{ course.credits }}<span>cr</span></div>
              <div class="item-info">
                <div class="item-name">{{ course.name }}</div>
                <div class="item-meta">{{ course.instructor }}</div>
              </div>
              <span class="badge badge-teal">{{ course.enrollmentCount || 0 }} enrolled</span>
            </div>
          }
          @if (!popularCourses().length) {
            <div class="empty-list">No courses yet</div>
          }
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <div class="qa-title">Quick Actions</div>
        <a routerLink="/students" class="qa-card">
          <span class="qa-icon">◉</span>
          <span class="qa-label">Add Student</span>
        </a>
        <a routerLink="/courses" class="qa-card">
          <span class="qa-icon">◎</span>
          <span class="qa-label">Add Course</span>
        </a>
        <a routerLink="/students" class="qa-card">
          <span class="qa-icon">⊕</span>
          <span class="qa-label">Manage Enrollments</span>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 24px;
    }

    .dashboard-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 36px 40px;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-xl);
      margin-bottom: 24px;
      overflow: hidden;
      position: relative;
    }

    .hero-eyebrow {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--accent-amber);
      margin-bottom: 10px;
    }

    .dashboard-hero h1 {
      font-size: 2.5rem;
      font-weight: 400;
      color: var(--text-primary);
      margin-bottom: 12px;
      em { font-style: italic; color: var(--accent-amber); }
    }

    .dashboard-hero p {
      color: var(--text-secondary);
      font-size: 1rem;
      max-width: 400px;
    }

    .hero-decoration {
      font-size: 6rem;
      color: var(--accent-amber);
      opacity: 0.08;
      pointer-events: none;
      line-height: 1;
    }

    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }

    .kpi-card {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .kpi-value {
      font-family: var(--font-display);
      font-size: 2rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .kpi-label {
      font-size: 0.8125rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 500;
    }

    .kpi-link {
      color: var(--accent-amber);
      font-size: 0.8125rem;
      text-decoration: none;
      margin-top: 6px;
      &:hover { text-decoration: underline; }
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }

    .section-card { padding: 24px; }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;

      h2 {
        font-family: var(--font-display);
        font-size: 1.125rem;
        font-weight: 500;
      }
    }

    .list-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-subtle);
      &:last-child { border-bottom: none; padding-bottom: 0; }
    }

    .item-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--accent-amber-glow);
      border: 1px solid var(--border-accent);
      color: var(--accent-amber);
      font-size: 0.75rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .item-credits {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.2);
      color: var(--accent-teal);
      font-size: 0.875rem;
      font-weight: 600;
      font-family: var(--font-display);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      gap: 2px;
      flex-direction: column;
      span { font-size: 0.55rem; font-family: var(--font-body); opacity: 0.7; }
    }

    .item-info { flex: 1; min-width: 0; }
    .item-name { font-weight: 500; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .item-meta { color: var(--text-muted); font-size: 0.8rem; margin-top: 1px; }

    .empty-list { text-align: center; padding: 20px; color: var(--text-muted); font-size: 0.9rem; }

    .quick-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .qa-title {
      font-size: 0.8125rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      white-space: nowrap;
    }

    .qa-card {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 11px 18px;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      transition: all var(--transition-fast);

      &:hover {
        border-color: var(--border-accent);
        color: var(--accent-amber);
        background: var(--accent-amber-glow);
      }
    }

    .qa-icon { font-size: 0.8rem; color: var(--accent-amber); }

    @media (max-width: 1024px) {
      .kpi-row { grid-template-columns: repeat(2, 1fr); }
      .dashboard-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .dashboard-hero { padding: 24px; }
      .dashboard-hero h1 { font-size: 1.75rem; }
      .hero-decoration { display: none; }
      .kpi-row { grid-template-columns: repeat(2, 1fr); }
      .quick-actions { flex-wrap: wrap; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);

  students = signal<Student[]>([]);
  courses = signal<Course[]>([]);

  recentStudents = computed(() => [...this.students()].slice(-5).reverse());
  popularCourses = computed(() =>
    [...this.courses()].sort((a, b) => (b.enrollmentCount || 0) - (a.enrollmentCount || 0)).slice(0, 5)
  );
  totalEnrollments = computed(() => this.students().reduce((s, st) => s + (st.enrollmentCount || 0), 0));
  avgCourseLoad = computed(() => {
    if (!this.students().length) return '0.0';
    return (this.totalEnrollments() / this.students().length).toFixed(1);
  });

  ngOnInit() {
    this.studentService.students$.subscribe(s => this.students.set(s));
    this.courseService.courses$.subscribe(c => this.courses.set(c));
    this.studentService.loadStudents().subscribe();
    this.courseService.loadCourses().subscribe();
  }

  getInitials(student: Student) {
    return `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
  }

  formatDate(date?: string) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
}
