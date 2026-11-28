import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TextoService } from '../../core/services/texto.service';
import { OpcionTipo, TextoDetalle, TextoFila, TextoNuevo, TextoOpciones } from '../../core/models/texto.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-textos',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './textos.component.html',
  styleUrls: ['../personal/personal.component.css', './textos.component.css']
})
export class TextosComponent implements OnInit {

  aviso = '';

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

  mostrarForm = false;
  codtEdicion: number | null = null;
  form = this.formVacio();
  autoresSel: (number | null)[] = [];
  archivoDoc: File | null = null;
  nombreDoc = '';
  docActual: string | null = null;
  tipoOriginal: number | null = null;
  errorForm = '';
  guardando = false;

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  detalleVer: TextoDetalle | null = null;

  constructor(private textoService: TextoService) {}

  ngOnInit(): void {
    this.textoService.opciones().subscribe({
      next: (o) => this.opciones = o,
      error: () => this.aviso = 'No se pudieron cargar las áreas, editoriales, tipos y autores.'
    });
    this.cargar();
  }

  get tipoSeleccionado(): OpcionTipo | undefined {
    return this.opciones.tipos.find(t => t.codigo === this.form.codtipo);
  }


  buscar(): void {
    this.aviso = '';
    this.pagina = 0;
    this.cargar();
  }

  cargar(): void {
    this.textoService.listar(this.filtro, this.editorial, this.area, this.tipo, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.pagina = r.pagina;

        const inicio = Math.max(0, Math.min(this.pagina - 2, this.paginas - 5));
        const fin = Math.min(this.paginas, inicio + 5);
        this.paginasVisibles = [];
        for (let n = inicio; n < fin; n++) this.paginasVisibles.push(n);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de textos.'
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


  private formVacio() {
    return {
      titulo: '',
      isbn: '',
      edicion: null as number | null,
      fechaPub: '',
      resumen: '',
      coda: null as number | null,
      code: null as number | null,
      codtipo: null as number | null
    };
  }

  abrirNuevo(): void {
    this.codtEdicion = null;
    this.form = this.formVacio();
    this.autoresSel = [];
    this.archivoDoc = null;
    this.nombreDoc = '';
    this.docActual = null;
    this.tipoOriginal = null;
    this.errorForm = '';
    this.mostrarForm = true;
  }

  abrirModificar(f: TextoFila): void {
    this.textoService.detalle(f.codt).subscribe({
      next: (d) => {
        this.codtEdicion = d.codt;
        this.form = {
          titulo: d.titulo,
          isbn: d.isbn ?? '',
          edicion: d.edicion,
          fechaPub: d.fechaPub ?? '',
          resumen: d.resumen ?? '',
          coda: d.coda,
          code: d.code,
          codtipo: d.codtipo
        };
        this.autoresSel = d.autores.map(a => a.codigo);
        this.archivoDoc = null;
        this.nombreDoc = '';
        this.docActual = d.docum;
        this.tipoOriginal = d.codtipo;
        this.errorForm = '';
        this.mostrarForm = true;
      },
      error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos del texto.'
    });
  }

  cerrarForm(): void {
    this.mostrarForm = false;
    this.guardando = false;
  }

  agregarAutor(): void {
    this.autoresSel.push(null);
  }

  quitarAutor(indice: number): void {
    this.autoresSel.splice(indice, 1);
  }

  porIndice(indice: number): number {
    return indice;
  }

  elegirDocumento(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (archivo) {
      this.archivoDoc = archivo;
      this.nombreDoc = archivo.name;
    }
  }

  guardar(): void {
    this.errorForm = '';

    if (this.form.titulo.trim() === '') {
      this.errorForm = 'El título es obligatorio.';
      return;
    }
    if (this.form.edicion !== null && (!Number.isInteger(this.form.edicion) || this.form.edicion < 1)) {
      this.errorForm = 'La edición debe ser un número entero mayor o igual a 1.';
      return;
    }
    if (this.form.coda === null) {
      this.errorForm = 'Seleccione el área.';
      return;
    }
    if (this.form.code === null) {
      this.errorForm = 'Seleccione la editorial.';
      return;
    }
    if (this.form.codtipo === null) {
      this.errorForm = 'Seleccione el tipo.';
      return;
    }

    const tieneDocViejo = this.docActual !== null && this.tipoOriginal === this.form.codtipo;
    if (this.tipoSeleccionado?.conDocumento && !this.archivoDoc && !tieneDocViejo) {
      this.errorForm = 'Este tipo necesita un documento digital: use Browse para elegirlo.';
      return;
    }

    const mensaje = this.codtEdicion === null
      ? '¿Seguro de guardar los datos del texto?'
      : '¿Seguro de modificar los datos del texto?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;

    const datos: TextoNuevo = {
      titulo: this.form.titulo.trim(),
      isbn: this.form.isbn.trim(),
      edicion: this.form.edicion,
      fechaPub: this.form.fechaPub,
      resumen: this.form.resumen.trim(),
      coda: this.form.coda,
      code: this.form.code,
      codtipo: this.form.codtipo,
      autores: this.autoresSel.filter((a): a is number => a !== null)
    };

    const alError = (err: any) => {
      this.guardando = false;
      this.errorForm = err.error?.error ?? 'No se pudo guardar el texto.';
    };

    if (this.codtEdicion === null) {
      this.textoService.crear(datos).subscribe({
        next: (r) => this.subirDocumentoYTerminar(r.codt),
        error: alError
      });
    } else {
      const codt = this.codtEdicion;
      this.textoService.modificar(codt, datos).subscribe({
        next: () => this.subirDocumentoYTerminar(codt),
        error: alError
      });
    }
  }

  private subirDocumentoYTerminar(codt: number): void {
    if (this.archivoDoc && this.tipoSeleccionado?.conDocumento) {
      this.textoService.subirDocumento(codt, this.archivoDoc).subscribe({
        next: () => this.terminarGuardado(),
        error: (err) => {
          this.aviso = err.error?.error ?? 'El texto se guardó, pero no se pudo subir el documento.';
          this.terminarGuardado();
        }
      });
    } else {
      this.terminarGuardado();
    }
  }

  private terminarGuardado(): void {
    this.cerrarForm();
    this.cargar();
  }


  eliminar(f: TextoFila): void {
    this.pedirConfirmacion('Seguro de Eliminar el Texto ?', () => {
      this.textoService.baja(f.codt).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar el texto.'
      });
    });
  }

