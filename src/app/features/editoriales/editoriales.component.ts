import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EditorialService } from '../../core/services/editorial.service';
import { Editorial } from '../../core/models/editorial.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

 
@Component({
  selector: 'app-editoriales',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './editoriales.component.html',
   
  styleUrls: ['../personal/personal.component.css', './editoriales.component.css']
})
export class EditorialesComponent implements OnInit {

  aviso = '';

 
  filtro = '';
  estado = '1';        
  filas: Editorial[] = [];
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

  constructor(private editorialService: EditorialService) {}

  ngOnInit(): void {
    this.cargar();
  }

  
  buscar(): void {
    this.aviso = '';
    this.pagina = 0;
    this.cargar();
  }

  cargar(): void {
    this.editorialService.listar(this.filtro, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;

     
        const inicio = Math.max(0, Math.min(this.pagina - 2, this.paginas - 5));
        const fin = Math.min(this.paginas, inicio + 5);
        this.paginasVisibles = [];
        for (let n = inicio; n < fin; n++) this.paginasVisibles.push(n);
      },
      error: () => this.aviso = 'No se pudo cargar la lista.'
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

  
  abrirModificar(item: Editorial): void {
    this.idEdicion = item.code;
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
      ? '¿Seguro de guardar la editorial?'
      : '¿Seguro de modificar la editorial?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;

    const peticion = this.idEdicion === null
      ? this.editorialService.crear(this.nombre.trim())
      : this.editorialService.modificar(this.idEdicion, this.nombre.trim());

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

  

  eliminar(item: Editorial): void {
    this.pedirConfirmacion('¿Seguro de eliminar la editorial?', () => {
      this.editorialService.baja(item.code).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar.'
      });
    });
  }

  habilitar(item: Editorial): void {
    this.pedirConfirmacion('¿Seguro de habilitar la editorial?', () => {
      this.editorialService.alta(item.code).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar.'
      });
    });
  }
}
