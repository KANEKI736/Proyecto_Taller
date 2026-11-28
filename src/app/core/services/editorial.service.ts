import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Editorial } from '../models/editorial.model';
import { Pagina } from '../models/persona.model';


@Injectable({ providedIn: 'root' })
export class EditorialService {

  private base = 'http://localhost:8080/api/editoriales';

  constructor(private http: HttpClient) {}

  
  listar(filtro: string, estado: string, pagina: number): Observable<Pagina<Editorial>> {
    return this.http.get<Pagina<Editorial>>(this.base, { params: { filtro, estado, pagina } });
  }

  crear(nombre: string): Observable<unknown> {
    return this.http.post(this.base, { nombre });
  }

  modificar(code: number, nombre: string): Observable<unknown> {
    return this.http.put(`${this.base}/${code}`, { nombre });
  }

  baja(code: number): Observable<unknown> {
    return this.http.put(`${this.base}/${code}/baja`, {});
  }

  alta(code: number): Observable<unknown> {
    return this.http.put(`${this.base}/${code}/alta`, {});
  }
}
