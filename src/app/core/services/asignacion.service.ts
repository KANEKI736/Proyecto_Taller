import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AsignacionItem, TipoAsignacion } from '../models/asignacion.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class AsignacionService {

  private base = 'http://localhost:8080/api/asignaciones';

  constructor(private http: HttpClient) {}

  menus(filtro: string, pagina: number): Observable<Pagina<AsignacionItem>> {
    return this.http.get<Pagina<AsignacionItem>>(`${this.base}/menus`, { params: { filtro, pagina } });
  }

  roles(filtro: string, pagina: number): Observable<Pagina<AsignacionItem>> {
    return this.http.get<Pagina<AsignacionItem>>(`${this.base}/roles`, { params: { filtro, pagina } });
  }

  usuarios(filtro: string, pagina: number): Observable<Pagina<AsignacionItem>> {
    return this.http.get<Pagina<AsignacionItem>>(`${this.base}/usuarios`, { params: { filtro, pagina } });
  }

  procesos(codm: number, filtro: string, tipo: TipoAsignacion,
           pagina: number): Observable<Pagina<AsignacionItem>> {
    return this.http.get<Pagina<AsignacionItem>>(`${this.base}/procesos`, {
      params: { codm, filtro, tipo, pagina }
    });
  }

  cambiarProceso(codm: number, codp: number, asignado: boolean): Observable<unknown> {
    return this.http.put(`${this.base}/procesos/${codm}/${codp}`, { asignado });
  }

  menusRol(codr: number, filtro: string, tipo: TipoAsignacion,
           pagina: number): Observable<Pagina<AsignacionItem>> {
    return this.http.get<Pagina<AsignacionItem>>(`${this.base}/menus-rol`, {
      params: { codr, filtro, tipo, pagina }
    });
  }

  cambiarMenu(codr: number, codm: number, asignado: boolean): Observable<unknown> {
    return this.http.put(`${this.base}/menus-rol/${codr}/${codm}`, { asignado });
  }

  rolesUsuario(login: string, filtro: string, tipo: TipoAsignacion,
               pagina: number): Observable<Pagina<AsignacionItem>> {
    return this.http.get<Pagina<AsignacionItem>>(`${this.base}/roles-usuario`, {
      params: { login, filtro, tipo, pagina }
    });
  }

  cambiarRol(login: string, codr: number, asignado: boolean): Observable<unknown> {
    return this.http.put(`${this.base}/roles-usuario/${login}/${codr}`, { asignado });
  }
}
