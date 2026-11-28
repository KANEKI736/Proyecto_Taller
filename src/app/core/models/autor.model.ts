
export interface AutorFila {
  coda: number;
  apellidosNombres: string;
  estado: number;
}

export interface AutorDetalle {
  coda: number;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string ;   
  estado: number;
}

export interface AutorNuevo {
  nombre: string;
  ap: string;
  am: string;
  genero: string;     
}
