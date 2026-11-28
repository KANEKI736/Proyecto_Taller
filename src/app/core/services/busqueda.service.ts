import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { BusquedaFila } from '../models/busqueda.model';
import { TextoOpciones } from '../models/texto.model';
import { Pagina } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class BusquedaService {

  private base = 'http://localhost:8080/api/busqueda';

  constructor(private http: HttpClient) {}

  listar(titulo: string, autor: string, area: number, editorial: number,
         tipo: number, pagina: number): Observable<Pagina<BusquedaFila>> {
    return this.http.get<Pagina<BusquedaFila>>(this.base, {
      params: { titulo, autor, area, editorial, tipo, pagina }
    });
  }

  opciones(): Observable<TextoOpciones> {
    return this.http.get<TextoOpciones>(`${this.base}/opciones`);
  }

  urlDocumento(codt: number): string {
    return `http://localhost:8080/api/textos/${codt}/documento`;
  }
}
