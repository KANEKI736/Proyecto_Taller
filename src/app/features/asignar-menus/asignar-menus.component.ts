import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AsignacionService } from '../../core/services/asignacion.service';
import { AsignacionItem, TipoAsignacion } from '../../core/models/asignacion.model';

@Component({
  selector: 'app-asignar-menus',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asignar-menus.component.html',
  styleUrls: ['../personal/personal.component.css', './asignar-menus.component.css']
})
export class AsignarMenusComponent implements OnInit {

  filtroRol = '';
  roles: AsignacionItem[] = [];
  paginaRol = 0;
  paginasRol = 0;
  visiblesRol: number[] = [];
  sel: AsignacionItem | null = null;

  filtroMenu = '';
  tipo: TipoAsignacion = 'T';
  menus: AsignacionItem[] = [];
  paginaMenu = 0;
  paginasMenu = 0;
  visiblesMenu: number[] = [];

  aviso = '';

  constructor(private service: AsignacionService) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  private calcular(pagina: number, paginas: number): number[] {
    const inicio = Math.max(0, Math.min(pagina - 2, paginas - 5));
    const fin = Math.min(paginas, inicio + 5);
    const r: number[] = [];
    for (let n = inicio; n < fin; n++) r.push(n);
    return r;
  }

  buscarRoles(): void {
    this.paginaRol = 0;
    this.cargarRoles();
  }

  cargarRoles(): void {
    this.service.roles(this.filtroRol, this.paginaRol).subscribe({
      next: (r) => {
        this.roles = r.contenido;
        this.paginasRol = r.paginas;
        this.paginaRol = r.pagina;
        this.visiblesRol = this.calcular(this.paginaRol, this.paginasRol);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de roles.'
    });
  }

  irPaginaRol(n: number): void {
    if (n < 0 || n >= this.paginasRol || n === this.paginaRol) return;
    this.paginaRol = n;
    this.cargarRoles();
  }

  seleccionarRol(r: AsignacionItem): void {
    this.sel = r;
    this.tipo = 'T';
    this.paginaMenu = 0;
    this.aviso = '';
    this.cargarMenus();
  }

  buscarMenus(): void {
    this.paginaMenu = 0;
    this.cargarMenus();
  }

  cargarMenus(): void {
    if (!this.sel) return;
    this.service.menusRol(Number(this.sel.codigo), this.filtroMenu, this.tipo, this.paginaMenu).subscribe({
      next: (r) => {
        this.menus = r.contenido;
        this.paginasMenu = r.paginas;
        this.paginaMenu = r.pagina;
        this.visiblesMenu = this.calcular(this.paginaMenu, this.paginasMenu);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de menús.'
    });
  }

  irPaginaMenu(n: number): void {
    if (n < 0 || n >= this.paginasMenu || n === this.paginaMenu) return;
    this.paginaMenu = n;
    this.cargarMenus();
  }

  cambiar(m: AsignacionItem, evento: Event): void {
    if (!this.sel) return;
    const asignado = (evento.target as HTMLInputElement).checked;
    this.aviso = '';
    this.service.cambiarMenu(Number(this.sel.codigo), Number(m.codigo), asignado).subscribe({
      next: () => this.cargarMenus(),
      error: (err) => {
        this.aviso = err.error?.error ?? 'No se pudo guardar la asignación.';
        this.cargarMenus();
      }
    });
  }
}
