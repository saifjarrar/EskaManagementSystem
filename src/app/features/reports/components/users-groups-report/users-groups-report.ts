import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import type { Company } from '../../../companies/models/company.model';
import { CompaniesService } from '../../../companies/services/companies.service';
import type { UsersGroupsReportItem } from '../../models/users-groups-report.model';
import { ReportsService } from '../../services/reports.service';

@Component({
  selector: 'app-users-groups-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users-groups-report.html',
  styleUrl: './users-groups-report.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersGroupsReportComponent implements OnInit {
  private readonly reportsService = inject(ReportsService);
  private readonly companiesService = inject(CompaniesService);

  readonly reportItems = signal<UsersGroupsReportItem[]>([]);
  readonly companies = signal<Company[]>([]);
  readonly searchTerm = signal('');
  readonly selectedCompanyId = signal<number | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly totalUsers = computed(() => this.reportItems().length);
  readonly usersWithGroups = computed(
    () => this.reportItems().filter((item) => item.groupNames.length > 0).length,
  );
  readonly totalAssignments = computed(
    () => this.reportItems().reduce((total, item) => total + item.groupNames.length, 0),
  );

  ngOnInit(): void {
    this.loadCompanies();
    this.loadReport();
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadReport();
  }

  onCompanyChange(value: string): void {
    this.selectedCompanyId.set(value ? Number(value) : null);
    this.loadReport();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCompanyId.set(null);
    this.loadReport();
  }

  private loadCompanies(): void {
    this.companiesService.getCompanies().subscribe({
      next: (companies) => this.companies.set(companies),
      error: () => this.errorMessage.set('Unable to load the companies filter.'),
    });
  }

  private loadReport(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.reportsService
      .getUsersGroupsReport(this.selectedCompanyId(), this.searchTerm())
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (items) => this.reportItems.set(items),
        error: (error: HttpErrorResponse) => {
          this.reportItems.set([]);
          this.errorMessage.set(
            error.status === 403
              ? 'You do not have permission to view this report.'
              : 'Unable to load the report. Please try again.',
          );
        },
      });
  }
}
