import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UsuarioService {

  private base = 'http://localhost:8080/api/usuarios';

  constructor(private http: HttpClient) {}

  urlFoto(login: string): string {
    return `${this.base}/${login}/foto?t=${Date.now()}`;
  }

  cantidadTelefonos(): Observable<{ cantidad: number }> {
    return this.http.get<{ cantidad: number }>(`${this.base}/telefonos/cantidad`);
  }

  subirFoto(archivo: File): Observable<{ foto: string }> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.put<{ foto: string }>(`${this.base}/foto`, datos);
  }
}