import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { DemoBackend } from './demo-backend';

describe('Public preview', () => {
  const api = environment.apiBaseUrl;

  it('shows company administrators only their own records', async () => {
    const http = new HttpClient(new DemoBackend('Admin'));
    const users = await firstValueFrom(http.get<{ companyId: number }[]>(api + '/Users'));
    expect(users.length).toBeGreaterThan(1);
    expect(users.every((user) => user.companyId === 1)).toBe(true);
    await expect(firstValueFrom(http.get(api + '/Reports/users-groups'))).rejects.toMatchObject({
      status: 404,
    });
  });

  it('shows personal groups without exposing the user directory', async () => {
    const http = new HttpClient(new DemoBackend('Normal'));
    const data = await firstValueFrom(http.get<{ groups: unknown[] }>(api + '/UserGroups/me'));
    expect(data.groups.length).toBeGreaterThan(0);
    await expect(firstValueFrom(http.get(api + '/Users'))).rejects.toMatchObject({ status: 404 });
  });

  it('blocks writes and external requests even for the ESKA role', async () => {
    const http = new HttpClient(new DemoBackend('ESKA'));
    await expect(firstValueFrom(http.post(api + '/Users', {}))).rejects.toMatchObject({
      status: 403,
    });
    await expect(firstValueFrom(http.get('https://example.invalid'))).rejects.toMatchObject({
      status: 403,
    });
  });
});
