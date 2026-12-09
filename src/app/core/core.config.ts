import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

import { authInterceptor } from './interceptors/auth.interceptor';

export const CORE_PROVIDERS: ApplicationConfig['providers'] = [
  provideHttpClient(withInterceptors([authInterceptor])),
];