  habilitar(f: TextoFila): void {
    this.pedirConfirmacion('Seguro de Habilitar el Texto ?', () => {
      this.textoService.alta(f.codt).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar el texto.'
      });
    });
  }


  ver(f: TextoFila): void {
    this.textoService.detalle(f.codt).subscribe({
      next: (d) => this.detalleVer = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos.'
    });
  }

  cerrarVer(): void {
    this.detalleVer = null;
  }

  urlDocumento(codt: number): string {
    return this.textoService.urlDocumento(codt);
  }

  imprimir(): void {
    const d = this.detalleVer;
    if (!d) return;

    const esc = (t: string | number | null | undefined) =>
      String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const html = `
      <html><head><title>Datos del texto</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        h2 { color: #173b5e; }
        p { font-size: 14px; margin: 6px 0; }
      </style></head><body>
      <h2>Datos del texto</h2>
      <p><b>Título:</b> ${esc(d.titulo)}</p>
      <p><b>ISBN:</b> ${esc(d.isbn) || '-'}</p>
      <p><b>Edición:</b> ${esc(d.edicion) || '-'}</p>
      <p><b>Fecha de publicación:</b> ${esc(d.fechaPub) || '-'}</p>
      <p><b>Área:</b> ${esc(d.area)}</p>
      <p><b>Editorial:</b> ${esc(d.editorial)}</p>
      <p><b>Tipo:</b> ${esc(d.tipo) || '-'}</p>
      <p><b>Documento digital:</b> ${esc(d.docum) || '-'}</p>
      <p><b>Autores:</b> ${d.autores.length > 0 ? d.autores.map(a => esc(a.nombre)).join(', ') : '-'}</p>
      <p><b>Estado:</b> ${d.estado === 1 ? 'Activo' : 'Baja'}</p>
      <p><b>Resumen:</b> ${esc(d.resumen) || '-'}</p>
      </body></html>`;

    const ventana = window.open('', '_blank', 'width=700,height=650');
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