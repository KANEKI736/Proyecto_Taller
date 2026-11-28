import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DevolucionService } from '../../core/services/devolucion.service';
import { DevolucionDetalle, DevolucionFila } from '../../core/models/devolucion.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-anulacion-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './anulacion-devoluciones.component.html',
  styleUrls: ['../personal/personal.component.css', './anulacion-devoluciones.component.css']
})
export class AnulacionDevolucionesComponent implements OnInit {

  finicio = '';
  ffin = '';
  filtro = '';
  estado = '1';

  filas: DevolucionFila[] = [];
  pagina = 0;
  paginas = 0;
  paginasVisibles: number[] = [];
  sel: DevolucionFila | null = null;
  detalle: DevolucionDetalle | null = null;

  aviso = '';

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  constructor(private devolucionService: DevolucionService) {}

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
    this.limpiarSeleccion();
    this.cargar();
  }

  cargar(): void {
    this.devolucionService.listarDevoluciones(
      this.finicio, this.ffin, this.filtro, this.estado, this.pagina
    ).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;
        this.paginasVisibles = this.calcularPaginas(this.pagina, this.paginas);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de devoluciones.'
    });
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.paginas || n === this.pagina) return;
    this.pagina = n;
    this.cargar();
  }


  seleccionar(f: DevolucionFila): void {
    this.sel = f;
    this.aviso = '';
    this.detalle = null;
    this.devolucionService.detalleDevolucion(f.codd).subscribe({
      next: (d) => this.detalle = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudo cargar el detalle de la devolución.'
    });
  }

  limpiarSeleccion(): void {
    this.sel = null;
    this.detalle = null;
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


  anular(f: DevolucionFila): void {
    this.aviso = '';
    this.pedirConfirmacion('Seguro de Anular la Devolución ?', () => {
      this.devolucionService.anular(f.codd).subscribe({
        next: () => {
          this.aviso = 'Devolución anulada: los ejemplares quedan pendientes por devolver.';
          if (this.sel?.codd === f.codd) this.limpiarSeleccion();
          this.cargar();
        },
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo anular la devolución.'
      });
    });
  }
}
