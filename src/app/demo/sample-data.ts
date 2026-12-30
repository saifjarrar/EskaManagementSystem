import type { UserRole } from '../features/auth/models/login-response.model';
import type { Company } from '../features/companies/models/company.model';
import type { Group } from '../features/groups/models/group.model';
import type { User } from '../features/users/models/user.model';

export const companies: Company[] = ['Cedar Studio', 'Atlas Works', 'Olive Labs'].map(
  (name, i) => ({
    id: i + 1,
    name,
    email: 'team' + i + '@example.com',
    phoneNumber: '—',
    isActive: true,
  }),
);

export const groups: Group[] = companies.flatMap((company) =>
  ['Operations', 'Engineering', 'Finance'].map((name, i) => ({
    id: company.id * 10 + i,
    name,
    companyId: company.id,
    companyName: company.name,
    description: name + ' team at ' + company.name,
    isActive: true,
  })),
);

const names = [
  'System Admin',
  'Zaid Ali',
  'Rama Sami',
  'Jad Noor',
  'Maya Karim',
  'Dana Adel',
  'Rami Jamal',
  'Sara Zain',
  'Yara Tarek',
  'Amin Malik',
  'Lina Hani',
  'Adam Faris',
  'Noor Badr',
];

export const users: User[] = names.map((name, i) => {
  const company = companies[Math.floor((i - 1) / 4)];
  return {
    id: i + 1,
    name,
    email: 'user' + i + '@example.com',
    phoneNumber: null,
    isActive: i !== 8,
    isAdmin: i % 4 === 1,
    systemUser: i === 0,
    companyId: company?.id ?? null,
    companyName: company?.name ?? null,
  };
});

export function demoUser(role: UserRole) {
  return users[{ ESKA: 0, Admin: 1, Normal: 2 }[role]];
}

export function memberships(user: User) {
  return groups.filter(
    (group) =>
      group.companyId === user.companyId && (user.isAdmin || (user.id + group.id) % 3 !== 0),
  );
}
