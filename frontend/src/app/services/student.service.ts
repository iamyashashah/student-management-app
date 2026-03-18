import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Student, Enrollment } from '../models/models';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/students';

  private studentsSubject = new BehaviorSubject<Student[]>([]);
  students$ = this.studentsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  loadStudents(): Observable<Student[]> {
    this.loadingSubject.next(true);
    return this.http.get<Student[]>(this.baseUrl).pipe(
      tap({
        next: students => {
          this.studentsSubject.next(students);
          this.loadingSubject.next(false);
        },
        error: () => this.loadingSubject.next(false)
      })
    );
  }

  getStudent(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.baseUrl}/${id}`);
  }

  createStudent(student: Student): Observable<Student> {
    return this.http.post<Student>(this.baseUrl, student).pipe(
      tap(() => this.loadStudents().subscribe())
    );
  }

  updateStudent(id: number, student: Student): Observable<Student> {
    return this.http.put<Student>(`${this.baseUrl}/${id}`, student).pipe(
      tap(() => this.loadStudents().subscribe())
    );
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        const current = this.studentsSubject.getValue();
        this.studentsSubject.next(current.filter(s => s.id !== id));
      })
    );
  }

  enrollInCourse(studentId: number, courseId: number): Observable<Enrollment> {
    return this.http.post<Enrollment>(`${this.baseUrl}/${studentId}/enroll/${courseId}`, {}).pipe(
      tap(() => this.loadStudents().subscribe())
    );
  }

  unenrollFromCourse(studentId: number, courseId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${studentId}/unenroll/${courseId}`).pipe(
      tap(() => this.loadStudents().subscribe())
    );
  }

  updateGrade(studentId: number, courseId: number, grade: string): Observable<Enrollment> {
    return this.http.patch<Enrollment>(
      `${this.baseUrl}/${studentId}/grade/${courseId}`,
      { grade }
    ).pipe(tap(() => this.loadStudents().subscribe()));
  }
}
