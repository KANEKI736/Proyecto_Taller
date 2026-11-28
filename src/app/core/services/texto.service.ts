import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TextoDetalle, TextoFila, TextoNuevo, TextoOpciones } from '../models/texto.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class TextoService {

  private base = 'http://localhost:8080/api/textos';

  constructor(private http: HttpClient) {}

  listar(filtro: string, editorial: number, area: number, tipo: number,
         estado: string, pagina: number): Observable<Pagina<TextoFila>> {
    return this.http.get<Pagina<TextoFila>>(this.base, {
      params: { filtro, editorial, area, tipo, estado, pagina }
    });
  }

  opciones(): Observable<TextoOpciones> {
    return this.http.get<TextoOpciones>(`${this.base}/opciones`);
  }

  detalle(codt: number): Observable<TextoDetalle> {
    return this.http.get<TextoDetalle>(`${this.base}/${codt}`);
  }

  crear(datos: TextoNuevo): Observable<{ codt: number }> {
    return this.http.post<{ codt: number }>(this.base, datos);
  }

  modificar(codt: number, datos: TextoNuevo): Observable<unknown> {
    return this.http.put(`${this.base}/${codt}`, datos);
  }

  baja(codt: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codt}/baja`, {});
  }

  alta(codt: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codt}/alta`, {});
  }

  subirDocumento(codt: number, archivo: File): Observable<{ docum: string }> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.put<{ docum: string }>(`${this.base}/${codt}/documento`, datos);
  }

  urlDocumento(codt: number): string {
    return `${this.base}/${codt}/documento`;
  }
}