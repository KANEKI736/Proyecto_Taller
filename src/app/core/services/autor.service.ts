import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AutorDetalle, AutorFila, AutorNuevo } from '../models/autor.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class AutorService {

  private base = 'http://localhost:8080/api/autores';

  constructor(private http: HttpClient) {}

  listar(filtro: string, estado: string, pagina: number): Observable<Pagina<AutorFila>> {
    return this.http.get<Pagina<AutorFila>>(this.base, { params: { filtro, estado, pagina } });
  }

  detalle(coda: number): Observable<AutorDetalle> {
    return this.http.get<AutorDetalle>(`${this.base}/${coda}`);
  }

  crear(datos: AutorNuevo): Observable<unknown> {
    return this.http.post(this.base, datos);
  }

  modificar(coda: number, datos: AutorNuevo): Observable<unknown> {
    return this.http.put(`${this.base}/${coda}`, datos);
  }

  baja(coda: number): Observable<unknown> {
    return this.http.put(`${this.base}/${coda}/baja`, {});
  }

  alta(coda: number): Observable<unknown> {
    return this.http.put(`${this.base}/${coda}/alta`, {});
  }
}
