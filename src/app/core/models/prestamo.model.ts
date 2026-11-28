
import { Opcion } from './texto.model';

export interface PrestamoFila {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  estado: number;
  estudiante: string;
}

export interface EjemplarPrestado {
  codinv: number;
  titulo: string;
  estado: number;
}

export interface PrestamoDetalle {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  estado: number;
  ci: number;
  estudiante: string;
  login: string;
  ejemplares: EjemplarPrestado[];
}

export interface PrestamoOpciones {
  estudiantes: Opcion[];
  ejemplares: Opcion[];
}

export interface PrestamoNuevo {
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number | null;
  ci: number | null;
  ejemplares: number[];
}
