import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MenuGestionService } from '../../core/services/menu-gestion.service';
import { MenuFila } from '../../core/models/menu-gestion.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-menus',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './menus.component.html',
  styleUrls: ['../personal/personal.component.css', './menus.component.css']
})
export class MenusComponent implements OnInit {

  filtro = '';
  estado = '1';
  filas: MenuFila[] = [];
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

  constructor(private menuService: MenuGestionService) {}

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
    this.menuService.listar(this.filtro, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;
        this.paginasVisibles = this.calcularPaginas(this.pagina, this.paginas);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de menús.'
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

  abrirModificar(item: MenuFila): void {
    this.idEdicion = item.codm;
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
      this.errorForm = 'El nombre del menú es obligatorio.';
      return;
    }

    const mensaje = this.idEdicion === null
      ? '¿Seguro de guardar el menú?'
      : '¿Seguro de modificar el menú?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;
    const nombre = this.nombre.trim();

    const peticion = this.idEdicion === null
      ? this.menuService.crear(nombre)
      : this.menuService.modificar(this.idEdicion, nombre);

    peticion.subscribe({
      next: () => {
        this.cerrarForm();
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.errorForm = err.error?.error ?? 'No se pudo guardar el menú.';
      }
    });
  }

  eliminar(item: MenuFila): void {
    this.aviso = '';
    this.pedirConfirmacion('¿Seguro de eliminar el menú?', () => {
      this.menuService.baja(item.codm).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar el menú.'
      });
    });
  }

  habilitar(item: MenuFila): void {
    this.aviso = '';
    this.pedirConfirmacion('¿Seguro de habilitar el menú?', () => {
      this.menuService.alta(item.codm).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar el menú.'
      });
    });
  }
}
