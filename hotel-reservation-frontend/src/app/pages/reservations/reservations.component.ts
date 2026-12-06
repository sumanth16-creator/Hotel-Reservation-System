import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReservationService } from '../../services/reservation.service';
import { RoomService } from '../../services/room.service';
import { GuestService } from '../../services/guest.service';
import { Guest, Reservation, Room, extractErrorMessage } from '../../models/hotel.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold mb-1">Room Reservations & Front-Desk Operations</h3>
        <p class="text-muted mb-0">Check date-range availability, create/modify bookings, and manage Check-In / Check-Out</p>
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
          <h5 class="fw-bold mb-3">{{ editingId ? 'Modify Reservation' : 'New Room Reservation' }}</h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="row g-2 mb-2">
              <div class="col-6">
                <label class="form-label fw-semibold">Check-In Date *</label>
                <input type="date" class="form-control" formControlName="checkInDate">
              </div>
              <div class="col-6">
                <label class="form-label fw-semibold">Check-Out Date *</label>
                <input type="date" class="form-control" formControlName="checkOutDate">
              </div>
            </div>

            <div class="d-grid mb-3">
              <button type="button" class="btn btn-outline-primary btn-sm" (click)="checkDateAvailability()">
                <i class="bi bi-search me-1"></i>Check Available Rooms for Dates
              </button>
              <small class="text-muted mt-1" *ngIf="availabilityChecked">
                Found <strong>{{ availableRooms.length }}</strong> available room(s) for selected dates.
              </small>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Select Guest *</label>
              <select class="form-select" formControlName="guestId">
                <option [ngValue]="null">-- Choose Guest --</option>
                <option *ngFor="let g of guests" [ngValue]="g.guestId">
                  {{ g.guestCode }} - {{ g.fullName }} ({{ g.phone }})
                </option>
              </select>
              <div class="text-danger small" *ngIf="form.get('guestId')?.touched && form.get('guestId')?.invalid">
                Please select a guest.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Select Room *</label>
              <select class="form-select" formControlName="roomId">
                <option [ngValue]="null">-- Choose Room --</option>
                <option *ngFor="let r of displayedRooms" [ngValue]="r.roomId">
                  Room #{{ r.roomNumber }} - {{ r.roomType?.typeName }} (&#8377;{{ r.roomType?.baseRate }}/night, Max {{ r.roomType?.maxOccupancy }})
                </option>
              </select>
              <div class="text-danger small" *ngIf="form.get('roomId')?.touched && form.get('roomId')?.invalid">
                Please select a room.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Guest Count *</label>
              <input type="number" class="form-control" formControlName="guestCount" min="1">
              <div class="text-danger small" *ngIf="form.get('guestCount')?.touched && form.get('guestCount')?.invalid">
                At least 1 guest is required.
              </div>
            </div>

            <div class="alert alert-info py-2 px-3 small" *ngIf="estimatedTotal > 0">
              Estimated Stay Total: <strong>&#8377;{{ estimatedTotal | number:'1.2-2' }}</strong>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary flex-grow-1">
                {{ editingId ? 'Save Changes' : 'Confirm Reservation' }}
              </button>
              <button type="button" class="btn btn-outline-secondary" *ngIf="editingId" (click)="resetForm()">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h5 class="fw-bold mb-0">Reservations ({{ filteredReservations.length }})</h5>
            <select class="form-select w-auto" [(ngModel)]="statusFilter">
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="CHECKED_IN">CHECKED_IN</option>
              <option value="CHECKED_OUT">CHECKED_OUT</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Res #</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Stay Dates</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th class="text-end">Workflow Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let res of filteredReservations">
                  <td class="fw-semibold">{{ res.reservationNumber }}</td>
                  <td>{{ res.guest?.fullName }}</td>
                  <td class="fw-bold">#{{ res.room?.roomNumber }}</td>
                  <td class="small">{{ res.checkInDate }}<br>to {{ res.checkOutDate }}</td>
                  <td>&#8377;{{ res.totalAmount | number:'1.0-0' }}</td>
                  <td><app-status-badge [status]="res.bookingStatus || ''"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-info me-1" (click)="selectedReservation = res" title="Details">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button *ngIf="res.bookingStatus === 'CONFIRMED'"
                            class="btn btn-sm btn-success me-1" (click)="doCheckIn(res)" title="Check In">
                      Check-In
                    </button>
                    <button *ngIf="res.bookingStatus === 'CHECKED_IN'"
                            class="btn btn-sm btn-warning me-1" (click)="doCheckOut(res)" title="Check Out">
                      Check-Out
                    </button>
                    <button *ngIf="res.bookingStatus === 'CONFIRMED' || res.bookingStatus === 'CHECKED_IN'"
                            class="btn btn-sm btn-outline-primary me-1" (click)="edit(res)" title="Modify Dates">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button *ngIf="res.bookingStatus === 'CONFIRMED'"
                            class="btn btn-sm btn-outline-danger" (click)="cancelTarget = res" title="Cancel Reservation">
                      Cancel
                    </button>
                  </td>
                </tr>
                <tr *ngIf="filteredReservations.length === 0">
                  <td colspan="7" class="text-center text-muted py-4">No reservations found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-backdrop-custom" *ngIf="selectedReservation">
      <div class="modal-card-custom">
        <div class="p-3 bg-dark text-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Reservation {{ selectedReservation.reservationNumber }}</h5>
          <button type="button" class="btn-close btn-close-white" (click)="selectedReservation = null"></button>
        </div>
        <div class="p-4">
          <p><strong>Guest:</strong> {{ selectedReservation.guest?.fullName }} ({{ selectedReservation.guest?.guestCode }})</p>
          <p><strong>Phone / Email:</strong> {{ selectedReservation.guest?.phone }} | {{ selectedReservation.guest?.email }}</p>
          <p><strong>Room:</strong> #{{ selectedReservation.room?.roomNumber }} ({{ selectedReservation.room?.roomType?.typeName }})</p>
          <p><strong>Check-In:</strong> {{ selectedReservation.checkInDate }}</p>
          <p><strong>Check-Out:</strong> {{ selectedReservation.checkOutDate }}</p>
          <p><strong>Guests:</strong> {{ selectedReservation.guestCount }}</p>
          <p><strong>Total Amount:</strong> &#8377;{{ selectedReservation.totalAmount | number:'1.2-2' }}</p>
          <p class="mb-0"><strong>Status:</strong> <app-status-badge [status]="selectedReservation.bookingStatus || ''"></app-status-badge></p>
        </div>
        <div class="px-4 py-3 bg-light text-end">
          <button class="btn btn-secondary" (click)="selectedReservation = null">Close</button>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!cancelTarget"
      title="Cancel Reservation"
      [message]="'Cancel reservation ' + (cancelTarget?.reservationNumber || '') + '?'"
      confirmLabel="Yes, Cancel Booking"
      (confirm)="executeCancel()"
      (cancel)="cancelTarget = null">
    </app-confirm-dialog>
  `
})
export class ReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  allRooms: Room[] = [];
  availableRooms: Room[] = [];
  guests: Guest[] = [];
  form: FormGroup;
  editingId: number | null = null;
  availabilityChecked = false;
  statusFilter = 'ALL';
  successMessage = '';
  errorMessage = '';
  selectedReservation: Reservation | null = null;
  cancelTarget: Reservation | null = null;

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private roomService: RoomService,
    private guestService: GuestService
  ) {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    this.form = this.fb.group({
      checkInDate: [today, [Validators.required]],
      checkOutDate: [tomorrow, [Validators.required]],
      guestId: [null, [Validators.required]],
      roomId: [null, [Validators.required]],
      guestCount: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  get displayedRooms(): Room[] {
    return this.availabilityChecked ? this.availableRooms : this.allRooms.filter((r) => r.active);
  }

  get filteredReservations(): Reservation[] {
    if (this.statusFilter === 'ALL') return this.reservations;
    return this.reservations.filter((r) => r.bookingStatus === this.statusFilter);
  }

  get estimatedTotal(): number {
    const { checkInDate, checkOutDate, roomId } = this.form.value;
    if (!checkInDate || !checkOutDate || !roomId) return 0;
    const start = new Date(checkInDate).getTime();
    const end = new Date(checkOutDate).getTime();
    const nights = Math.round((end - start) / 86400000);
    if (nights <= 0) return 0;
    const room = this.allRooms.find((r) => r.roomId === Number(roomId));
    return room?.roomType?.baseRate ? nights * room.roomType.baseRate : 0;
  }

  loadAll(): void {
    this.reservationService.getAll().subscribe({
      next: (data) => (this.reservations = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
    this.roomService.getAll().subscribe({ next: (data) => (this.allRooms = data) });
    this.guestService.getAll().subscribe({ next: (data) => (this.guests = data) });
  }

  checkDateAvailability(): void {
    const { checkInDate, checkOutDate } = this.form.value;
    this.errorMessage = '';
    this.roomService.getAvailableRooms(checkInDate, checkOutDate).subscribe({
      next: (rooms) => {
        this.availableRooms = rooms;
        this.availabilityChecked = true;
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    const payload: Reservation = this.form.value;
    const obs = this.editingId
      ? this.reservationService.update(this.editingId, payload)
      : this.reservationService.create(payload);

    obs.subscribe({
      next: (saved) => {
        this.successMessage = this.editingId
          ? `Reservation ${saved.reservationNumber} updated.`
          : `Reservation ${saved.reservationNumber} confirmed!`;
        this.resetForm();
        this.loadAll();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  edit(res: Reservation): void {
    this.editingId = res.reservationId ?? null;
    this.availabilityChecked = false;
    this.form.patchValue({
      checkInDate: res.checkInDate,
      checkOutDate: res.checkOutDate,
      guestId: res.guest?.guestId ?? res.guestId,
      roomId: res.room?.roomId ?? res.roomId,
      guestCount: res.guestCount
    });
  }

  doCheckIn(res: Reservation): void {
    if (!res.reservationId) return;
    this.reservationService.checkIn(res.reservationId).subscribe({
      next: () => {
        this.successMessage = `Guest checked in to Room #${res.room?.roomNumber}. Room status is now OCCUPIED.`;
        this.loadAll();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  doCheckOut(res: Reservation): void {
    if (!res.reservationId) return;
    this.reservationService.checkOut(res.reservationId).subscribe({
      next: () => {
        this.successMessage = `Guest checked out. Room #${res.room?.roomNumber} moved to CLEANING and a housekeeping task was created.`;
        this.loadAll();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  executeCancel(): void {
    if (!this.cancelTarget?.reservationId) return;
    this.reservationService.cancel(this.cancelTarget.reservationId).subscribe({
      next: () => {
        this.successMessage = `Reservation ${this.cancelTarget?.reservationNumber} cancelled.`;
        this.cancelTarget = null;
        this.loadAll();
      },
      error: (err) => {
        this.errorMessage = extractErrorMessage(err);
        this.cancelTarget = null;
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.availabilityChecked = false;
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    this.form.reset({ checkInDate: today, checkOutDate: tomorrow, guestId: null, roomId: null, guestCount: 1 });
  }
}
