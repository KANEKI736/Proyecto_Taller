
import { Opcion } from './texto.model';

export interface DevolucionFila {
  codd: number;
  fecha: string;
  estado: number;
  estudiante: string;
  codp: number;
  login: string;
}

export interface DevolucionDetalle {
  codd: number;
  fecha: string;
  estado: number;
  estudiante: string;
  codp: number;
  login: string;
  ejemplares: Opcion[];
}

export interface DevolucionGuardar {
  codp: number | null;
  codinv: number[];
}
