import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs';

import { TokenService } from '../../../../core/services/token.service';
import type {
  CompanyOption,
  CreateUserRequest,
  ManagedUserRole,
  UpdateUserRequest,
  User,
} from '../../models/user.model';
import { UsersService } from '../../services/users.service';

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
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly tokenService = inject(TokenService);
  private readonly snackBar = inject(MatSnackBar);

  @ViewChild(MatPaginator)
  set paginator(paginator: MatPaginator | undefined) {
    if (paginator) this.dataSource.paginator = paginator;
  }

  @ViewChild(MatSort)
  set sort(sort: MatSort | undefined) {
    if (!sort) return;

    this.dataSource.sort = sort;
    this.dataSource.sortingDataAccessor = (user, property) => {
      switch (property) {
        case 'user': return user.name.toLowerCase();
        case 'company': return user.companyName ?? '';
        case 'role': return this.getUserRole(user);
        case 'status': return user.isActive ? 1 : 0;
        default: return String(user[property as keyof User] ?? '');
      }
    };
  }

  readonly dataSource = new MatTableDataSource<User>([]);
  readonly displayedColumns = ['user', 'phone', 'company', 'role', 'status', 'actions'];
  readonly users = signal<User[]>([]);
  readonly companies = signal<CompanyOption[]>([]);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');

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
        next: (users) => {
          this.users.set(users);
          this.dataSource.data = users;
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(this.getErrorMessage(error, 'Unable to load users.'));
        },
      });
  }

  openCreateForm(): void {
    this.editingUser = null;
    this.form = { ...EMPTY_FORM };
    this.showForm = true;
    this.errorMessage.set('');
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
    this.showForm = true;
    this.errorMessage.set('');
  }

  closeForm(): void {
    this.showForm = false;
    this.editingUser = null;
    this.form = { ...EMPTY_FORM };
  }

  saveUser(): void {
    if (this.isSaving()) return;

    this.isSaving.set(true);
    const request = this.buildUserRequest();
    const operation = this.editingUser
      ? this.usersService.updateUser(this.editingUser.id, request as UpdateUserRequest)
      : this.usersService.createUser(request as CreateUserRequest);

    operation.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: () => {
        const message = this.editingUser
          ? 'User updated successfully.'
          : 'User created successfully.';
        this.closeForm();
        this.showMessage(message);
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to save user.'));
      },
    });
  }

  deleteUser(user: User): void {
    if (!window.confirm(`Are you sure you want to delete ${user.name}?`)) return;

    this.usersService.deleteUser(user.id).subscribe({
      next: () => {
        this.showMessage('User deleted successfully.');
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to delete user.'));
      },
    });
  }

  getUserRole(user: User): ManagedUserRole {
    if (user.isAdmin && !user.systemUser) return 'ESKA';
    return user.isAdmin ? 'Admin' : 'Normal';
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
    const commonFields = {
      name: this.form.name.trim(),
      email: this.form.email.trim(),
      phoneNumber: this.form.phoneNumber.trim() || null,
      isAdmin: this.form.role !== 'Normal',
      systemUser: !isEskaRole,
      companyId: isEskaRole ? null : this.isEskaUser ? this.form.companyId : null,
    };

    return this.editingUser
      ? { ...commonFields, isActive: this.form.isActive }
      : { ...commonFields, password: this.form.password };
  }

  private getErrorMessage(error: HttpErrorResponse, fallback: string): string {
    const apiMessage = error.error?.message;
    return typeof apiMessage === 'string' && apiMessage.trim() ? apiMessage : fallback;
  }

  private showMessage(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000 });
  }
}