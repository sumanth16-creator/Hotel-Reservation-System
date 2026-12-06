import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop-custom" *ngIf="visible">
      <div class="modal-card-custom">
        <div class="p-3 bg-dark text-white d-flex justify-content-between align-items-center">
          <h6 class="mb-0"><i class="bi bi-exclamation-triangle-fill text-warning me-2"></i>{{ title }}</h6>
          <button type="button" class="btn-close btn-close-white" (click)="cancel.emit()"></button>
        </div>
        <div class="p-4">
          <p class="mb-0 text-secondary">{{ message }}</p>
        </div>
        <div class="px-4 py-3 bg-light d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-outline-secondary" (click)="cancel.emit()">Cancel</button>
          <button type="button" class="btn btn-danger" (click)="confirm.emit()">{{ confirmLabel }}</button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmLabel = 'Confirm';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
