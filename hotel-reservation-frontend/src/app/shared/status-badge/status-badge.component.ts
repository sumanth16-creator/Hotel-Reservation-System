import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge rounded-pill px-3 py-2" [ngClass]="badgeClass">
      {{ status }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  get badgeClass(): string {
    switch (this.status?.toUpperCase()) {
      case 'AVAILABLE':
      case 'COMPLETED':
      case 'CHECKED_OUT':
        return 'bg-success-subtle text-success border border-success-subtle';
      case 'OCCUPIED':
      case 'CHECKED_IN':
        return 'bg-primary-subtle text-primary border border-primary-subtle';
      case 'CLEANING':
      case 'PENDING':
      case 'CONFIRMED':
        return 'bg-warning-subtle text-dark border border-warning';
      case 'IN_PROGRESS':
        return 'bg-info-subtle text-info-emphasis border border-info';
      case 'OUT_OF_SERVICE':
      case 'CANCELLED':
        return 'bg-danger-subtle text-danger border border-danger-subtle';
      default:
        return 'bg-secondary-subtle text-secondary';
    }
  }
}
