import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginResponse {
  message: string; // "OK"
}

export interface MeResponse {
  user: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = environment.apiUrl; // https://localhost:7037

  constructor(private http: HttpClient) { }

  login(email: string, password: string, rememberMe: boolean): Observable<HttpResponse<LoginResponse>> {
    return this.http.post<LoginResponse>(
      `${this.api}/api/auth/login`,
      { email, password, rememberMe },
      { withCredentials: true, observe: 'response' }
    );
  }

  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(
      `${this.api}/api/auth/me`,
      { withCredentials: true }
    );
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.api}/api/auth/logout`,
      {},
      { withCredentials: true }
    );
  }
}
