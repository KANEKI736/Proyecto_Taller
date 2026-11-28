import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EjemplarService } from '../../core/services/ejemplar.service';
import { EjemplarFila, EjemplarNuevo } from '../../core/models/ejemplar.model';
import { TextoFila, TextoOpciones } from '../../core/models/texto.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-ejemplares',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './ejemplares.component.html',
  styleUrls: ['../personal/personal.component.css', './ejemplares.component.css']
})
export class EjemplaresComponent implements OnInit {

  opciones: TextoOpciones = { areas: [], editoriales: [], tipos: [], autores: [] };
  filtro = '';
  editorial = 0;
  area = 0;
  tipo = 0;
  estado = '1';
  filas: TextoFila[] = [];
  pagina = 0;
  paginas = 0;
  paginasVisibles: number[] = [];
  textoSel: TextoFila | null = null;

  estadoEj = '1';
  filasEj: EjemplarFila[] = [];
  paginaEj = 0;
  paginasEj = 0;
  paginasVisiblesEj: number[] = [];

  mostrarForm = false;
  codinvEdicion: number | null = null;
  form = this.formVacio();
  errorForm = '';
  guardando = false;

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  aviso = '';

  detalleVer: EjemplarFila | null = null;

  constructor(private ejemplarService: EjemplarService) {}

  ngOnInit(): void {
    this.ejemplarService.opciones().subscribe({
      next: (o) => this.opciones = o,
      error: () => this.aviso = 'No se pudieron cargar los areas, editoriales y tipos.'
    });
    this.cargarTextos();
  }

  private formVacio() {
    return { codinv: null as number | null };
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
    this.cargarTextos();
  }

  cargarTextos(): void {
    this.ejemplarService.listarTextos(this.filtro, this.editorial, this.area, this.tipo, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;
        this.paginasVisibles = this.calcularPaginas(this.pagina, this.paginas);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de textos.'
    });
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.paginas || n === this.pagina) return;
    this.pagina = n;
    this.cargarTextos();
  }


  seleccionarTexto(f: TextoFila): void {
    this.textoSel = f;
    this.aviso = '';
    this.estadoEj = '1';
    this.paginaEj = 0;
    this.cargarEjemplares();
  }

  limpiarSeleccion(): void {
    this.textoSel = null;
    this.filasEj = [];
    this.paginaEj = 0;
    this.paginasEj = 0;
    this.paginasVisiblesEj = [];
  }

  cambiarEstadoEj(): void {
    this.paginaEj = 0;
    this.cargarEjemplares();
  }

  cargarEjemplares(): void {
    if (!this.textoSel) return;
    this.ejemplarService.listar(this.textoSel.codt, this.estadoEj, this.paginaEj).subscribe({
      next: (r) => {
        this.filasEj = r.contenido;
        this.paginasEj = r.paginas;
        this.paginaEj = r.pagina;
        this.paginasVisiblesEj = this.calcularPaginas(this.paginaEj, this.paginasEj);
      },
      error: (err) => this.aviso = err.error?.error ?? 'No se pudo cargar la lista de ejemplares.'
    });
  }

  irPaginaEj(n: number): void {
    if (n < 0 || n >= this.paginasEj || n === this.paginaEj) return;
    this.paginaEj = n;
    this.cargarEjemplares();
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
    if (!this.textoSel) {
      this.aviso = 'Seleccione un texto de la lista superior para poder adicionar ejemplares.';
      return;
    }
    this.aviso = '';
    this.codinvEdicion = null;
    this.form = this.formVacio();
    this.errorForm = '';
    this.mostrarForm = true;
  }

  abrirModificar(f: EjemplarFila): void {
    this.codinvEdicion = f.codinv;
    this.form = { codinv: f.codinv };
    this.errorForm = '';
    this.mostrarForm = true;
  }

  cerrarForm(): void {
    this.mostrarForm = false;
    this.guardando = false;
  }

  guardar(): void {
    this.errorForm = '';

    if (this.form.codinv === null || !Number.isInteger(this.form.codinv) || this.form.codinv <= 0) {
      this.errorForm = 'El Nro. de inventario es obligatorio y debe ser un entero mayor a 0.';
      return;
    }

    const mensaje = this.codinvEdicion === null
      ? '¿Seguro de guardar los datos del ejemplar?'
      : '¿Seguro de modificar los datos del ejemplar?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    if (!this.textoSel) return;
    this.guardando = true;

    const datos: EjemplarNuevo = { codinv: this.form.codinv };
    const codt = this.textoSel.codt;

    const alError = (err: any) => {
      this.guardando = false;
      this.errorForm = err.error?.error ?? 'No se pudo guardar el ejemplar.';
    };

    if (this.codinvEdicion === null) {
      this.ejemplarService.crear(codt, datos).subscribe({
        next: () => this.terminarGuardado(),
        error: alError
      });
    } else {
      const codinv = this.codinvEdicion;
      this.ejemplarService.modificar(codt, codinv, datos).subscribe({
        next: () => this.terminarGuardado(),
        error: alError
      });
    }
  }

  private terminarGuardado(): void {
    this.cerrarForm();
    this.cargarEjemplares();
  }


  eliminar(f: EjemplarFila): void {
    if (!this.textoSel) return;
    const codt = this.textoSel.codt;
    this.pedirConfirmacion('Seguro de Eliminar el Ejemplar ?', () => {
      this.ejemplarService.baja(codt, f.codinv).subscribe({
        next: () => this.cargarEjemplares(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar el ejemplar.'
      });
    });
  }

  habilitar(f: EjemplarFila): void {
    if (!this.textoSel) return;
    const codt = this.textoSel.codt;
    this.pedirConfirmacion('Seguro de Habilitar el Ejemplar ?', () => {
      this.ejemplarService.alta(codt, f.codinv).subscribe({
        next: () => this.cargarEjemplares(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar el ejemplar.'
      });
    });
  }


  ver(f: EjemplarFila): void {
    this.detalleVer = f;
  }

  cerrarVer(): void {
    this.detalleVer = null;
  }

  imprimir(): void {
    const e = this.detalleVer;
    if (!e || !this.textoSel) return;

    const esc = (t: string | number | null | undefined) =>
      String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const html = `
      <html><head><title>Datos del ejemplar</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        h2 { color: #173b5e; }
        p { font-size: 14px; margin: 6px 0; }
      </style></head><body>
      <h2>Datos del ejemplar</h2>
      <p><b>Texto:</b> ${esc(this.textoSel.titulo)}</p>
      <p><b>Nro. de inventario:</b> ${esc(e.codinv)}</p>
      <p><b>Disponible:</b> ${e.disponible === 1 ? 'Libre' : 'Ocupado'}</p>
      <p><b>Estado:</b> ${e.estado === 1 ? 'Activo' : 'Baja'}</p>
      </body></html>`;

    const ventana = window.open('', '_blank', 'width=600,height=420');
    if (!ventana) {
      this.aviso = 'El navegador bloqueó la ventana de impresión. Permita las ventanas emergentes.';
      return;
    }
    ventana.document.write(html);
    ventana.document.close();
    ventana.focus();
    setTimeout(() => ventana.print(), 300);
  }
}
