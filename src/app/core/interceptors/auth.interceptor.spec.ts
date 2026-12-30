import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { TokenService } from '../services/token.service';
import { authInterceptor } from './auth.interceptor';

describe('API credentials', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: TokenService, useValue: { token: () => 'test-session' } },
      ],
    });
  });

  it.each([
    [environment.apiBaseUrl + '/Users', 'Bearer test-session'],
    [environment.apiBaseUrl + '-assets/logo.svg', null],
    ['https://example.invalid/api/Users', null],
    ['icons.svg', null],
  ])('uses the configured API boundary for %s', (url, expected) => {
    TestBed.inject(HttpClient).get(url!).subscribe();
    const request = TestBed.inject(HttpTestingController).expectOne(url!);
    expect(request.request.headers.get('Authorization')).toBe(expected);
    request.flush({});
  });
});
