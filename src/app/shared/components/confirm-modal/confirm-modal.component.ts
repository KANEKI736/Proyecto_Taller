import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    <div class="modal-fondo">
      <div class="modal-ventana modal-chica">
        <p class="modal-pregunta">{{ mensaje }}</p>
        <div class="modal-botones">
          <button class="boton-azul" (click)="confirmado.emit()">Aceptar</button>
          <button class="boton-azul" (click)="cancelado.emit()">Cancelar</button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmModalComponent {
  @Input() mensaje: string | null = '¿Está seguro?';
  @Output() confirmado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();
}