import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { AuthService } from './core/services/auth.service';
import { MenuService } from './core/services/menu.service';
import { RolService } from './core/services/rol.service';
import { UsuarioService } from './core/services/usuario.service';
import { Menu, Proceso } from './core/models/menu.model';
import { PersonalComponent } from './features/personal/personal.component';
import { AreasComponent } from './features/areas/areas.component';
import { EditorialesComponent } from './features/editoriales/editoriales.component';
import { TiposComponent } from './features/tipos/tipos.component';
import { AutoresComponent } from './features/autores/autores.component';
import { TextosComponent } from './features/textos/textos.component';
import { EjemplaresComponent } from './features/ejemplares/ejemplares.component';
import { PrestamosComponent } from './features/prestamos/prestamos.component';
import { DevolucionesComponent } from './features/devoluciones/devoluciones.component';
import { AnulacionDevolucionesComponent } from './features/anulacion-devoluciones/anulacion-devoluciones.component';
import { RolesComponent } from './features/roles/roles.component';
import { MenusComponent } from './features/menus/menus.component';
import { AsignarProcesosComponent } from './features/asignar-procesos/asignar-procesos.component';
import { AsignarMenusComponent } from './features/asignar-menus/asignar-menus.component';
import { AsignarRolesComponent } from './features/asignar-roles/asignar-roles.component';
import { BusquedaComponent } from './features/busqueda/busqueda.component';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, PersonalComponent, AreasComponent, EditorialesComponent, TiposComponent, AutoresComponent, TextosComponent, EjemplaresComponent, PrestamosComponent, DevolucionesComponent, AnulacionDevolucionesComponent, RolesComponent, MenusComponent, AsignarProcesosComponent, AsignarMenusComponent, AsignarRolesComponent, BusquedaComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  readonly fotoPorDefecto =
    '/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png';

  menuAbierto = false;


  rolesSistema: string[] = [];
  roles: string[] = [];
  rolSeleccionado = '';


  menus: Menu[] = [];
  opcionActual: Proceso | null = null;

  fechaLiteral = '';
  cantidadTelefonos = 0;

 
  nombreUsuario = 'Invitado';
  fotoUsuario = this.fotoPorDefecto;

  
  conectado = false;

  
  mostrarAutenticacion = false;
  usuarioLogin = '';
  passwordLogin = '';
  errorLogin = '';

  
  mostrarModificarFoto = false;
  archivoFoto: File | null = null;
  nombreArchivo = '';
  errorFoto = '';
  mensajeUsuario = '';

  constructor(
    private auth: AuthService,
    private menuService: MenuService,
    private rolService: RolService,
    private http: HttpClient,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {
    this.fechaLiteral = this.obtenerFechaLiteral();


    this.rolService.getRoles().subscribe({
      next: (r) => {
        this.rolesSistema = r;
        if (!this.conectado) this.roles = r;
      }
    });

    const sesion = this.auth.getSesion();
    if (sesion) {
      this.nombreUsuario = sesion.user;
      this.conectado = true;
      this.cargarCantidadTelefonos();
      this.fotoUsuario = this.usuarioService.urlFoto(sesion.username);
      this.roles = this.auth.getRoles();
      this.cambiarRol(localStorage.getItem('rol') ?? '');
    }
  }

  private obtenerFechaLiteral(): string {
    const f = new Date().toLocaleDateString('es-BO', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    return f.charAt(0).toUpperCase() + f.slice(1);
  }

  private cargarCantidadTelefonos(): void {
    this.usuarioService.cantidadTelefonos().subscribe({
      next: (r) => this.cantidadTelefonos = r.cantidad,
      error: () => this.cantidadTelefonos = 0
    });
  }



  cambiarRol(rol: string): void {
    this.rolSeleccionado = rol;
    this.menus = [];
    this.opcionActual = null;

    if (!this.conectado) return;

    if (!rol) {
      localStorage.removeItem('rol');
      return;
    }
    localStorage.setItem('rol', rol);

    this.menuService.getMenus(rol).subscribe({
      next: (menus) => this.menus = menus,
      error: () => console.error('No se pudieron cargar los menús.')
    });
  }


  private readonly conPantalla = ['/personal', '/areas', '/editoriales', '/tipos', '/autores', '/textos', '/ejemplares', '/prestamos', '/devoluciones', '/anulacion-devoluciones', '/roles', '/menus', '/asignar-procesos', '/asignar-menus', '/asignar-roles', '/busquedas'];

  sinPantalla(p: Proceso | null): boolean {
    return !!p && !this.conPantalla.includes(p.enlace);
  }


  abrirOpcion(proceso: Proceso, evento: Event): void {
    evento.preventDefault();
    this.opcionActual = proceso;
  }



  mostrarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }



  abrirAutenticacion(): void {
    this.mensajeUsuario = '';
    this.menuAbierto = false;


    if (!this.rolSeleccionado) {
     error: () => console.error('seleccione un rol para conectarse.')
      return;
    }
    this.mostrarAutenticacion = true;
  }

  cancelarAutenticacion(): void {
    this.mostrarAutenticacion = false;
    this.usuarioLogin = '';
    this.passwordLogin = '';
    this.errorLogin = '';
  }

  aceptarAutenticacion(): void {
    if (this.usuarioLogin.trim() === '' || this.passwordLogin.trim() === '') {
      this.errorLogin = 'Debe ingresar usuario y password.';
      return;
    }


    this.auth.login(this.usuarioLogin.trim(), this.passwordLogin, this.rolSeleccionado).subscribe({
      next: (resp) => {
        this.nombreUsuario = resp.user;
        this.conectado = true;
        this.cargarCantidadTelefonos();
        this.fotoUsuario = this.usuarioService.urlFoto(resp.username);

  
        this.roles = this.auth.getRoles();
        this.cambiarRol(this.rolSeleccionado);

        this.cancelarAutenticacion();
      },
      error: (err) => {
        if (err.status === 401) {
          this.errorLogin = err.error?.error ?? 'Usuario o password incorrectos';
        } else {
          this.errorLogin = 'No se pudo conectar con el servidor';
        }
      }
    });
  }


  cambiarConexion(): void {
    this.mensajeUsuario = '';
    this.auth.logout();
    localStorage.removeItem('rol');
    this.conectado = false;
    this.cantidadTelefonos = 0;
    this.nombreUsuario = 'Invitado';
    this.fotoUsuario = this.fotoPorDefecto;
    this.roles = this.rolesSistema;
    this.rolSeleccionado = '';
    this.menus = [];
    this.opcionActual = null;
    this.menuAbierto = false;
  }

 

  modificarFoto(): void {
    if (!this.conectado) {
      this.mensajeUsuario = 'Primero debe conectarse para modificar la foto.';
      return;
    }
    this.mensajeUsuario = '';
    this.menuAbierto = false;
    this.mostrarModificarFoto = true;
  }


  elegirFoto(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (archivo) {
      this.archivoFoto = archivo;
      this.nombreArchivo = archivo.name;
      this.errorFoto = '';
    }
  }

 
  guardarFoto(): void {
    if (!this.archivoFoto) {
      this.errorFoto = 'Seleccione una imagen con Browse.';
      return;
    }

    this.usuarioService.subirFoto(this.archivoFoto).subscribe({
      next: () => {
        const sesion = this.auth.getSesion();
        if (sesion) {
          this.fotoUsuario = this.usuarioService.urlFoto(sesion.username);
        }
        this.cancelarFoto();
      },
      error: (err) => {
        this.errorFoto = err.error?.error ?? 'No se pudo subir la foto.';
      }
    });
  }

 
  cancelarFoto(): void {
    this.mostrarModificarFoto = false;
    this.archivoFoto = null;
    this.nombreArchivo = '';
    this.errorFoto = '';
  }
}
