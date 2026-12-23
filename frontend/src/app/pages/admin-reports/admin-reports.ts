import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContentReport, ReportDecision, ReportDetails } from '../../reports/content-report.model';
import { ContentReportService } from '../../reports/content-report.service';
import { UserService } from '../../user.service';

type Section = 'Active' | 'Processed' | 'Withdrawn';

@Component({
  selector: 'app-admin-reports',
  imports: [DatePipe, TitleCasePipe, FormsModule, RouterLink],
  templateUrl: './admin-reports.html',
  styleUrls: ['../admin-catalog/admin-catalog.css', './admin-reports.css'],
})
export class AdminReports {
  private readonly service = inject(ContentReportService);
  private readonly users = inject(UserService);
  private readonly reports = signal<readonly ContentReport[]>([]);
  readonly loading = signal(false);
  readonly opening = signal<string | null>(null);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly sections: Section[] = ['Active', 'Processed', 'Withdrawn'];
  readonly section = signal<Section>('Active');
  readonly query = signal('');
  readonly type = signal('');
  readonly newestFirst = signal(true);
  readonly page = signal(1);
  readonly pageSize = 8;
  readonly groups = computed(() => {
    const groups: Record<Section, ContentReport[]> = { Active: [], Processed: [], Withdrawn: [] };
    for (const report of this.reports()) {
      const key = report.status === 'NEW' ? 'Active' : report.status === 'WITHDRAWN' ? 'Withdrawn' : 'Processed';
      groups[key].push(report);
    }
    return groups;
  });
  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const results = this.groups()[this.section()].filter(report =>
      (!this.type() || report.contentType === this.type()) &&
      [report.contentLabel, report.submittedBy, report.reason, report.status, report.id]
        .some(value => value.toLowerCase().includes(query)),
    );
    // The moderation endpoint returns reports newest first.
    return this.newestFirst() ? results : results.reverse();
  });
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  readonly details = signal<ReportDetails | null>(null);
  readonly decisionError = signal('');
  action: ReportDecision['status'] | null = null;
  reason = '';
  removeContent = false;

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    this.service.loadForModeration().subscribe({
      next: reports => {
        this.reports.set(reports);
        this.page.set(1);
        this.loading.set(false);
      },
      error: err => {
        this.loading.set(false);
        this.error.set(this.users.getErrorMessage(err, 'Could not load reports. Please try again.'));
      },
    });
  }

  select(section: Section): void {
    this.section.set(section);
    this.query.set('');
    this.type.set('');
    this.page.set(1);
    this.success.set('');
  }

  private updateReport(updated: ContentReport): void {
    this.reports.update(reports => reports.map(report => report.id === updated.id ? updated : report));
    this.page.set(Math.min(this.page(), this.totalPages()));
  }

  open(id: string, dialog: HTMLDialogElement): void {
    this.opening.set(id);
    this.success.set('');
    this.error.set('');
    this.service.getDetails(id).subscribe({
      next: details => {
        this.opening.set(null);
        this.updateReport(details.report);
        this.details.set(details);
        this.choose(null);
        dialog.showModal();
      },
      error: err => {
        this.opening.set(null);
        this.error.set(this.users.getErrorMessage(err, 'Could not open this report.'));
      },
    });
  }

  choose(action: ReportDecision['status'] | null): void {
    this.action = action;
    this.reason = '';
    this.removeContent = false;
    this.decisionError.set('');
  }

  submit(dialog: HTMLDialogElement): void {
    const details = this.details();
    if (!details || details.report.status !== 'NEW' || !this.action || this.saving()) return;
    if (this.action === 'REJECTED' && !this.reason.trim()) return;
    const decision: ReportDecision = this.action === 'REJECTED'
      ? { status: 'REJECTED', rejectionReason: this.reason.trim() }
      : { status: 'ACCEPTED', removeContent: !!details.recipe && this.removeContent };
    this.saving.set(true);
    this.decisionError.set('');
    this.service.decide(details.report.id, decision).subscribe({
      next: updated => {
        this.saving.set(false);
        this.updateReport(updated);
        dialog.close();
        this.success.set(`Report #${updated.id} ${updated.status.toLowerCase()}.` +
          (updated.contentRemoved ? ' Reported content removed.' : ''));
      },
      error: err => {
        this.saving.set(false);
        const message = this.users.getErrorMessage(err, 'Could not save this decision.');
        if (err.status === 409 || err.status === 404) {
          dialog.close();
          this.load();
          this.error.set(message);
        } else {
          this.decisionError.set(message);
        }
      },
    });
  }
}
