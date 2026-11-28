import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { RolFila } from '../models/rol-gestion.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class RolGestionService {

  private base = 'http://localhost:8080/api/roles/gestion';

  constructor(private http: HttpClient) {}

  listar(filtro: string, estado: string, pagina: number): Observable<Pagina<RolFila>> {
    return this.http.get<Pagina<RolFila>>(this.base, { params: { filtro, estado, pagina } });
  }

  crear(nombre: string): Observable<unknown> {
    return this.http.post(this.base, { nombre });
  }

  modificar(codr: number, nombre: string): Observable<unknown> {
    return this.http.put(`${this.base}/${codr}`, { nombre });
  }

  baja(codr: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codr}/baja`, {});
  }

  alta(codr: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codr}/alta`, {});
  }
}
