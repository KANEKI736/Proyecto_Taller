export interface PersonaFila {
  codper: number;
  apellidosNombres: string;
  estado: number;
  tipoper: string;
  tieneAcceso: boolean;
}

export interface Pagina<T> {
  contenido: T[];
  total: number;
  paginas: number;
  pagina: number;
}

export interface PersonaNueva {
  ci: string | null;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  tipoper: string;
  telefonos: string[];
}

export interface PersonaDetalle {
  codper: number;
  ci: string | null;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  tipoper: string;
  estado: number;
  login: string | null;
  telefonos: string[];
}