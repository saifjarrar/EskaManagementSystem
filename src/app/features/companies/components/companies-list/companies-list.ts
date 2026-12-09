import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import type { Company, CreateCompanyRequest, UpdateCompanyRequest } from '../../models/company.model';
import { CompaniesService } from '../../services/companies.service';

interface CompanyFormModel {
  name: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
}

const EMPTY_FORM: CompanyFormModel = { name: '', email: '', phoneNumber: '', isActive: true };

@Component({
  selector: 'app-companies-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './companies-list.html',
  styleUrl: './companies-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompaniesListComponent implements OnInit {
  private readonly companiesService = inject(CompaniesService);

  readonly companies = signal<Company[]>([]);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  searchTerm = '';
  showForm = false;
  editingCompany: Company | null = null;
  form: CompanyFormModel = { ...EMPTY_FORM };

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.companiesService.getCompanies(this.searchTerm)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (companies) => this.companies.set(companies),
        error: (error: HttpErrorResponse) =>
          this.errorMessage.set(this.getErrorMessage(error, 'Unable to load companies.')),
      });
  }

  openCreateForm(): void {
    this.editingCompany = null;
    this.form = { ...EMPTY_FORM };
    this.clearMessages();
    this.showForm = true;
  }

  openEditForm(company: Company): void {
    this.editingCompany = company;
    this.form = {
      name: company.name,
      email: company.email,
      phoneNumber: company.phoneNumber,
      isActive: company.isActive,
    };
    this.clearMessages();
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingCompany = null;
    this.form = { ...EMPTY_FORM };
  }

  saveCompany(): void {
    if (this.isSaving()) return;
    this.isSaving.set(true);
    this.clearMessages();

    const fields = {
      name: this.form.name.trim(),
      email: this.form.email.trim(),
      phoneNumber: this.form.phoneNumber.trim(),
    };
    const operation = this.editingCompany
      ? this.companiesService.updateCompany(this.editingCompany.id, {
          ...fields,
          isActive: this.form.isActive,
        } satisfies UpdateCompanyRequest)
      : this.companiesService.createCompany(fields satisfies CreateCompanyRequest);

    operation.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: () => {
        const message = this.editingCompany
          ? 'Company updated successfully.'
          : 'Company created successfully.';
        this.closeForm();
        this.successMessage.set(message);
        this.loadCompanies();
      },
      error: (error: HttpErrorResponse) =>
        this.errorMessage.set(this.getErrorMessage(error, 'Unable to save company.')),
    });
  }

  deleteCompany(company: Company): void {
    if (!window.confirm(`Are you sure you want to delete ${company.name}?`)) return;

    this.clearMessages();
    this.companiesService.deleteCompany(company.id).subscribe({
      next: () => {
        this.successMessage.set('Company deleted successfully.');
        this.loadCompanies();
      },
      error: (error: HttpErrorResponse) => this.errorMessage.set(
        this.getErrorMessage(
          error,
          'Unable to delete company. It may still have users or groups.',
        ),
      ),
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