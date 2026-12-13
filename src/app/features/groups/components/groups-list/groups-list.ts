import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { TokenService } from '../../../../core/services/token.service';
import type { Company } from '../../../companies/models/company.model';
import { CompaniesService } from '../../../companies/services/companies.service';
import type { CreateGroupRequest, Group, UpdateGroupRequest } from '../../models/group.model';
import { GroupsService, type GroupMember } from '../../services/groups.service';

interface GroupFormModel {
  name: string;
  description: string;
  companyId: number | null;
  isActive: boolean;
}

const EMPTY_FORM: GroupFormModel = {
  name: '',
  description: '',
  companyId: null,
  isActive: true,
};

@Component({
  selector: 'app-groups-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './groups-list.html',
  styleUrl: './groups-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsListComponent implements OnInit {
  private readonly groupsService = inject(GroupsService);
  private readonly companiesService = inject(CompaniesService);
  private readonly tokenService = inject(TokenService);

  readonly groups = signal<Group[]>([]);
  readonly companies = signal<Company[]>([]);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly selectedGroup = signal<Group | null>(null);
  readonly groupMembers = signal<GroupMember[]>([]);
  readonly isLoadingMembers = signal(false);
  readonly memberError = signal('');

  readonly isEskaUser = this.tokenService.currentUser()?.role === 'ESKA';

  searchTerm = '';
  selectedCompanyId: number | null = null;
  showForm = false;
  editingGroup: Group | null = null;
  form: GroupFormModel = { ...EMPTY_FORM };

  ngOnInit(): void {
    this.loadGroups();
    if (this.isEskaUser) this.loadCompanies();
  }

  loadGroups(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.groupsService.getGroups(this.searchTerm, this.selectedCompanyId)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (groups) => this.groups.set(groups),
        error: (error: HttpErrorResponse) =>
          this.errorMessage.set(this.getErrorMessage(error, 'Unable to load groups.')),
      });
  }

  openGroupDetails(group: Group): void {
    this.selectedGroup.set(group);
    this.groupMembers.set([]);
    this.memberError.set('');
    this.isLoadingMembers.set(true);
    this.groupsService.getGroupMembers(group.id)
      .pipe(finalize(() => this.isLoadingMembers.set(false)))
      .subscribe({
        next: members => this.groupMembers.set(members),
        error: (error: HttpErrorResponse) => this.memberError.set(
          this.getErrorMessage(error, 'Unable to load group members.'),
        ),
      });
  }

  closeGroupDetails(): void {
    this.selectedGroup.set(null);
    this.groupMembers.set([]);
    this.memberError.set('');
  }

  openCreateForm(): void {
    this.editingGroup = null;
    this.form = { ...EMPTY_FORM };
    this.clearMessages();
    this.showForm = true;
  }

  openEditForm(group: Group): void {
    this.editingGroup = group;
    this.form = {
      name: group.name,
      description: group.description,
      companyId: group.companyId,
      isActive: group.isActive,
    };
    this.clearMessages();
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingGroup = null;
    this.form = { ...EMPTY_FORM };
  }

  saveGroup(): void {
    if (this.isSaving()) return;
    this.isSaving.set(true);
    this.clearMessages();

    const fields = {
      name: this.form.name.trim(),
      description: this.form.description.trim(),
      companyId: this.isEskaUser ? (this.form.companyId ?? 0) : 0,
    };
    const operation = this.editingGroup
      ? this.groupsService.updateGroup(this.editingGroup.id, {
          ...fields,
          isActive: this.form.isActive,
        } satisfies UpdateGroupRequest)
      : this.groupsService.createGroup(fields satisfies CreateGroupRequest);

    operation.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: () => {
        const message = this.editingGroup
          ? 'Group updated successfully.'
          : 'Group created successfully.';
        this.closeForm();
        this.successMessage.set(message);
        this.loadGroups();
      },
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to save group.')),
    });
  }

  deleteGroup(group: Group): void {
    if (!window.confirm(`Are you sure you want to delete ${group.name}?`)) return;

    this.clearMessages();
    this.groupsService.deleteGroup(group.id).subscribe({
      next: () => {
        this.successMessage.set('Group deleted successfully.');
        this.loadGroups();
      },
      error: (error: HttpErrorResponse) => this.errorMessage.set(
        this.getErrorMessage(
          error,
          'Unable to delete group. It may still have users assigned to it.',
        ),
      ),
    });
  }

  private loadCompanies(): void {
    this.companiesService.getCompanies().subscribe({
      next: (companies) => this.companies.set(companies),
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to load companies.')),
    });
  }

  private getErrorMessage(error: HttpErrorResponse, fallback: string): string {
    const message = error.error?.message;
    return typeof message === 'string' && message.trim() ? message : fallback;
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}