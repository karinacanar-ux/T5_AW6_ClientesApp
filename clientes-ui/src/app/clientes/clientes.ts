import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { ClientesService, Cliente } from '../core/services/clientes.service';
import { AuthService } from '../core/services/auth.service';

type ClienteCreateDto = Omit<Cliente, 'clienteId'>;

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './clientes.html'
})
export class ClientesComponent implements OnInit {

  clientes: Cliente[] = [];
  loading = true;
  saving = false;
  loadingLogout = false;
  errorMsg = '';

  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private srv: ClientesService,
    private auth: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      identificacion: ['', Validators.required],
      nombres: ['', Validators.required],
      apellidos: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.required],
    });

    this.cargar();
  }

  cargar(): void {
    this.errorMsg = '';
    this.loading = true;

    this.srv.listar()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (data) => (this.clientes = data ?? []),
        error: (err) => {
          console.error('GET clientes error', err);
          this.errorMsg = `Error al cargar (${err?.status ?? 'sin status'})`;
        }
      });
  }

  guardar(): void {
    this.errorMsg = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;

    const dto: ClienteCreateDto = {
      identificacion: this.form.value.identificacion,
      nombres: this.form.value.nombres,
      apellidos: this.form.value.apellidos,
      email: this.form.value.email,
      telefono: this.form.value.telefono,
    };

    this.srv.crear(dto)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (nuevo) => {
          this.clientes.unshift(nuevo);
          this.form.reset();
        },
        error: (err) => {
          console.error('POST clientes error', err);
          this.errorMsg = 'Error al guardar';
        }
      });
  }

  logout(): void {
    this.errorMsg = '';
    this.loadingLogout = true;

    this.auth.logout()
      .pipe(finalize(() => (this.loadingLogout = false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/login'),
        error: (err) => {
          console.error('LOGOUT error', err);
          this.router.navigateByUrl('/login');
        }
      });
  }
}
