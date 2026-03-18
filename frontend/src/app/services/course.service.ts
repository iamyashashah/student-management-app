import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Course } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/courses';

  private coursesSubject = new BehaviorSubject<Course[]>([]);
  courses$ = this.coursesSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  loadCourses(): Observable<Course[]> {
    this.loadingSubject.next(true);
    return this.http.get<Course[]>(this.baseUrl).pipe(
      tap({
        next: courses => {
          this.coursesSubject.next(courses);
          this.loadingSubject.next(false);
        },
        error: () => this.loadingSubject.next(false)
      })
    );
  }

  getCourse(id: number): Observable<Course> {
    return this.http.get<Course>(`${this.baseUrl}/${id}`);
  }

  createCourse(course: Course): Observable<Course> {
    return this.http.post<Course>(this.baseUrl, course).pipe(
      tap(() => this.loadCourses().subscribe())
    );
  }

  updateCourse(id: number, course: Course): Observable<Course> {
    return this.http.put<Course>(`${this.baseUrl}/${id}`, course).pipe(
      tap(() => this.loadCourses().subscribe())
    );
  }

  deleteCourse(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        const current = this.coursesSubject.getValue();
        this.coursesSubject.next(current.filter(c => c.id !== id));
      })
    );
  }

  getLatestCourses(): Course[] {
    return this.coursesSubject.getValue();
  }
}
