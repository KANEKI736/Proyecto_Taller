import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { PrestamoDetalle, PrestamoFila, PrestamoNuevo, PrestamoOpciones } from '../models/prestamo.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class PrestamoService {

  private base = 'http://localhost:8080/api/prestamos';

  constructor(private http: HttpClient) {}

  listar(finicio: string, ffin: string, filtro: string, estado: string,
         pagina: number): Observable<Pagina<PrestamoFila>> {
    return this.http.get<Pagina<PrestamoFila>>(this.base, {
      params: { finicio, ffin, filtro, estado, pagina }
    });
  }

  opciones(): Observable<PrestamoOpciones> {
    return this.http.get<PrestamoOpciones>(`${this.base}/opciones`);
  }

  detalle(codp: number): Observable<PrestamoDetalle> {
    return this.http.get<PrestamoDetalle>(`${this.base}/${codp}/detalle`);
  }

  crear(datos: PrestamoNuevo): Observable<{ codp: number }> {
    return this.http.post<{ codp: number }>(this.base, datos);
  }

  baja(codp: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codp}/baja`, {});
  }
}
