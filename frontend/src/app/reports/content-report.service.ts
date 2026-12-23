import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import {
    ContentReport,
    ContentReportTarget,
    ReportDecision,
    ReportDetails,
} from './content-report.model';

const API_URL = 'http://localhost:8080/api/reports';

interface ApiContentReport extends Omit<ContentReport, 'id'> {
    readonly id: number;
}

interface CreateContentReportRequest extends ContentReportTarget {
    readonly reason: string;
}

@Injectable({ providedIn: 'root' })
export class ContentReportService {
    private readonly http = inject(HttpClient);
    readonly reports = signal<readonly ContentReport[]>([]);

    loadForModeration(): Observable<readonly ContentReport[]> {
        return this.http
            .get<ApiContentReport[]>(`${API_URL}/admin`)
            .pipe(map((reports) => reports.map(toContentReport)));
    }

    getDetails(id: string): Observable<ReportDetails> {
        return this.http
            .get<{ report: ApiContentReport; recipe: ReportDetails['recipe'] }>(`${API_URL}/admin/${id}`)
            .pipe(map(({ report, recipe }) => ({ report: toContentReport(report), recipe })));
    }

    decide(id: string, decision: ReportDecision): Observable<ContentReport> {
        return this.http
            .patch<ApiContentReport>(`${API_URL}/${id}/decision`, decision)
            .pipe(map(toContentReport));
    }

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
