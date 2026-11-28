import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Pagina, PersonaDetalle, PersonaFila, PersonaNueva } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class PersonaService {

  private base = 'http://localhost:8080/api/personas';

  constructor(private http: HttpClient) {}

  listar(filtro: string, tipo: string, estado: string, pagina: number): Observable<Pagina<PersonaFila>> {
    return this.http.get<Pagina<PersonaFila>>(this.base, {
      params: { filtro, tipo, estado, pagina }
    });
  }

  detalle(codper: number): Observable<PersonaDetalle> {
    return this.http.get<PersonaDetalle>(`${this.base}/${codper}`);
  }

  crear(datos: PersonaNueva): Observable<{ codper: number }> {
    return this.http.post<{ codper: number }>(this.base, datos);
  }

  modificar(codper: number, datos: PersonaNueva): Observable<unknown> {
    return this.http.put(`${this.base}/${codper}`, datos);
  }

  baja(codper: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codper}/baja`, {});
  }

  alta(codper: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codper}/alta`, {});
  }

  accesoLogin(codper: number): Observable<{ login: string }> {
    return this.http.get<{ login: string }>(`${this.base}/${codper}/acceso`);
  }

  crearAcceso(codper: number, login: string, password: string): Observable<unknown> {
    return this.http.post(`${this.base}/${codper}/acceso`, { login, password });
  }

  cambiarPassword(codper: number, password: string): Observable<unknown> {
    return this.http.put(`${this.base}/${codper}/acceso`, { password });
  }

  subirFoto(codper: number, archivo: File): Observable<{ foto: string }> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.put<{ foto: string }>(`${this.base}/${codper}/foto`, datos);
  }

  urlFoto(codper: number, version: number): string {
    return `${this.base}/${codper}/foto?v=${version}`;
  }
}