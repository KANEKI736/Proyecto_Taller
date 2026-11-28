import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AsignacionService } from '../../core/services/asignacion.service';
import { AsignacionItem, TipoAsignacion } from '../../core/models/asignacion.model';

@Component({
  selector: 'app-asignar-roles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asignar-roles.component.html',
  styleUrls: ['../personal/personal.component.css', './asignar-roles.component.css']
})
export class AsignarRolesComponent implements OnInit {

  filtroUsuario = '';
  usuarios: AsignacionItem[] = [];
  paginaUsuario = 0;
  paginasUsuario = 0;
  visiblesUsuario: number[] = [];
  sel: AsignacionItem | null = null;

  filtroRol = '';
  tipo: TipoAsignacion = 'T';
  roles: AsignacionItem[] = [];
  paginaRol = 0;
  paginasRol = 0;
  visiblesRol: number[] = [];

  aviso = '';

  constructor(private service: AsignacionService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  private calcular(pagina: number, paginas: number): number[] {
    const inicio = Math.max(0, Math.min(pagina - 2, paginas - 5));
    const fin = Math.min(paginas, inicio + 5);
    const r: number[] = [];
    for (let n = inicio; n < fin; n++) r.push(n);
    return r;
  }

  buscarUsuarios(): void {
    this.paginaUsuario = 0;
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.service.usuarios(this.filtroUsuario, this.paginaUsuario).subscribe({
      next: (r) => {
        this.usuarios = r.contenido;
        this.paginasUsuario = r.paginas;
        this.paginaUsuario = r.pagina;
        this.visiblesUsuario = this.calcular(this.paginaUsuario, this.paginasUsuario);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de usuarios.'
    });
  }

  irPaginaUsuario(n: number): void {
    if (n < 0 || n >= this.paginasUsuario || n === this.paginaUsuario) return;
    this.paginaUsuario = n;
    this.cargarUsuarios();
  }

  seleccionarUsuario(u: AsignacionItem): void {
    this.sel = u;
    this.tipo = 'T';
    this.paginaRol = 0;
    this.aviso = '';
    this.cargarRoles();
  }

  buscarRoles(): void {
    this.paginaRol = 0;
    this.cargarRoles();
  }

  cargarRoles(): void {
    if (!this.sel) return;
    this.service.rolesUsuario(this.sel.codigo, this.filtroRol, this.tipo, this.paginaRol).subscribe({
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

  cambiar(r: AsignacionItem, evento: Event): void {
    if (!this.sel) return;
    const asignado = (evento.target as HTMLInputElement).checked;
    this.aviso = '';
    this.service.cambiarRol(this.sel.codigo, Number(r.codigo), asignado).subscribe({
      next: () => this.cargarRoles(),
      error: (err) => {
        this.aviso = err.error?.error ?? 'No se pudo guardar la asignación.';
        this.cargarRoles();
      }
    });
  }
}
