import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin, of, switchMap } from 'rxjs';

import { TokenService } from '../../../../core/services/token.service';
import type {
  CompanyOption,
  CreateUserRequest,
  ManagedUserRole,
  UpdateUserRequest,
  User,
} from '../../models/user.model';
import { UsersService, type GroupOption } from '../../services/users.service';

interface UserFormModel {
  name: string;
  email: string;
  phoneNumber: string;
  password: string;
  role: ManagedUserRole;
  companyId: number | null;
  isActive: boolean;
}

const EMPTY_FORM: UserFormModel = {
  name: '',
  email: '',
  phoneNumber: '',
  password: '',
  role: 'Normal',
  companyId: null,
  isActive: true,
};

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly tokenService = inject(TokenService);

  readonly users = signal<User[]>([]);
  readonly companies = signal<CompanyOption[]>([]);
  readonly availableGroups = signal<GroupOption[]>([]);
  readonly selectedGroupIds = signal<number[]>([]);
  readonly isLoadingGroups = signal(false);
  readonly hasGroupLoadError = signal(false);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly isEskaUser = this.tokenService.currentUser()?.role === 'ESKA';

  searchTerm = '';
  showForm = false;
  editingUser: User | null = null;
  form: UserFormModel = { ...EMPTY_FORM };

  ngOnInit(): void {
    this.loadUsers();

    if (this.isEskaUser) {
      this.loadCompanies();
    }
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.usersService
      .getUsers(this.searchTerm)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (users) => this.users.set(users),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(this.getErrorMessage(error, 'Unable to load users.'));
        },
      });
  }

  openCreateForm(): void {
    this.editingUser = null;
    this.form = { ...EMPTY_FORM };
    this.selectedGroupIds.set([]);
    this.availableGroups.set([]);
    this.showForm = true;
    this.clearMessages();
    this.loadAvailableGroups();
  }

  openEditForm(user: User): void {
    this.editingUser = user;
    this.form = {
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber ?? '',
      password: '',
      role: this.getUserRole(user),
      companyId: user.companyId,
      isActive: user.isActive,
    };
    this.selectedGroupIds.set([]);
    this.availableGroups.set([]);
    this.showForm = true;
    this.clearMessages();
    this.loadAvailableGroups(user);
  }

  closeForm(): void {
    this.showForm = false;
    this.editingUser = null;
    this.form = { ...EMPTY_FORM };
    this.selectedGroupIds.set([]);
    this.availableGroups.set([]);
    this.hasGroupLoadError.set(false);
  }

  saveUser(): void {
    if (this.isSaving()) {
      return;
    }

    this.isSaving.set(true);
    this.clearMessages();

    const request = this.buildUserRequest();
    const role = this.form.role;
    const groupIds = role === 'Normal' ? [...this.selectedGroupIds()] : [];

    const operation = this.editingUser
      ? this.usersService.updateUser(
          this.editingUser.id,
          request as UpdateUserRequest,
        )
      : this.usersService.createUser(request as CreateUserRequest);

    operation
      .pipe(
        switchMap((user) => this.usersService.assignUserGroups(user.id, groupIds)),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: () => {
          this.successMessage.set(
            this.editingUser ? 'User updated successfully.' : 'User created successfully.',
          );
          this.closeForm();
          this.loadUsers();
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(this.getErrorMessage(error, 'Unable to save user.'));
        },
      });
  }

  deleteUser(user: User): void {
    if (!window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      return;
    }

    this.clearMessages();

    this.usersService.deleteUser(user.id).subscribe({
      next: () => {
        this.successMessage.set('User deleted successfully.');
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to delete user.'));
      },
    });
  }

  getUserRole(user: User): ManagedUserRole {
    if (user.isAdmin && !user.systemUser) {
      return 'ESKA';
    }

    return user.isAdmin ? 'Admin' : 'Normal';
  }

  get showGroupMembership(): boolean {
    return this.form.role === 'Normal' && (!this.isEskaUser || this.form.companyId !== null);
  }

  get selectableGroups(): GroupOption[] {
    if (this.form.role !== 'Normal') return [];

    // Admin group queries are already scoped to the admin's company by the API.
    // ESKA users select a company in the form, including when editing a user.
    const companyId = this.isEskaUser
      ? this.form.companyId
      : this.editingUser?.companyId ?? this.form.companyId;

    return this.availableGroups().filter(group =>
      group.isActive && (!companyId || group.companyId === companyId),
    );
  }

  setGroupSelected(groupId: number, selected: boolean): void {
    this.selectedGroupIds.update(ids => selected
      ? (ids.includes(groupId) ? ids : [...ids, groupId])
      : ids.filter(id => id !== groupId));
  }

  onCompanyChanged(): void {
    this.selectedGroupIds.set([]);
  }

  trackByUserId(_index: number, user: User): number {
    return user.id;
  }

  private loadAvailableGroups(user?: User): void {
    this.isLoadingGroups.set(true);
    this.hasGroupLoadError.set(false);

    const memberships$ = user && this.getUserRole(user) === 'Normal'
      ? this.usersService.getUserGroups(user.id)
      : of(null);

    forkJoin({
      groups: this.usersService.getGroups(),
      memberships: memberships$,
    })
      .pipe(finalize(() => this.isLoadingGroups.set(false)))
      .subscribe({
        next: ({ groups, memberships }) => {
          this.availableGroups.set(groups);
          const selectableGroupIds = new Set(
            this.selectableGroups.map(group => group.id),
          );
          this.selectedGroupIds.set(
            memberships?.groups
              .filter(group => selectableGroupIds.has(group.groupId))
              .map(group => group.groupId) ?? [],
          );
        },
        error: (error: HttpErrorResponse) => {
          this.hasGroupLoadError.set(true);
          this.errorMessage.set(
            this.getErrorMessage(error, 'Unable to load groups and user memberships.'),
          );
        },
      });
  }

  private loadCompanies(): void {
    this.usersService.getCompanies().subscribe({
      next: (companies) => this.companies.set(companies),
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to load companies.'));
      },
    });
  }

  private buildUserRequest(): CreateUserRequest | UpdateUserRequest {
    const isEskaRole = this.form.role === 'ESKA';
    const isAdminRole = this.form.role === 'Admin';

    const commonFields = {
      name: this.form.name.trim(),
      email: this.form.email.trim(),
      phoneNumber: this.form.phoneNumber.trim() || null,
      isAdmin: isEskaRole || isAdminRole,
      systemUser: !isEskaRole,
      companyId: isEskaRole ? null : this.isEskaUser ? this.form.companyId : null,
    };

    if (this.editingUser) {
      return {
        ...commonFields,
        isActive: this.form.isActive,
      };
    }

    return {
      ...commonFields,
      password: this.form.password,
    };
  }

  private getErrorMessage(error: HttpErrorResponse, fallback: string): string {
    const apiMessage = error.error?.message;

    return typeof apiMessage === 'string' && apiMessage.trim()
      ? apiMessage
      : fallback;
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}