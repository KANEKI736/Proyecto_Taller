import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PersonaService } from '../../core/services/persona.service';
import { PersonaDetalle, PersonaFila } from '../../core/models/persona.model';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-personal',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './personal.component.html',
  styleUrl: './personal.component.css'
})
export class PersonalComponent implements OnInit {

  aviso = '';

  readonly fotoPorDefecto =
    '/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png';

  filtro = '';
  tipo = 'T';
  estado = '1';

  filas: PersonaFila[] = [];
  pagina = 0;
  paginas = 0;
  total = 0;
  paginasVisibles: number[] = [];
  version = Date.now();

  mostrarForm = false;
  codperEdicion: number | null = null;
  guardando = false;
  nuevo = this.datosVacios();
  telefonos: string[] = [''];
  archivoFoto: File | null = null;
  nombreArchivo = '';
  errorNuevo = '';

  confirmMensaje: string | null = null;
  private confirmAccion: (() => void) | null = null;

  mostrarAcceso = false;
  accesoModo: 'asignar' | 'modificar' = 'asignar';
  accesoPersona: PersonaFila | null = null;
  acceso = { login: '', password: '', repetir: '' };
  errorAcceso = '';

  detalleVer: PersonaDetalle | null = null;

  constructor(private personaService: PersonaService) {}

  ngOnInit(): void {
    this.cargar();
  }


  buscar(): void {
    this.aviso = '';
    this.pagina = 0;
    this.cargar();
  }

