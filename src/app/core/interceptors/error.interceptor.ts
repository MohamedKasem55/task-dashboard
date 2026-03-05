import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, retry, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

/** Handle HTTP errors globally and retry transient failures */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    retry({ count: 1, delay: 1000 }),
    catchError((error) => {
      const message =
        error.status === 0
          ? 'Network error. Please check your connection.'
          : (error.error?.message ?? `Server error: ${error.status}`);
      notification.error(message);
      return throwError(() => error);
    }),
  );
};
