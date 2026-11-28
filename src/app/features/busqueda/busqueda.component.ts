import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { BusquedaService } from '../../core/services/busqueda.service';
import { BusquedaFila } from '../../core/models/busqueda.model';
import { TextoOpciones } from '../../core/models/texto.model';

@Component({
  selector: 'app-busqueda',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './busqueda.component.html',
  styleUrls: ['../personal/personal.component.css', './busqueda.component.css']
})
export class BusquedaComponent implements OnInit {

  titulo = '';
  autor = '';
  area = 0;
  editorial = 0;
  tipo = 0;

  opciones: TextoOpciones = { areas: [], editoriales: [], tipos: [], autores: [] };

  filas: BusquedaFila[] = [];
  total = 0;
  pagina = 0;
  paginas = 0;
  visibles: number[] = [];

  seleccionado: BusquedaFila | null = null;
  aviso = '';

  constructor(private busquedaService: BusquedaService) {}

  ngOnInit(): void {
    this.busquedaService.opciones().subscribe({
      next: (o) => this.opciones = o,
      error: () => this.aviso = 'No se pudieron cargar los areas, editoriales y tipos.'
    });
    this.buscar();
  }

  private calcular(pagina: number, paginas: number): number[] {
    const inicio = Math.max(0, Math.min(pagina - 2, paginas - 5));
    const fin = Math.min(paginas, inicio + 5);
    const r: number[] = [];
    for (let n = inicio; n < fin; n++) r.push(n);
    return r;
  }

  buscar(): void {
    this.pagina = 0;
    this.aviso = '';
    this.cargar();
  }

  cargar(): void {
    this.busquedaService.listar(
      this.titulo, this.autor, this.area, this.editorial, this.tipo, this.pagina
    ).subscribe({
      next: (r) => {
        this.filas = r.contenido;
        this.total = r.total;
        this.paginas = r.paginas;
        this.pagina = r.pagina;
        this.visibles = this.calcular(this.pagina, this.paginas);
      },
      error: () => this.aviso = 'No se pudo realizar la búsqueda.'
    });
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.paginas || n === this.pagina) return;
    this.pagina = n;
    this.cargar();
  }

  ver(f: BusquedaFila): void {
    this.seleccionado = f;
  }

  cerrarVer(): void {
    this.seleccionado = null;
  }

  urlDocumento(codt: number): string {
    return this.busquedaService.urlDocumento(codt);
  }
}
