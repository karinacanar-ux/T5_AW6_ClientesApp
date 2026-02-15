import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface Cliente {
  clienteId?: number;
  identificacion: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) { }

  listar() {
    return this.http.get<Cliente[]>(
      `${this.api}/api/clientes`,
      { withCredentials: true }
    );
  }

  crear(cliente: Cliente) {
    const { clienteId, ...dto } = cliente;
    return this.http.post<Cliente>(
      `${this.api}/api/clientes`,
      dto,
      { withCredentials: true }
    );
  }
}
