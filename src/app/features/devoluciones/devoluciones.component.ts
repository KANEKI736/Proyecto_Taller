import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DevolucionService } from '../../core/services/devolucion.service';
import { DevolucionGuardar } from '../../core/models/devolucion.model';
import { PrestamoDetalle, PrestamoFila } from '../../core/models/prestamo.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

 
@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './devoluciones.component.html',
  styleUrls: ['../personal/personal.component.css', './devoluciones.component.css']
})
export class DevolucionesComponent implements OnInit {

  finicio = '';
  ffin = '';
  filtro = '';            
  nroprestamo = '';      
  tipo = 'P';           
  estado = '1';

  filas: PrestamoFila[] = [];
  pagina = 0;
  paginas = 0;
  paginasVisibles: number[] = [];
  prestamoSel: PrestamoFila | null = null;
  detalle: PrestamoDetalle | null = null;

  marcados: number[] = [];     

  aviso = '';
  guardando = false;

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
    this.devolucionService.listarPrestamos(
      this.finicio, this.ffin, this.filtro, this.nroprestamo, this.tipo, this.estado, this.pagina
    ).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;
        this.paginasVisibles = this.calcularPaginas(this.pagina, this.paginas);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de préstamos.'
    });
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.paginas || n === this.pagina) return;
    this.pagina = n;
    this.cargar();
  }

   

  seleccionarPrestamo(f: PrestamoFila): void {
    this.prestamoSel = f;
    this.aviso = '';
    this.marcados = [];
    this.detalle = null;
    this.devolucionService.detallePrestamo(f.codp).subscribe({
      next: (d) => this.detalle = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudo cargar el detalle del préstamo.'
    });
  }

  limpiarSeleccion(): void {
    this.prestamoSel = null;
    this.detalle = null;
    this.marcados = [];
  }

  
  toggle(codinv: number, evento: Event): void {
    const marcado = (evento.target as HTMLInputElement).checked;
    if (marcado && !this.marcados.includes(codinv)) {
      this.marcados.push(codinv);
    } else if (!marcado) {
      this.marcados = this.marcados.filter(c => c !== codinv);
    }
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

  

  guardar(): void {
    this.aviso = '';

    if (!this.prestamoSel) {
      this.aviso = 'Seleccione un préstamo de la lista superior.';
      return;
    }
    if (this.marcados.length === 0) {
      this.aviso = 'Marque con un [Click] al menos un ejemplar para devolver.';
      return;
    }

    this.pedirConfirmacion('¿Seguro de guardar la devolución?', () => {
      this.guardando = true;
      const datos: DevolucionGuardar = {
        codp: this.prestamoSel!.codp,
        codinv: [...this.marcados]
      };
      this.devolucionService.guardar(datos).subscribe({
        next: () => {
          this.guardando = false;
          this.aviso = 'Devolución guardada correctamente.';
          this.limpiarSeleccion();
          this.cargar();
        },
        error: (err) => {
          this.guardando = false;
          this.aviso = err.error?.error ?? 'No se pudo guardar la devolución.';
        }
      });
    });
  }
}
