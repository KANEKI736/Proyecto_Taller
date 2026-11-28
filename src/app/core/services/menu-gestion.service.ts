import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MenuFila } from '../models/menu-gestion.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class MenuGestionService {

  private base = 'http://localhost:8080/api/menus/gestion';

  constructor(private http: HttpClient) {}

  listar(filtro: string, estado: string, pagina: number): Observable<Pagina<MenuFila>> {
    return this.http.get<Pagina<MenuFila>>(this.base, { params: { filtro, estado, pagina } });
  }

  crear(nombre: string): Observable<unknown> {
    return this.http.post(this.base, { nombre });
  }

  modificar(codm: number, nombre: string): Observable<unknown> {
    return this.http.put(`${this.base}/${codm}`, { nombre });
  }

  baja(codm: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codm}/baja`, {});
  }

  alta(codm: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codm}/alta`, {});
  }
}
