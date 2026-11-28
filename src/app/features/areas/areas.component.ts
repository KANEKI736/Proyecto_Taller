import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AreaService } from '../../core/services/area.service';
import { Area } from '../../core/models/area.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-areas',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './areas.component.html',

  styleUrls: ['../personal/personal.component.css', './areas.component.css']
})
export class AreasComponent implements OnInit {

  aviso = '';

 
  filtro = '';
  estado = '1';          
  filas: Area[] = [];
  pagina = 0;             
  paginas = 0;
  paginasVisibles: number[] = [];

  
  mostrarForm = false;
  idEdicion: number | null = null;    
  nombre = '';
  errorForm = '';
  guardando = false;

  
  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  constructor(private areaService: AreaService) {}

  ngOnInit(): void {
    this.cargar();
  }

  

  
  buscar(): void {
    this.aviso = '';
    this.pagina = 0;
    this.cargar();
  }

  cargar(): void {
    this.areaService.listar(this.filtro, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;

         
        const inicio = Math.max(0, Math.min(this.pagina - 2, this.paginas - 5));
        const fin = Math.min(this.paginas, inicio + 5);
        this.paginasVisibles = [];
        for (let n = inicio; n < fin; n++) this.paginasVisibles.push(n);
      },
       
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

  
  abrirModificar(item: Area): void {
    this.idEdicion = item.coda;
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
      this.errorForm = 'El nombre es obligatorio.';
      return;
    }

    const mensaje = this.idEdicion === null
      ? '¿Seguro de guardar el área?'
      : '¿Seguro de modificar el área?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;

    const peticion = this.idEdicion === null
      ? this.areaService.crear(this.nombre.trim())
      : this.areaService.modificar(this.idEdicion, this.nombre.trim());

    peticion.subscribe({
      next: () => {
        this.cerrarForm();
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.errorForm = err.error?.error ?? 'No se pudo guardar.';
      }
    });
  }

  

  eliminar(item: Area): void {
    this.pedirConfirmacion('¿Seguro de eliminar el área?', () => {
      this.areaService.baja(item.coda).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar.'
      });
    });
  }

  habilitar(item: Area): void {
    this.pedirConfirmacion('¿Seguro de habilitar el área?', () => {
      this.areaService.alta(item.coda).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar.'
      });
    });
  }
}
