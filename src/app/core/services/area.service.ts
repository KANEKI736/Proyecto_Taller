import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Area } from '../models/area.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class AreaService {

  private base = 'http://localhost:8080/api/areas';

  constructor(private http: HttpClient) {}

  listar(filtro: string, estado: string, pagina: number): Observable<Pagina<Area>> {
    return this.http.get<Pagina<Area>>(this.base, { params: { filtro, estado, pagina } });
  }

  crear(nombre: string): Observable<unknown> {
    return this.http.post(this.base, { nombre });
  }

  modificar(coda: number, nombre: string): Observable<unknown> {
    return this.http.put(`${this.base}/${coda}`, { nombre });
  }

  baja(coda: number): Observable<unknown> {
    return this.http.put(`${this.base}/${coda}/baja`, {});
  }

  alta(coda: number): Observable<unknown> {
    return this.http.put(`${this.base}/${coda}/alta`, {});
  }
}
