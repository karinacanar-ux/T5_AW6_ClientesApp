import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {
  loading = false;
  errorMsg = '';
  form: ReturnType<FormBuilder['group']>;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['admin@demo.com', [Validators.required, Validators.email]],
      password: ['Admin123!', [Validators.required]],
      rememberMe: [true]
    });
  }

  submit(): void {
    if (this.loading) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    const { email, password, rememberMe } = this.form.value as {
      email: string;
      password: string;
      rememberMe: boolean;
    };

    this.auth.login(email, password, rememberMe).subscribe({
      next: (res: any) => {
        console.log('[LOGIN] status:', res?.status);
        this.loading = false;
        this.router.navigateByUrl('/clientes');
      },
      error: (err: any) => {
        console.error('[LOGIN] error:', err);
        this.loading = false;

        this.errorMsg =
          err?.status === 0 ? 'No hay conexión con la API / CORS' :
            err?.status === 401 ? 'Credenciales inválidas' :
              'Error al iniciar sesión';
      }
    });
  }
}
