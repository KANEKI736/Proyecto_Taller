import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RolGestionService } from '../../core/services/rol-gestion.service';
import { RolFila } from '../../core/models/rol-gestion.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './roles.component.html',
  styleUrls: ['../personal/personal.component.css', './roles.component.css']
})
export class RolesComponent implements OnInit {

  filtro = '';
  estado = '1';
  filas: RolFila[] = [];
  pagina = 0;
  paginas = 0;
  paginasVisibles: number[] = [];

  mostrarForm = false;
  idEdicion: number | null = null;
  nombre = '';
  errorForm = '';
  guardando = false;

  aviso = '';

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  constructor(private rolService: RolGestionService) {}

  ngOnInit(): void {
    this.cargar();
  }

  private calcularPaginas(pagina: number, paginas: number): number[] {
    const inicio = Math.max(0, Math.min(pagina - 2, paginas - 5));
    const fin = Math.min(paginas, inicio + 5);
    const resultado: number[] = [];
    for (let n = inicio; n < fin; n++) resultado.push(n);
    return resultado;
  }

  buscar(): void {
    this.pagina = 0;
    this.aviso = '';
    this.cargar();
  }

  cargar(): void {
    this.rolService.listar(this.filtro, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;
        this.paginasVisibles = this.calcularPaginas(this.pagina, this.paginas);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de roles.'
    });
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.paginas || n === this.pagina) return;
    this.pagina = n;
    this.cargar();
  }

  pedirConfirmacion(mensaje: string, accion: () => void): void {
    this.confirmMensaje = mensaje;
    this.confirmAccion = accion;
  }

  ejecutarConfirmacion(): void {
    const accion = this.confirmAccion;
    this.cancelarConfirmacion();
    if (accion) accion();
  }

  cancelarConfirmacion(): void {
    this.confirmMensaje = null;
    this.confirmAccion = null;
  }

  abrirNuevo(): void {
    this.idEdicion = null;
    this.nombre = '';
    this.errorForm = '';
    this.mostrarForm = true;
  }

  abrirModificar(item: RolFila): void {
    this.idEdicion = item.codr;
    this.nombre = item.nombre;
    this.errorForm = '';
    this.mostrarForm = true;
  }

  cerrarForm(): void {
    this.mostrarForm = false;
    this.guardando = false;
  }

  guardar(): void {
    this.errorForm = '';
    if (this.nombre.trim() === '') {
      this.errorForm = 'El nombre del rol es obligatorio.';
      return;
    }

    const mensaje = this.idEdicion === null
      ? '¿Seguro de guardar el rol?'
      : '¿Seguro de modificar el rol?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;
    const nombre = this.nombre.trim();

    const peticion = this.idEdicion === null
      ? this.rolService.crear(nombre)
      : this.rolService.modificar(this.idEdicion, nombre);

    peticion.subscribe({
      next: () => {
        this.cerrarForm();
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.errorForm = err.error?.error ?? 'No se pudo guardar el rol.';
      }
    });
  }

  eliminar(item: RolFila): void {
    this.aviso = '';
    this.pedirConfirmacion('¿Seguro de eliminar el rol?', () => {
      this.rolService.baja(item.codr).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar el rol.'
      });
    });
  }

  habilitar(item: RolFila): void {
    this.aviso = '';
    this.pedirConfirmacion('¿Seguro de habilitar el rol?', () => {
      this.rolService.alta(item.codr).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar el rol.'
      });
    });
  }
}
