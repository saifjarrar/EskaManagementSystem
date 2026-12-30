import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const accessToken = inject(TokenService).token();
  if (!accessToken || request.headers.has('Authorization')) {
    return next(request);
  }

  const api = new URL(environment.apiBaseUrl, document.baseURI);
  const target = new URL(request.url, document.baseURI);
  if (
    target.origin !== api.origin ||
    (target.pathname !== api.pathname && !target.pathname.startsWith(api.pathname + '/'))
  ) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: 'Bearer ' + accessToken } }));
};
