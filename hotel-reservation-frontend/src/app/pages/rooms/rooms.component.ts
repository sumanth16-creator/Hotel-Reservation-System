import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RoomService } from '../../services/room.service';
import { RoomTypeService } from '../../services/room-type.service';
import { Room, RoomType, extractErrorMessage } from '../../models/hotel.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold mb-1">Room Inventory Management</h3>
        <p class="text-muted mb-0">Manage physical hotel rooms, floor assignments, active state, and operational readiness</p>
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
          <h5 class="fw-bold mb-3">{{ editingId ? 'Edit Room' : 'Add New Room' }}</h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Room Number *</label>
              <input type="text" class="form-control" formControlName="roomNumber" placeholder="e.g., 104">
              <div class="text-danger small mt-1" *ngIf="form.get('roomNumber')?.touched && form.get('roomNumber')?.invalid">
                Room number is required.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Floor *</label>
              <input type="number" class="form-control" formControlName="floor">
              <div class="text-danger small mt-1" *ngIf="form.get('floor')?.touched && form.get('floor')?.invalid">
                Floor number is required (0 or higher).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Room Type *</label>
              <select class="form-select" formControlName="roomTypeId">
                <option [ngValue]="null">-- Select Room Type --</option>
                <option *ngFor="let rt of roomTypes" [ngValue]="rt.roomTypeId">
                  {{ rt.typeName }} (&#8377;{{ rt.baseRate }}/night, Max {{ rt.maxOccupancy }})
                </option>
              </select>
              <div class="text-danger small mt-1" *ngIf="form.get('roomTypeId')?.touched && form.get('roomTypeId')?.invalid">
                Please select a room type.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Room Status *</label>
              <select class="form-select" formControlName="roomStatus">
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="OCCUPIED">OCCUPIED</option>
                <option value="CLEANING">CLEANING</option>
                <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
              </select>
            </div>

            <div class="form-check form-switch mb-3">
              <input class="form-check-input" type="checkbox" id="activeSwitch" formControlName="active">
              <label class="form-check-label fw-semibold" for="activeSwitch">Active in Inventory</label>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary flex-grow-1">
                {{ editingId ? 'Update Room' : 'Save Room' }}
              </button>
              <button type="button" class="btn btn-outline-secondary" *ngIf="editingId" (click)="resetForm()">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h5 class="fw-bold mb-0">Rooms ({{ filteredRooms.length }})</h5>
            <div class="d-flex gap-2">
              <input type="text" class="form-control" placeholder="Search room #..." [(ngModel)]="searchText">
              <select class="form-select" [(ngModel)]="statusFilter">
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="OCCUPIED">OCCUPIED</option>
                <option value="CLEANING">CLEANING</option>
                <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
              </select>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Room #</th>
                  <th>Floor</th>
                  <th>Category</th>
                  <th>Rate</th>
                  <th>Status</th>
                  <th>Active</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of filteredRooms">
                  <td class="fw-bold">#{{ r.roomNumber }}</td>
                  <td>Floor {{ r.floor }}</td>
                  <td>{{ r.roomType?.typeName }}</td>
                  <td>&#8377;{{ r.roomType?.baseRate | number:'1.0-0' }}</td>
                  <td><app-status-badge [status]="r.roomStatus"></app-status-badge></td>
                  <td>
                    <span class="badge" [ngClass]="r.active ? 'bg-success' : 'bg-secondary'">
                      {{ r.active ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-info me-1" (click)="selectedRoom = r" title="Details">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(r)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="toggleActive(r)" title="Toggle Active/Deactivate">
                      <i class="bi bi-power"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = r" title="Delete">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="filteredRooms.length === 0">
                  <td colspan="7" class="text-center text-muted py-4">No rooms found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-backdrop-custom" *ngIf="selectedRoom">
      <div class="modal-card-custom">
        <div class="p-3 bg-dark text-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Room #{{ selectedRoom.roomNumber }} Details</h5>
          <button type="button" class="btn-close btn-close-white" (click)="selectedRoom = null"></button>
        </div>
        <div class="p-4">
          <p><strong>Room Number:</strong> {{ selectedRoom.roomNumber }}</p>
          <p><strong>Floor:</strong> {{ selectedRoom.floor }}</p>
          <p><strong>Room Type:</strong> {{ selectedRoom.roomType?.typeName }}</p>
          <p><strong>Nightly Rate:</strong> &#8377;{{ selectedRoom.roomType?.baseRate | number:'1.2-2' }}</p>
          <p><strong>Max Occupancy:</strong> {{ selectedRoom.roomType?.maxOccupancy }}</p>
          <p><strong>Operational Status:</strong> <app-status-badge [status]="selectedRoom.roomStatus"></app-status-badge></p>
          <p class="mb-0"><strong>Inventory State:</strong> {{ selectedRoom.active ? 'Active' : 'Deactivated' }}</p>
        </div>
        <div class="px-4 py-3 bg-light text-end">
          <button class="btn btn-secondary" (click)="selectedRoom = null">Close</button>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Room"
      [message]="'Delete Room #' + (deleteTarget?.roomNumber || '') + '? Rooms with reservation or cleaning history cannot be deleted (deactivate instead).'"
      confirmLabel="Delete"
      (confirm)="executeDelete()"
      (cancel)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class RoomsComponent implements OnInit {
  rooms: Room[] = [];
  roomTypes: RoomType[] = [];
  form: FormGroup;
  editingId: number | null = null;
  searchText = '';
  statusFilter = 'ALL';
  successMessage = '';
  errorMessage = '';
  selectedRoom: Room | null = null;
  deleteTarget: Room | null = null;

  constructor(
    private fb: FormBuilder,
    private roomService: RoomService,
    private roomTypeService: RoomTypeService
  ) {
    this.form = this.fb.group({
      roomNumber: ['', [Validators.required, Validators.maxLength(20)]],
      floor: [1, [Validators.required, Validators.min(0)]],
      roomTypeId: [null, [Validators.required]],
      roomStatus: ['AVAILABLE', [Validators.required]],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  get filteredRooms(): Room[] {
    return this.rooms.filter((r) => {
      const matchesSearch =
        !this.searchText.trim() ||
        r.roomNumber.toLowerCase().includes(this.searchText.trim().toLowerCase()) ||
        (r.roomType?.typeName || '').toLowerCase().includes(this.searchText.trim().toLowerCase());
      const matchesStatus = this.statusFilter === 'ALL' || r.roomStatus === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  loadData(): void {
    this.roomService.getAll().subscribe({
      next: (data) => (this.rooms = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
    this.roomTypeService.getAll().subscribe({
      next: (data) => (this.roomTypes = data)
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    const payload: Room = this.form.value;
    const obs = this.editingId ? this.roomService.update(this.editingId, payload) : this.roomService.create(payload);

    obs.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Room updated successfully.' : 'Room added to inventory.';
        this.resetForm();
        this.loadData();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  edit(r: Room): void {
    this.editingId = r.roomId ?? null;
    this.form.patchValue({
      roomNumber: r.roomNumber,
      floor: r.floor,
      roomTypeId: r.roomType?.roomTypeId ?? r.roomTypeId,
      roomStatus: r.roomStatus,
      active: r.active
    });
  }

  toggleActive(r: Room): void {
    if (!r.roomId) return;
    const payload: Room = {
      roomNumber: r.roomNumber,
      floor: r.floor,
      roomTypeId: r.roomType?.roomTypeId ?? r.roomTypeId,
      roomStatus: r.active ? 'OUT_OF_SERVICE' : 'AVAILABLE',
      active: !r.active
    };
    this.roomService.update(r.roomId, payload).subscribe({
      next: () => {
        this.successMessage = `Room #${r.roomNumber} is now ${!r.active ? 'Active' : 'Deactivated'}.`;
        this.loadData();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({ roomNumber: '', floor: 1, roomTypeId: null, roomStatus: 'AVAILABLE', active: true });
  }

  executeDelete(): void {
    if (!this.deleteTarget?.roomId) return;
    this.roomService.delete(this.deleteTarget.roomId).subscribe({
      next: () => {
        this.successMessage = 'Room deleted.';
        this.deleteTarget = null;
        this.loadData();
      },
      error: (err) => {
        this.errorMessage = extractErrorMessage(err);
        this.deleteTarget = null;
      }
    });
  }
}
