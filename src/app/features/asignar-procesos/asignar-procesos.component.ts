import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AsignacionService } from '../../core/services/asignacion.service';
import { AsignacionItem, TipoAsignacion } from '../../core/models/asignacion.model';

@Component({
  selector: 'app-asignar-procesos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asignar-procesos.component.html',
  styleUrls: ['../personal/personal.component.css', './asignar-procesos.component.css']
})
export class AsignarProcesosComponent implements OnInit {

  filtroMenu = '';
  menus: AsignacionItem[] = [];
  paginaMenu = 0;
  paginasMenu = 0;
  visiblesMenu: number[] = [];
  sel: AsignacionItem | null = null;

  filtroProc = '';
  tipo: TipoAsignacion = 'T';
  procesos: AsignacionItem[] = [];
  paginaProc = 0;
  paginasProc = 0;
  visiblesProc: number[] = [];

  aviso = '';

  constructor(private service: AsignacionService) {}

  ngOnInit(): void {
    this.cargarMenus();
  }

  private calcular(pagina: number, paginas: number): number[] {
    const inicio = Math.max(0, Math.min(pagina - 2, paginas - 5));
    const fin = Math.min(paginas, inicio + 5);
    const r: number[] = [];
    for (let n = inicio; n < fin; n++) r.push(n);
    return r;
  }

  buscarMenus(): void {
    this.paginaMenu = 0;
    this.cargarMenus();
  }

  cargarMenus(): void {
    this.service.menus(this.filtroMenu, this.paginaMenu).subscribe({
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

  seleccionarMenu(m: AsignacionItem): void {
    this.sel = m;
    this.tipo = 'T';
    this.paginaProc = 0;
    this.aviso = '';
    this.cargarProcesos();
  }

  buscarProcesos(): void {
    this.paginaProc = 0;
    this.cargarProcesos();
  }

  cargarProcesos(): void {
    if (!this.sel) return;
    this.service.procesos(Number(this.sel.codigo), this.filtroProc, this.tipo, this.paginaProc).subscribe({
      next: (r) => {
        this.procesos = r.contenido;
        this.paginasProc = r.paginas;
        this.paginaProc = r.pagina;
        this.visiblesProc = this.calcular(this.paginaProc, this.paginasProc);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de procesos.'
    });
  }

  irPaginaProc(n: number): void {
    if (n < 0 || n >= this.paginasProc || n === this.paginaProc) return;
    this.paginaProc = n;
    this.cargarProcesos();
  }

  cambiar(p: AsignacionItem, evento: Event): void {
    if (!this.sel) return;
    const asignado = (evento.target as HTMLInputElement).checked;
    this.aviso = '';
    this.service.cambiarProceso(Number(this.sel.codigo), Number(p.codigo), asignado).subscribe({
      next: () => this.cargarProcesos(),
      error: (err) => {
        this.aviso = err.error?.error ?? 'No se pudo guardar la asignación.';
        this.cargarProcesos();
      }
    });
  }
}
