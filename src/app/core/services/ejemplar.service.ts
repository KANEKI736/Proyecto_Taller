import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { EjemplarFila, EjemplarNuevo } from '../models/ejemplar.model';
import { TextoFila, TextoOpciones } from '../models/texto.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class EjemplarService {

  private base = 'http://localhost:8080/api/ejemplares';

  constructor(private http: HttpClient) {}

  listarTextos(filtro: string, editorial: number, area: number, tipo: number,
               estado: string, pagina: number): Observable<Pagina<TextoFila>> {
    return this.http.get<Pagina<TextoFila>>(`${this.base}/textos`, {
      params: { filtro, editorial, area, tipo, estado, pagina }
    });
  }

  opciones(): Observable<TextoOpciones> {
    return this.http.get<TextoOpciones>(`${this.base}/opciones`);
  }

  listar(codt: number, estado: string, pagina: number): Observable<Pagina<EjemplarFila>> {
    return this.http.get<Pagina<EjemplarFila>>(this.base, {
      params: { codt, estado, pagina }
    });
  }

  crear(codt: number, datos: EjemplarNuevo): Observable<unknown> {
    return this.http.post(`${this.base}/${codt}`, datos);
  }

  modificar(codt: number, codinv: number, datos: EjemplarNuevo): Observable<unknown> {
    return this.http.put(`${this.base}/${codt}/${codinv}`, datos);
  }

  baja(codt: number, codinv: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codt}/${codinv}/baja`, {});
  }

  alta(codt: number, codinv: number): Observable<unknown> {
    return this.http.put(`${this.base}/${codt}/${codinv}/alta`, {});
  }
}