  cargar(): void {
    this.personaService.listar(this.filtro, this.tipo, this.estado, this.pagina).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.paginas = r.paginas;
        this.total = r.total;
        this.pagina = r.pagina;
        this.version = Date.now();

        const inicio = Math.max(0, Math.min(this.pagina - 2, this.paginas - 5));
        const fin = Math.min(this.paginas, inicio + 5);
        this.paginasVisibles = [];
        for (let n = inicio; n < fin; n++) this.paginasVisibles.push(n);
      },
      error: () => this.aviso = 'No se pudo cargar la lista de personas.'
    });
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.paginas || n === this.pagina) return;
    this.pagina = n;
    this.cargar();
  }

  urlFoto(codper: number): string {
    return this.personaService.urlFoto(codper, this.version);
  }

  fotoError(evento: Event): void {
    const img = evento.target as HTMLImageElement;
    if (!img.src.endsWith(this.fotoPorDefecto)) {
      img.src = this.fotoPorDefecto;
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


  private datosVacios() {
    return { ci: '', nombre: '', ap: '', am: '', genero: '', tipoper: '' };
  }

  abrirNuevo(): void {
    this.codperEdicion = null;
    this.nuevo = this.datosVacios();
    this.telefonos = [''];
    this.archivoFoto = null;
    this.nombreArchivo = '';
    this.errorNuevo = '';
    this.mostrarForm = true;
  }

  abrirModificar(p: PersonaFila): void {
    this.personaService.detalle(p.codper).subscribe({
      next: (d) => {
        this.codperEdicion = d.codper;
        this.nuevo = {
          ci: d.ci ?? '',
          nombre: d.nombre,
          ap: d.ap ?? '',
          am: d.am ?? '',
          genero: d.genero,
          tipoper: d.tipoper
        };
        this.telefonos = d.telefonos.length > 0 ? [...d.telefonos] : [''];
        this.archivoFoto = null;
        this.nombreArchivo = '';
        this.errorNuevo = '';
        this.mostrarForm = true;
      },
      error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos de la persona.'
    });
  }

  cerrarForm(): void {
    this.mostrarForm = false;
    this.guardando = false;
  }

  agregarTelefono(): void {
    this.telefonos.push('');
  }

  porIndice(indice: number): number {
    return indice;
  }

  elegirFoto(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (archivo) {
      this.archivoFoto = archivo;
      this.nombreArchivo = archivo.name;
    }
  }

  guardar(): void {
    this.errorNuevo = '';

    if (this.nuevo.nombre.trim() === '') {
      this.errorNuevo = 'El nombre es obligatorio.';
      return;
    }
    if (this.nuevo.genero === '') {
      this.errorNuevo = 'Seleccione el género.';
      return;
    }
    if (this.nuevo.tipoper === '') {
      this.errorNuevo = 'Seleccione el tipo de personal.';
      return;
    }
    if (this.nuevo.ci.trim() !== '' && !/^\d{1,9}$/.test(this.nuevo.ci.trim())) {
      this.errorNuevo = 'La cédula debe tener solo números.';
      return;
    }

    const mensaje = this.codperEdicion === null
      ? '¿Seguro de guardar los datos de la persona?'
      : '¿Seguro de modificar los datos de la persona?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarGuardado());
  }

  private ejecutarGuardado(): void {
    this.guardando = true;

    const datos = {
      ci: this.nuevo.ci.trim() === '' ? null : this.nuevo.ci.trim(),
      nombre: this.nuevo.nombre.trim(),
      ap: this.nuevo.ap.trim(),
      am: this.nuevo.am.trim(),
      genero: this.nuevo.genero,
      tipoper: this.nuevo.tipoper,
      telefonos: this.telefonos.map(t => t.trim()).filter(t => t !== '')
    };

    const alError = (err: any) => {
      this.guardando = false;
      this.errorNuevo = err.error?.error ?? 'No se pudo guardar los datos.';
    };

    if (this.codperEdicion === null) {
      this.personaService.crear(datos).subscribe({
        next: (r) => this.subirFotoYTerminar(r.codper),
        error: alError
      });
    } else {
      const codper = this.codperEdicion;
      this.personaService.modificar(codper, datos).subscribe({
        next: () => this.subirFotoYTerminar(codper),
        error: alError
      });
    }
  }

  private subirFotoYTerminar(codper: number): void {
    if (this.archivoFoto) {
      this.personaService.subirFoto(codper, this.archivoFoto).subscribe({
        next: () => this.terminarGuardado(),
        error: () => {
          this.aviso = 'Los datos se guardaron, pero no se pudo subir la foto.';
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


  eliminar(p: PersonaFila): void {
    this.pedirConfirmacion('Seguro de Eliminar Datos de la Persona ?', () => {
      this.personaService.baja(p.codper).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo eliminar a la persona.'
      });
    });
  }

  habilitar(p: PersonaFila): void {
    this.pedirConfirmacion('Seguro de Habilitar a la Persona ?', () => {
      this.personaService.alta(p.codper).subscribe({
        next: () => this.cargar(),
        error: (err) => this.aviso = err.error?.error ?? 'No se pudo habilitar a la persona.'
      });
    });
  }


  abrirAcceso(p: PersonaFila): void {
    this.accesoPersona = p;
    this.acceso = { login: '', password: '', repetir: '' };
    this.errorAcceso = '';

    if (p.tieneAcceso) {
      this.accesoModo = 'modificar';
      this.personaService.accesoLogin(p.codper).subscribe({
        next: (r) => {
          this.acceso.login = r.login;
          this.mostrarAcceso = true;
        },
        error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos de acceso.'
      });
    } else {
      this.accesoModo = 'asignar';
      this.mostrarAcceso = true;
    }
  }

  cerrarAcceso(): void {
    this.mostrarAcceso = false;
    this.accesoPersona = null;
  }

  guardarAcceso(): void {
    this.errorAcceso = '';

    if (this.accesoModo === 'asignar' && this.acceso.login.trim() === '') {
      this.errorAcceso = 'Ingrese el nombre de usuario.';
      return;
    }
    if (this.acceso.password.length < 6) {
      this.errorAcceso = 'El password debe tener al menos 6 caracteres.';
      return;
    }
    if (this.acceso.password !== this.acceso.repetir) {
      this.errorAcceso = 'Los passwords no coinciden.';
      return;
    }

    const mensaje = this.accesoModo === 'asignar'
      ? '¿Seguro de guardar los datos de acceso?'
      : '¿Seguro de modificar el password?';
    this.pedirConfirmacion(mensaje, () => this.ejecutarAcceso());
  }

  private ejecutarAcceso(): void {
    if (!this.accesoPersona) return;
    const codper = this.accesoPersona.codper;

    const peticion = this.accesoModo === 'asignar'
      ? this.personaService.crearAcceso(codper, this.acceso.login.trim(), this.acceso.password)
      : this.personaService.cambiarPassword(codper, this.acceso.password);

    peticion.subscribe({
      next: () => {
        this.cerrarAcceso();
        this.cargar();
      },
      error: (err) => this.errorAcceso = err.error?.error ?? 'No se pudo guardar los datos de acceso.'
    });
  }


  ver(p: PersonaFila): void {
    this.personaService.detalle(p.codper).subscribe({
      next: (d) => this.detalleVer = d,
      error: (err) => this.aviso = err.error?.error ?? 'No se pudieron cargar los datos.'
    });
  }

  cerrarVer(): void {
    this.detalleVer = null;
  }

  textoTipo(tipo: string): string {
    return tipo === 'A' ? 'Administrativo' : 'Público';
  }

  textoGenero(genero: string): string {
    return genero === 'M' ? 'Masculino' : 'Femenino';
  }

  imprimir(): void {
    const d = this.detalleVer;
    if (!d) return;

    const esc = (t: string | null | undefined) =>
      (t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const html = `
      <html><head><title>Datos de la persona</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        h2 { color: #173b5e; }
        img { width: 110px; height: 110px; border-radius: 50%; object-fit: cover; border: 1px solid #ccc; }
        p { font-size: 14px; margin: 6px 0; }
      </style></head><body>
      <h2>Datos de la persona</h2>
      <img src="${this.personaService.urlFoto(d.codper, this.version)}"
           onerror="this.onerror=null;this.src='${window.location.origin}${this.fotoPorDefecto}'">
      <p><b>Cédula:</b> ${esc(d.ci) || '-'}</p>
      <p><b>Nombre:</b> ${esc(d.nombre)}</p>
      <p><b>Ap. Paterno:</b> ${esc(d.ap) || '-'}</p>
      <p><b>Ap. Materno:</b> ${esc(d.am) || '-'}</p>
      <p><b>Género:</b> ${this.textoGenero(d.genero)}</p>
      <p><b>Tipo:</b> ${this.textoTipo(d.tipoper)}</p>
      <p><b>Estado:</b> ${d.estado === 1 ? 'Activo' : 'Baja'}</p>
      <p><b>Usuario:</b> ${esc(d.login) || 'Sin datos de acceso'}</p>
      <p><b>Teléfonos:</b> ${d.telefonos.length > 0 ? d.telefonos.map(esc).join(', ') : '-'}</p>
      </body></html>`;

    const ventana = window.open('', '_blank', 'width=600,height=650');
    if (!ventana) {
      this.aviso = 'El navegador bloqueó la ventana de impresión. Permita las ventanas emergentes.';
      return;
    }
    ventana.document.write(html);
    ventana.document.close();
    ventana.focus();
    setTimeout(() => ventana.print(), 500);
  }
}