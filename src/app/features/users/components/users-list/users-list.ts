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
import { finalize, of, switchMap } from 'rxjs';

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
    this.selectedGroupIds.set([]);
    this.loadAvailableGroups();
    this.form = { ...EMPTY_FORM };
    this.showForm = true;
    this.clearMessages();
  }

  openEditForm(user: User): void {
    this.editingUser = user;
    this.selectedGroupIds.set([]);
    this.loadAvailableGroups(user);
    this.form = {
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber ?? '',
      password: '',
      role: this.getUserRole(user),
      companyId: user.companyId,
      isActive: user.isActive,
    };
    this.showForm = true;
    this.clearMessages();
  }

  closeForm(): void {
    this.showForm = false;
    this.editingUser = null;
    this.form = { ...EMPTY_FORM };
    this.selectedGroupIds.set([]);
    this.availableGroups.set([]);
  }

  saveUser(): void {
    if (this.isSaving()) {
      return;
    }

    this.isSaving.set(true);
    this.clearMessages();

    const request = this.buildUserRequest();

    const operation = this.editingUser
      ? this.usersService.updateUser(
          this.editingUser.id,
          request as UpdateUserRequest,
        )
      : this.usersService.createUser(request as CreateUserRequest);

    operation
      .pipe(
        switchMap((user) => this.form.role === 'ESKA'
          ? of(null)
          : this.usersService.assignUserGroups(
              user.id,
              this.form.role === 'Normal' ? this.selectedGroupIds() : [],
            )),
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

  get selectableGroups(): GroupOption[] {
    const companyId = this.editingUser?.companyId ?? this.form.companyId;
    if (!companyId || this.form.role !== 'Normal') return [];
    return this.availableGroups().filter(group => group.isActive && group.companyId === companyId);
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
    this.usersService.getGroups()
      .pipe(finalize(() => this.isLoadingGroups.set(false)))
      .subscribe({
        next: groups => {
          this.availableGroups.set(groups);
          if (user && this.getUserRole(user) === 'Normal') {
            this.usersService.getUserGroups(user.id).subscribe({
              next: result => this.selectedGroupIds.set(result.groups.map(group => group.groupId)),
              error: (error: HttpErrorResponse) => this.errorMessage.set(
                this.getErrorMessage(error, 'Unable to load user group memberships.'),
              ),
            });
          }
        },
        error: (error: HttpErrorResponse) => this.errorMessage.set(
          this.getErrorMessage(error, 'Unable to load available groups.'),
        ),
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