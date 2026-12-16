import { Injectable, inject, signal } from '@angular/core';
import { UserService } from '../user.service';
import {
    ContentReport,
    ContentReportStatus,
    ContentReportTarget,
} from './content-report.model';

const STORAGE_KEY_PREFIX = 'contentReports:';
const MAX_REASON_LENGTH = 1000;

@Injectable({ providedIn: 'root' })
export class ContentReportService {
    private readonly userService = inject(UserService);
    readonly reports = signal<readonly ContentReport[]>([]);

    loadMine(): void {
        const username = this.requireUsername();
        this.reports.set(this.readReports(username));
    }

    create(target: ContentReportTarget, reason: string): ContentReport {
        const username = this.requireUsername();
        const trimmedReason = reason.trim();
        if (!trimmedReason || trimmedReason.length > MAX_REASON_LENGTH) {
            throw new Error('Enter a reason of 1 to 1000 characters.');
        }
        if (!target.contentId.trim()) {
            throw new Error('The reported content could not be identified.');
        }

        const report: ContentReport = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            ...target,
            reason: trimmedReason,
            submittedBy: username,
            submittedAt: new Date().toISOString(),
            status: 'NEW',
        };
        const reports = [report, ...this.readReports(username)];
        this.saveReports(username, reports);
        this.reports.set(reports);
        return report;
    }

    withdraw(id: string): void {
        const username = this.requireUsername();
        const reports = this.readReports(username);
        const report = reports.find(item => item.id === id);
        if (!report) throw new Error('This report could not be found.');
        if (report.status !== 'NEW') {
            throw new Error('Only new reports can be withdrawn.');
        }

        const updated = reports.map(item =>
            item.id === id ? { ...item, status: 'WITHDRAWN' as ContentReportStatus } : item,
        );
        this.saveReports(username, updated);
        this.reports.set(updated);
    }

    private requireUsername(): string {
        const username = this.userService.currentUser()?.username;
        if (!username) throw new Error('You must be logged in to manage reports.');
        return username;
    }

    private readReports(username: string): ContentReport[] {
        const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${username}`);
        if (!raw) return [];

        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed) || !parsed.every(isContentReport)) {
            throw new Error('Saved reports could not be read.');
        }
        return parsed;
    }

    private saveReports(username: string, reports: readonly ContentReport[]): void {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${username}`, JSON.stringify(reports));
    }
}

function isContentReport(value: unknown): value is ContentReport {
    if (!value || typeof value !== 'object') return false;
    const report = value as Record<string, unknown>;
    return typeof report['id'] === 'string'
        && (report['contentType'] === 'RECIPE' || report['contentType'] === 'COMMENT' || report['contentType'] === 'PHOTO')
        && typeof report['contentId'] === 'string'
        && typeof report['contentLabel'] === 'string'
        && typeof report['reason'] === 'string'
        && typeof report['submittedBy'] === 'string'
        && typeof report['submittedAt'] === 'string'
        && (report['status'] === 'NEW'
            || report['status'] === 'ACCEPTED'
            || report['status'] === 'REJECTED'
            || report['status'] === 'WITHDRAWN');
}
