export interface Student {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  major?: string;
  enrollmentDate?: string;
  enrollments?: Enrollment[];
  enrollmentCount?: number;
}

export interface Course {
  id?: number;
  name: string;
  description?: string;
  credits: number;
  instructor: string;
  enrollments?: Enrollment[];
  enrollmentCount?: number;
}

export interface Enrollment {
  id?: number;
  studentId: number;
  studentName?: string;
  courseId: number;
  courseName?: string;
  courseInstructor?: string;
  courseCredits?: number;
  grade?: string;
  enrolledDate?: string;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  path?: string;
  timestamp?: string;
  validationErrors?: Record<string, string>;
}

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}