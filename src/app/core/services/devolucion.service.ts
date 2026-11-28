import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DevolucionDetalle, DevolucionFila, DevolucionGuardar } from '../models/devolucion.model';
import { PrestamoDetalle, PrestamoFila } from '../models/prestamo.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class DevolucionService {

  private base = 'http://localhost:8080/api/devoluciones';

  constructor(private http: HttpClient) {}

  listarPrestamos(finicio: string, ffin: string, filtro: string, nroprestamo: string,
                  tipo: string, estado: string, pagina: number): Observable<Pagina<PrestamoFila>> {
    return this.http.get<Pagina<PrestamoFila>>(`${this.base}/prestamos`, {
      params: { finicio, ffin, filtro, nroprestamo, tipo, estado, pagina }
    });
  }

  detallePrestamo(codp: number): Observable<PrestamoDetalle> {
    return this.http.get<PrestamoDetalle>(`${this.base}/prestamos/${codp}/detalle`);
  }

  guardar(datos: DevolucionGuardar): Observable<{ codd: number }> {
    return this.http.post<{ codd: number }>(this.base, datos);
  }

  listarDevoluciones(finicio: string, ffin: string, filtro: string,
                     estado: string, pagina: number): Observable<Pagina<DevolucionFila>> {
    return this.http.get<Pagina<DevolucionFila>>(this.base, {
      params: { finicio, ffin, filtro, estado, pagina }
    });
  }

  detalleDevolucion(codd: number): Observable<DevolucionDetalle> {
    return this.http.get<DevolucionDetalle>(`${this.base}/${codd}/detalle`);
  }

  anular(codd: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codd}/anular`, {});
  }
}
