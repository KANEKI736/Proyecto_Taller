import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Tipo } from '../models/tipo.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class TipoService {

  private base = 'http://localhost:8080/api/tipos';

  constructor(private http: HttpClient) {}

  listar(filtro: string, estado: string, pagina: number): Observable<Pagina<Tipo>> {
    return this.http.get<Pagina<Tipo>>(this.base, { params: { filtro, estado, pagina } });
  }

  crear(nombre: string, conDocumento: boolean): Observable<unknown> {
    return this.http.post(this.base, { nombre, conDocumento });
  }

  modificar(codtipo: number, nombre: string, conDocumento: boolean): Observable<unknown> {
    return this.http.put(`${this.base}/${codtipo}`, { nombre, conDocumento });
  }

  baja(codtipo: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codtipo}/baja`, {});
  }

  alta(codtipo: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codtipo}/alta`, {});
  }
}
