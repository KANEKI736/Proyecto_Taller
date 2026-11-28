import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PrestamoService } from '../../core/services/prestamo.service';
import { PrestamoDetalle, PrestamoFila, PrestamoNuevo, PrestamoOpciones } from '../../core/models/prestamo.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './prestamos.component.html',
  styleUrls: ['../personal/personal.component.css', './prestamos.component.css']
})
export class PrestamosComponent implements OnInit {

  opciones: PrestamoOpciones = { estudiantes: [], ejemplares: [] };
  finicio = '';
  ffin = '';
  filtro = '';
  estado = '1';
  filas: PrestamoFila[] = [];
  pagina = 0;
  paginas = 0;
  paginasVisibles: number[] = [];
  prestamoSel: PrestamoFila | null = null;
  detalle: PrestamoDetalle | null = null;

  mostrarForm = false;
  form = this.formVacio();
  ejemplaresSel: (number | null)[] = [];
  errorForm = '';
  guardando = false;

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  aviso = '';

  detalleVer: PrestamoDetalle | null = null;

  constructor(private prestamoService: PrestamoService) {}

  ngOnInit(): void {
    this.prestamoService.opciones().subscribe({
      next: (o) => this.opciones = o,
      error: () => this.aviso = 'No se pudieron cargar los estudiantes y ejemplares.'
    });
    this.cargar();
  }

  private formVacio() {
    return {
      fecha: this.hoy(),
      fini: this.hoy(),
      ffin: this.sumarDias(7),
      tipopres: null as number | null,
      ci: null as number | null
    };
  }

  private hoy(): string {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'),
            String(d.getDate()).padStart(2, '0')].join('-');
  }

  private sumarDias(dias: number): string {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'),
            String(d.getDate()).padStart(2, '0')].join('-');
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
    this.prestamoService.listar(this.finicio, this.ffin, this.filtro, this.estado, this.pagina).subscribe({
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
    this.detalle = null;
    this.prestamoService.detalle(f.codp).subscribe({
      next: (d) => this.detalle = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudo cargar el detalle del préstamo.'
    });
  }

  limpiarSeleccion(): void {
    this.prestamoSel = null;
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


  abrirNuevo(): void {
    this.aviso = '';
    this.form = this.formVacio();
    this.ejemplaresSel = [];
    this.errorForm = '';
    this.mostrarForm = true;
  }

  cerrarForm(): void {
    this.mostrarForm = false;
    this.guardando = false;
  }

  agregarEjemplar(): void {
    this.ejemplaresSel.push(null);
  }

  quitarEjemplar(indice: number): void {
    this.ejemplaresSel.splice(indice, 1);
  }

  porIndice(indice: number): number {
    return indice;
  }

  tituloEjemplar(codigo: number | null): string {
    if (codigo === null) return '';
    return this.opciones.ejemplares.find(e => e.codigo === codigo)?.nombre ?? '';
  }

  guardar(): void {
    this.errorForm = '';

    if (!this.form.fecha || !this.form.fini || !this.form.ffin) {
      this.errorForm = 'Las tres fechas son obligatorias.';
      return;
    }
    if (this.form.fini > this.form.ffin) {
      this.errorForm = 'La fecha inicio no puede ser mayor a la fecha fin.';
      return;
    }
    if (this.form.tipopres === null) {
      this.errorForm = 'Seleccione el tipo de préstamo.';
      return;
    }
    if (this.form.ci === null) {
      this.errorForm = 'Seleccione el estudiante.';
      return;
    }
    if (this.ejemplaresSel.length === 0 || this.ejemplaresSel.some(e => e === null)) {
      this.errorForm = 'Debe agregar al menos un ejemplar y seleccionarlo.';
      return;
    }

    this.pedirConfirmacion('¿Seguro de guardar los datos del préstamo?', () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;

    const datos: PrestamoNuevo = {
      fecha: this.form.fecha,
      fini: this.form.fini,
      ffin: this.form.ffin,
      tipopres: this.form.tipopres,
      ci: this.form.ci,
      ejemplares: this.ejemplaresSel.filter((e): e is number => e !== null)
    };

    this.prestamoService.crear(datos).subscribe({
      next: () => this.terminarGuardado(),
      error: (err) => {
        this.guardando = false;
        this.errorForm = err.error?.error ?? 'No se pudo guardar el préstamo.';
      }
    });
  }

  private terminarGuardado(): void {
    this.cerrarForm();
    this.limpiarSeleccion();
    this.cargar();
  }


  eliminar(f: PrestamoFila): void {
    this.aviso = '';
    this.pedirConfirmacion('Seguro de Eliminar el Préstamo ?', () => {
      this.prestamoService.baja(f.codp).subscribe({
        next: () => {
          if (this.prestamoSel?.codp === f.codp) this.limpiarSeleccion();
          this.cargar();
        },
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar el préstamo.'
      });
    });
  }


  ver(codp: number): void {
    this.prestamoService.detalle(codp).subscribe({
      next: (d) => this.detalleVer = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudo cargar el comprobante.'
    });
  }

  cerrarVer(): void {
    this.detalleVer = null;
  }

  imprimir(): void {
    const d = this.detalleVer;
    if (!d) return;

    const esc = (t: string | number | null | undefined) =>
      String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const filas = d.ejemplares.map(e =>
      `<tr><td>${esc(e.codinv)}</td><td>${esc(e.titulo)}</td><td>${e.estado === 1 ? 'Prestado' : 'Devuelto'}</td></tr>`
    ).join('');

    const html = `
      <html><head><title>Comprobante de Préstamo</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        h2 { color: #173b5e; }
        p { font-size: 14px; margin: 6px 0; }
        table { border-collapse: collapse; width: 100%; margin-top: 14px; font-size: 13px; }
        th, td { border: 1px solid #999; padding: 5px; text-align: left; }
      </style></head><body>
      <h2>Comprobante de Préstamo Nro. ${esc(d.codp)}</h2>
      <p><b>Fecha:</b> ${esc(d.fecha)}</p>
      <p><b>Fecha inicio:</b> ${esc(d.fini)}</p>
      <p><b>Fecha fin:</b> ${esc(d.ffin)}</p>
      <p><b>Tipo:</b> ${d.tipopres === 1 ? 'Domicilio' : 'En Sala'}</p>
      <p><b>Estudiante:</b> ${esc(d.estudiante)}</p>
      <p><b>Registrado por:</b> ${esc(d.login)}</p>
      <table><thead><tr><th>Cod. Inv.</th><th>Título del ejemplar</th><th>Estado</th></tr></thead>
      <tbody>${filas}</tbody></table>
      </body></html>`;

    const ventana = window.open('', '_blank', 'width=700,height=600');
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
