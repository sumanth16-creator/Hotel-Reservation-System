import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { GuestService } from '../../services/guest.service';
import { Guest, extractErrorMessage } from '../../models/hotel.models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-guests',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold mb-1">Guest Directory & Registration</h3>
        <p class="text-muted mb-0">Register guest profiles, government IDs, and search existing guests</p>
      </div>
    </div>

    <div *ngIf="successMessage" class="alert alert-success alert-dismissible">
      {{ successMessage }}
      <button type="button" class="btn-close" (click)="successMessage = ''"></button>
    </div>
    <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible">
      {{ errorMessage }}
      <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
    </div>

    <div class="row g-4">
      <div class="col-lg-4">
        <div class="card p-4">
          <h5 class="fw-bold mb-3">{{ editingId ? 'Edit Guest Profile' : 'Register New Guest' }}</h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-2">
              <label class="form-label fw-semibold">Guest Code (Optional - Auto-generated)</label>
              <input type="text" class="form-control" formControlName="guestCode" placeholder="e.g., GST-1005">
            </div>

            <div class="mb-2">
              <label class="form-label fw-semibold">Full Name *</label>
              <input type="text" class="form-control" formControlName="fullName" placeholder="Guest full name">
              <div class="text-danger small" *ngIf="form.get('fullName')?.touched && form.get('fullName')?.invalid">
                Full name is required (min 2 chars).
              </div>
            </div>

            <div class="mb-2">
              <label class="form-label fw-semibold">Phone Number *</label>
              <input type="text" class="form-control" formControlName="phone" placeholder="10-digit mobile number">
              <div class="text-danger small" *ngIf="form.get('phone')?.touched && form.get('phone')?.invalid">
                Enter a valid phone number (7–20 digits).
              </div>
            </div>

            <div class="mb-2">
              <label class="form-label fw-semibold">Email *</label>
              <input type="email" class="form-control" formControlName="email" placeholder="guest@example.com">
              <div class="text-danger small" *ngIf="form.get('email')?.touched && form.get('email')?.invalid">
                Enter a valid email address.
              </div>
            </div>

            <div class="row g-2 mb-2">
              <div class="col-5">
                <label class="form-label fw-semibold">ID Type *</label>
                <select class="form-select" formControlName="identityType">
                  <option value="Aadhaar">Aadhaar</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>
              <div class="col-7">
                <label class="form-label fw-semibold">ID Reference *</label>
                <input type="text" class="form-control" formControlName="identityReference" placeholder="ID Number">
                <div class="text-danger small" *ngIf="form.get('identityReference')?.touched && form.get('identityReference')?.invalid">
                  ID reference is required.
                </div>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Address</label>
              <textarea rows="2" class="form-control" formControlName="address" placeholder="City, State"></textarea>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary flex-grow-1">
                {{ editingId ? 'Update Guest' : 'Register Guest' }}
              </button>
              <button type="button" class="btn btn-outline-secondary" *ngIf="editingId" (click)="resetForm()">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h5 class="fw-bold mb-0">Registered Guests ({{ guests.length }})</h5>
            <div class="d-flex gap-2">
              <input type="text" class="form-control" placeholder="Search name, code, phone, email..."
                     [(ngModel)]="searchQuery" (keyup.enter)="loadGuests()">
              <button class="btn btn-outline-primary" (click)="loadGuests()">Search</button>
              <button class="btn btn-outline-secondary" *ngIf="searchQuery" (click)="searchQuery = ''; loadGuests()">Reset</button>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Code</th>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>ID Proof</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let g of guests">
                  <td class="fw-semibold text-primary">{{ g.guestCode }}</td>
                  <td class="fw-semibold">{{ g.fullName }}</td>
                  <td>{{ g.phone }}</td>
                  <td class="small">{{ g.email }}</td>
                  <td class="small">{{ g.identityType }}: {{ g.identityReference }}</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-info me-1" (click)="selectedGuest = g" title="View Profile">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(g)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = g" title="Delete">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="guests.length === 0">
                  <td colspan="6" class="text-center text-muted py-4">No guests found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-backdrop-custom" *ngIf="selectedGuest">
      <div class="modal-card-custom">
        <div class="p-3 bg-primary text-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Guest Profile — {{ selectedGuest.guestCode }}</h5>
          <button type="button" class="btn-close btn-close-white" (click)="selectedGuest = null"></button>
        </div>
        <div class="p-4">
          <p><strong>Full Name:</strong> {{ selectedGuest.fullName }}</p>
          <p><strong>Phone:</strong> {{ selectedGuest.phone }}</p>
          <p><strong>Email:</strong> {{ selectedGuest.email }}</p>
          <p><strong>Identity Document:</strong> {{ selectedGuest.identityType }} ({{ selectedGuest.identityReference }})</p>
          <p class="mb-0"><strong>Address:</strong> {{ selectedGuest.address || 'Not provided' }}</p>
        </div>
        <div class="px-4 py-3 bg-light text-end">
          <button class="btn btn-secondary" (click)="selectedGuest = null">Close</button>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Guest"
      [message]="'Delete guest ' + (deleteTarget?.fullName || '') + '? Guests with existing reservations cannot be deleted.'"
      confirmLabel="Delete"
      (confirm)="executeDelete()"
      (cancel)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class GuestsComponent implements OnInit {
  guests: Guest[] = [];
  form: FormGroup;
  editingId: number | null = null;
  searchQuery = '';
  successMessage = '';
  errorMessage = '';
  selectedGuest: Guest | null = null;
  deleteTarget: Guest | null = null;

  constructor(private fb: FormBuilder, private guestService: GuestService) {
    this.form = this.fb.group({
      guestCode: [''],
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
      email: ['', [Validators.required, Validators.email]],
      identityType: ['Aadhaar', [Validators.required]],
      identityReference: ['', [Validators.required]],
      address: ['']
    });
  }

  ngOnInit(): void {
    this.loadGuests();
  }

  loadGuests(): void {
    this.guestService.getAll(this.searchQuery).subscribe({
      next: (data) => (this.guests = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    const payload: Guest = this.form.value;
    const obs = this.editingId ? this.guestService.update(this.editingId, payload) : this.guestService.create(payload);

    obs.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Guest profile updated.' : 'Guest registered successfully.';
        this.resetForm();
        this.loadGuests();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  edit(g: Guest): void {
    this.editingId = g.guestId ?? null;
    this.form.patchValue(g);
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({ guestCode: '', fullName: '', phone: '', email: '', identityType: 'Aadhaar', identityReference: '', address: '' });
  }

  executeDelete(): void {
    if (!this.deleteTarget?.guestId) return;
    this.guestService.delete(this.deleteTarget.guestId).subscribe({
      next: () => {
        this.successMessage = 'Guest deleted.';
        this.deleteTarget = null;
        this.loadGuests();
      },
      error: (err) => {
        this.errorMessage = extractErrorMessage(err);
        this.deleteTarget = null;
      }
    });
  }
}
