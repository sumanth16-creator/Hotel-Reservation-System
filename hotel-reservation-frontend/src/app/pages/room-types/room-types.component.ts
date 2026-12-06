import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RoomTypeService } from '../../services/room-type.service';
import { RoomType, extractErrorMessage } from '../../models/hotel.models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-room-types',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold mb-1">Room Types Master</h3>
        <p class="text-muted mb-0">Configure room categories, nightly base rates, and occupancy limits</p>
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
          <h5 class="fw-bold mb-3">{{ editingId ? 'Edit Room Type' : 'Add Room Type' }}</h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Type Name *</label>
              <input type="text" class="form-control" formControlName="typeName" placeholder="e.g., Deluxe Double">
              <div class="text-danger small mt-1" *ngIf="form.get('typeName')?.touched && form.get('typeName')?.invalid">
                Type name is required (max 80 chars).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Base Rate (INR / Night) *</label>
              <input type="number" step="0.01" class="form-control" formControlName="baseRate">
              <div class="text-danger small mt-1" *ngIf="form.get('baseRate')?.touched && form.get('baseRate')?.invalid">
                Base rate must be greater than 0.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Max Occupancy *</label>
              <input type="number" class="form-control" formControlName="maxOccupancy">
              <div class="text-danger small mt-1" *ngIf="form.get('maxOccupancy')?.touched && form.get('maxOccupancy')?.invalid">
                Max occupancy must be at least 1.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Description</label>
              <textarea rows="3" class="form-control" formControlName="description" placeholder="Amenities and bed configuration"></textarea>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary flex-grow-1">
                {{ editingId ? 'Update Room Type' : 'Save Room Type' }}
              </button>
              <button type="button" class="btn btn-outline-secondary" *ngIf="editingId" (click)="resetForm()">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card p-4">
          <div class="d-flex justify-content-between align-items-center mb-3 gap-2">
            <h5 class="fw-bold mb-0">Configured Room Types ({{ filteredRoomTypes.length }})</h5>
            <input type="text" class="form-control w-auto" placeholder="Search room types..." [(ngModel)]="searchText">
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>ID</th>
                  <th>Type Name</th>
                  <th>Base Rate</th>
                  <th>Max Guests</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let rt of filteredRoomTypes">
                  <td>{{ rt.roomTypeId }}</td>
                  <td class="fw-semibold">{{ rt.typeName }}</td>
                  <td>&#8377;{{ rt.baseRate | number:'1.2-2' }}</td>
                  <td>{{ rt.maxOccupancy }}</td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-info me-1" (click)="selectedDetail = rt" title="Details">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(rt)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(rt)" title="Delete">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="filteredRoomTypes.length === 0">
                  <td colspan="5" class="text-center text-muted py-4">No room types match your search.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-backdrop-custom" *ngIf="selectedDetail">
      <div class="modal-card-custom">
        <div class="p-3 bg-primary text-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Room Type Details</h5>
          <button type="button" class="btn-close btn-close-white" (click)="selectedDetail = null"></button>
        </div>
        <div class="p-4">
          <p><strong>ID:</strong> {{ selectedDetail.roomTypeId }}</p>
          <p><strong>Name:</strong> {{ selectedDetail.typeName }}</p>
          <p><strong>Base Rate:</strong> &#8377;{{ selectedDetail.baseRate | number:'1.2-2' }} / night</p>
          <p><strong>Max Occupancy:</strong> {{ selectedDetail.maxOccupancy }} guests</p>
          <p class="mb-0"><strong>Description:</strong> {{ selectedDetail.description || 'N/A' }}</p>
        </div>
        <div class="px-4 py-3 bg-light text-end">
          <button class="btn btn-secondary" (click)="selectedDetail = null">Close</button>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Room Type"
      [message]="'Delete room type ' + (deleteTarget?.typeName || '') + '? This will fail if rooms are assigned to it.'"
      confirmLabel="Delete"
      (confirm)="executeDelete()"
      (cancel)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class RoomTypesComponent implements OnInit {
  roomTypes: RoomType[] = [];
  form: FormGroup;
  editingId: number | null = null;
  searchText = '';
  successMessage = '';
  errorMessage = '';
  selectedDetail: RoomType | null = null;
  deleteTarget: RoomType | null = null;

  constructor(private fb: FormBuilder, private roomTypeService: RoomTypeService) {
    this.form = this.fb.group({
      typeName: ['', [Validators.required, Validators.maxLength(80)]],
      baseRate: [2500, [Validators.required, Validators.min(1)]],
      maxOccupancy: [2, [Validators.required, Validators.min(1), Validators.max(10)]],
      description: ['', [Validators.maxLength(255)]]
    });
  }

  ngOnInit(): void {
    this.loadRoomTypes();
  }

  get filteredRoomTypes(): RoomType[] {
    const q = this.searchText.trim().toLowerCase();
    if (!q) return this.roomTypes;
    return this.roomTypes.filter(
      (rt) => rt.typeName.toLowerCase().includes(q) || (rt.description || '').toLowerCase().includes(q)
    );
  }

  loadRoomTypes(): void {
    this.roomTypeService.getAll().subscribe({
      next: (data) => (this.roomTypes = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    const payload: RoomType = this.form.value;

    const obs = this.editingId
      ? this.roomTypeService.update(this.editingId, payload)
      : this.roomTypeService.create(payload);

    obs.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Room type updated successfully.' : 'Room type created successfully.';
        this.resetForm();
        this.loadRoomTypes();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  edit(rt: RoomType): void {
    this.editingId = rt.roomTypeId ?? null;
    this.form.patchValue(rt);
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({ typeName: '', baseRate: 2500, maxOccupancy: 2, description: '' });
  }

  confirmDelete(rt: RoomType): void {
    this.deleteTarget = rt;
  }

  executeDelete(): void {
    if (!this.deleteTarget?.roomTypeId) return;
    this.roomTypeService.delete(this.deleteTarget.roomTypeId).subscribe({
      next: () => {
        this.successMessage = 'Room type deleted.';
        this.deleteTarget = null;
        this.loadRoomTypes();
      },
      error: (err) => {
        this.errorMessage = extractErrorMessage(err);
        this.deleteTarget = null;
      }
    });
  }
}
