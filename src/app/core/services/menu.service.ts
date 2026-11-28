import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Menu } from '../models/menu.model';

@Injectable({ providedIn: 'root' })
export class MenuService {

  private url = 'http://localhost:8080/api/menus';

  constructor(private http: HttpClient) {}

  getMenus(rol: string): Observable<Menu[]> {
    return this.http.get<Menu[]>(this.url, { params: { rol } });
  }
}