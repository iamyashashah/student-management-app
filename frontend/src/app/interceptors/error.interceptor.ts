import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        message = 'Cannot connect to server. Make sure the backend is running on port 8080.';
      } else if (error.error?.message) {
        message = error.error.message;
      } else if (error.error?.validationErrors) {
        const errors = Object.values(error.error.validationErrors);
        message = errors.slice(0, 2).join('; ');
      } else if (error.status === 404) {
        message = 'Resource not found';
      } else if (error.status === 409) {
        message = error.error?.message || 'Duplicate entry';
      } else if (error.status === 500) {
        message = 'Server error — please try again';
      }

      // Only show toast for non-validation errors (components handle field-level errors)
      if (error.status !== 400 || !error.error?.validationErrors) {
        toast.error(message);
      }

      return throwError(() => error);
    })
  );
};