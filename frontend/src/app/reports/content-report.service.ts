import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import {
    ContentReport,
    ContentReportStatus,
    ContentReportTarget,
} from './content-report.model';

const API_URL = 'http://localhost:8080/api/reports';

interface ApiContentReport {
    readonly id: number;
    readonly contentType: ContentReport['contentType'];
    readonly contentId: string;
    readonly contentLabel: string;
    readonly reason: string;
    readonly submittedBy: string;
    readonly submittedAt: string;
    readonly status: ContentReportStatus;
}

interface CreateContentReportRequest extends ContentReportTarget {
    readonly reason: string;
}

@Injectable({ providedIn: 'root' })
export class ContentReportService {
    private readonly http = inject(HttpClient);
    readonly reports = signal<readonly ContentReport[]>([]);

    loadMine(): Observable<readonly ContentReport[]> {
        this.reports.set([]);
        return this.http.get<ApiContentReport[]>(API_URL).pipe(
            map(reports => reports.map(toContentReport)),
            tap(reports => this.reports.set(reports)),
        );
    }

    create(target: ContentReportTarget, reason: string): Observable<ContentReport> {
        const request: CreateContentReportRequest = {
            ...target,
            reason: reason.trim(),
        };
        return this.http.post<ApiContentReport>(API_URL, request).pipe(
            map(toContentReport),
            tap(created => this.reports.update(reports => [created, ...reports])),
        );
    }

    withdraw(id: string): Observable<ContentReport> {
        return this.http.patch<ApiContentReport>(`${API_URL}/${id}/withdraw`, {}).pipe(
            map(toContentReport),
            tap(updated => this.reports.update(reports =>
                reports.map(report => report.id === updated.id ? updated : report),
            )),
        );
    }
}

function toContentReport(report: ApiContentReport): ContentReport {
    return { ...report, id: String(report.id) };
}
