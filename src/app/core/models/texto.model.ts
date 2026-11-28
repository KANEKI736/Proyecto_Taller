
export interface TextoFila {
  codt: number;
  titulo: string;
  area: string;
  editorial: string;
  tipo: string;
  estado: number;
}

export interface Opcion {
  codigo: number;
  nombre: string;
}

export interface OpcionTipo {
  codigo: number;
  nombre: string;
  conDocumento: boolean;
}

export interface TextoOpciones {
  areas: Opcion[];
  editoriales: Opcion[];
  tipos: OpcionTipo[];
  autores: Opcion[];
}

export interface TextoDetalle {
  codt: number;
  titulo: string;
  isbn: string | null;
  edicion: number | null;
  fechaPub: string | null;
  resumen: string | null;
  coda: number;
  area: string;
  code: number;
  editorial: string;
  codtipo: number | null;
  tipo: string;
  conDocumento: boolean;
  docum: string | null;
  estado: number;
  autores: Opcion[];
}

export interface TextoNuevo {
  titulo: string;
  isbn: string;
  edicion: number | null;
  fechaPub: string;
  resumen: string;
  coda: number | null;
  code: number | null;
  codtipo: number | null;
  autores: number[];
}