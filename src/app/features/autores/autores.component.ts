import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AutorService } from '../../core/services/autor.service';
import { AutorDetalle, AutorFila } from '../../core/models/autor.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-autores',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './autores.component.html',
  styleUrl: '../personal/personal.component.css'
})
export class AutoresComponent implements OnInit {

  aviso = '';

  filtro = '';
  estado = '1';         
  filas: AutorFila[] = [];
  pagina = 0;            
  paginas = 0;
  paginasVisibles: number[] = [];


  mostrarForm = false;
  codaEdicion: number | null = null;  
  nuevo = { nombre: '', ap: '', am: '', genero: '' };
  errorForm = '';
  guardando = false;

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  detalleVer: AutorDetalle | null = null;

  constructor(private autorService: AutorService) {}

  ngOnInit(): void {
    this.cargar();
  }

  buscar(): void {
    this.aviso = '';
    this.pagina = 0;
    this.cargar();
  }

  cargar(): void {
    this.autorService.listar(this.filtro, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;

        const inicio = Math.max(0, Math.min(this.pagina - 2, this.paginas - 5));
        const fin = Math.min(this.paginas, inicio + 5);
        this.paginasVisibles = [];
        for (let n = inicio; n < fin; n++) this.paginasVisibles.push(n);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de autores.'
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
    this.codaEdicion = null;
    this.nuevo = { nombre: '', ap: '', am: '', genero: '' };
    this.errorForm = '';
    this.mostrarForm = true;
  }

  abrirModificar(f: AutorFila): void {
    this.autorService.detalle(f.coda).subscribe({
      next: (d) => {
        this.codaEdicion = d.coda;
        this.nuevo = { nombre: d.nombre, ap: d.ap ?? '', am: d.am ?? '', genero: d.genero ?? '' };
        this.errorForm = '';
        this.mostrarForm = true;
      },
      error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos del autor.'
    });
  }

  cerrarForm(): void {
    this.mostrarForm = false;
    this.guardando = false;
  }

 guardar(): void {
  this.errorForm = '';

  const nombre = this.nuevo.nombre.trim();
  const ap = this.nuevo.ap.trim();
  const am = this.nuevo.am.trim();
  const genero = this.nuevo.genero.trim();
  
    if (this.nuevo.nombre.trim() === '') {
      this.errorForm = 'El nombre es obligatorio.';
      return;
    }
  if (ap === '' && am === '') {
    this.errorForm =
      'Debe ingresar por lo menos un apellido.';
    return;
  }
  if (genero === '') {
    this.errorForm = 'Debe seleccionar el género.';
    return;
  }
    const mensaje = this.codaEdicion === null
      ? '¿Seguro de guardar los datos del autor?'
      : '¿Seguro de modificar los datos del autor?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;

    const datos = {
      nombre: this.nuevo.nombre.trim(),
      ap: this.nuevo.ap.trim(),
      am: this.nuevo.am.trim(),
      genero: this.nuevo.genero
    };

    const peticion = this.codaEdicion === null
      ? this.autorService.crear(datos)
      : this.autorService.modificar(this.codaEdicion, datos);

    peticion.subscribe({
      next: () => {
        this.cerrarForm();
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.errorForm = err.error?.error ?? 'No se pudo guardar el autor.';
      }
    });
  }

  eliminar(f: AutorFila): void {
    this.pedirConfirmacion('Seguro de Eliminar el Autor ?', () => {
      this.autorService.baja(f.coda).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar al autor.'
      });
    });
  }

  habilitar(f: AutorFila): void {
    this.pedirConfirmacion('Seguro de habilitar el Autor ?', () => {
      this.autorService.alta(f.coda).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar al autor.'
      });
    });
  }


  ver(f: AutorFila): void {
    this.autorService.detalle(f.coda).subscribe({
      next: (d) => this.detalleVer = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos.'
    });
  }

  cerrarVer(): void {
    this.detalleVer = null;
  }

  textoGenero(genero: string | null): string {
    if (genero === 'M') return 'Masculino';
    if (genero === 'F') return 'Femenino';
    return '-';
  }

  imprimir(): void {
    const d = this.detalleVer;
    if (!d) return;

    const esc = (t: string | null | undefined) =>
      (t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const html = `
      <html><head><title>Datos del autor</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        h2 { color: #173b5e; }
        p { font-size: 14px; margin: 6px 0; }
      </style></head><body>
      <h2>Datos del autor</h2>
      <p><b>Nombre:</b> ${esc(d.nombre)}</p>
      <p><b>Ap. Paterno:</b> ${esc(d.ap) || '-'}</p>
      <p><b>Ap. Materno:</b> ${esc(d.am) || '-'}</p>
      <p><b>Género:</b> ${this.textoGenero(d.genero)}</p>
      <p><b>Estado:</b> ${d.estado === 1 ? 'Activo' : 'Baja'}</p>
      </body></html>`;

    const ventana = window.open('', '_blank', 'width=600,height=450');
    if (!ventana) {
      this.aviso = 'El navegador bloqueó la ventana de impresión. Permita las ventanas emergentes.';
      return;
    } 
    ventana.document.close();
    ventana.focus();
    setTimeout(() => ventana.print(), 300);
  }
}