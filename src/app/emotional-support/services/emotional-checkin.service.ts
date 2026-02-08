import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  ChatMessage,
  CreateEmotionalCheckinRequest,
  EmotionalCheckinResponse,
  PaginatedEmotionalCheckins,
  EmotionalCheckin,
  EmotionalCheckinFilters,
  DashboardStats
} from 'src/app/shared/models/emotional-checkin.model';

@Injectable({
  providedIn: 'root'
})
export class EmotionalCheckinService {
  private readonly apiUrl = environment.URL_SERVICIOS;

  constructor(private http: HttpClient) {}

  createCheckin(chatHistory: ChatMessage[]): Observable<EmotionalCheckinResponse> {
    const payload: CreateEmotionalCheckinRequest = { chat_history: chatHistory };
    return this.http.post<EmotionalCheckinResponse>(
      `${this.apiUrl}/emotional-checkins`,
      payload
    );
  }

  getMyHistory(page: number = 1, perPage: number = 10): Observable<PaginatedEmotionalCheckins> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<PaginatedEmotionalCheckins>(
      `${this.apiUrl}/emotional-checkins/my-history`,
      { params }
    );
  }

  getMyCheckinById(id: number): Observable<{ success: boolean; data: EmotionalCheckin }> {
    return this.http.get<{ success: boolean; data: EmotionalCheckin }>(
      `${this.apiUrl}/emotional-checkins/${id}`
    );
  }

  getAllCheckins(filters: EmotionalCheckinFilters = {}): Observable<PaginatedEmotionalCheckins> {
    let params = new HttpParams();

    if (filters.risk_level) {
      params = params.set('risk_level', filters.risk_level);
    }
    if (filters.analysis_status) {
      params = params.set('analysis_status', filters.analysis_status);
    }
    if (filters.user_id) {
      params = params.set('user_id', filters.user_id.toString());
    }
    if (filters.date_from) {
      params = params.set('date_from', filters.date_from);
    }
    if (filters.date_to) {
      params = params.set('date_to', filters.date_to);
    }
    if (filters.search) {
      params = params.set('search', filters.search);
    }
    if (filters.per_page) {
      params = params.set('per_page', filters.per_page.toString());
    }
    if (filters.page) {
      params = params.set('page', filters.page.toString());
    }

    return this.http.get<PaginatedEmotionalCheckins>(
      `${this.apiUrl}/admin/emotional-checkins`,
      { params }
    );
  }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(
      `${this.apiUrl}/admin/emotional-checkins/dashboard`
    );
  }

  getAdminCheckinById(id: number): Observable<{ success: boolean; data: EmotionalCheckin }> {
    return this.http.get<{ success: boolean; data: EmotionalCheckin }>(
      `${this.apiUrl}/admin/emotional-checkins/${id}`
    );
  }

  reanalyzeCheckin(id: number): Observable<{ success: boolean; message: string; data: EmotionalCheckin }> {
    return this.http.post<{ success: boolean; message: string; data: EmotionalCheckin }>(
      `${this.apiUrl}/admin/emotional-checkins/${id}/reanalyze`,
      {}
    );
  }
}
