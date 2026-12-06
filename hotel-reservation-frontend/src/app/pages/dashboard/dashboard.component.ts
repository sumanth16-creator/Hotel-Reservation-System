import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReservationService } from '../../services/reservation.service';
import { RoomService } from '../../services/room.service';
import { HousekeepingService } from '../../services/housekeeping.service';
import { DashboardSummary, HousekeepingTask, Reservation, Room, extractErrorMessage } from '../../models/hotel.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold mb-1">Hotel Operations Dashboard</h3>
        <p class="text-muted mb-0">Live occupancy metrics, room readiness status, and housekeeping queue</p>
      </div>
      <div class="d-flex gap-2">
        <a routerLink="/reservations" class="btn btn-primary">
          <i class="bi bi-plus-circle me-1"></i>New Reservation
        </a>
        <button class="btn btn-outline-secondary" (click)="loadAll()">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>
    </div>

    <div *ngIf="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

    <div class="row g-3 mb-4" *ngIf="summary">
      <div class="col-md-3 col-sm-6">
        <div class="card p-3 border-start border-4 border-primary">
          <div class="text-muted small fw-semibold">TOTAL INVENTORY</div>
          <div class="fs-2 fw-bold">{{ summary.totalRooms }}</div>
          <div class="small text-success">{{ summary.availableRooms }} Ready / Available</div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="card p-3 border-start border-4 border-success">
          <div class="text-muted small fw-semibold">OCCUPIED ROOMS</div>
          <div class="fs-2 fw-bold">{{ summary.occupiedRooms }}</div>
          <div class="small text-muted">{{ summary.confirmedReservations }} Confirmed Upcoming</div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="card p-3 border-start border-4 border-warning">
          <div class="text-muted small fw-semibold">ROOMS IN CLEANING</div>
          <div class="fs-2 fw-bold text-warning-emphasis">{{ summary.cleaningRooms }}</div>
          <div class="small text-muted">{{ summary.pendingHousekeepingTasks }} Open Tasks</div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="card p-3 border-start border-4 border-danger">
          <div class="text-muted small fw-semibold">OUT OF SERVICE</div>
          <div class="fs-2 fw-bold text-danger">{{ summary.outOfServiceRooms }}</div>
          <div class="small text-muted">Today In: {{ summary.todaysCheckIns }} | Out: {{ summary.todaysCheckOuts }}</div>
        </div>
      </div>
    </div>

    <div class="card p-4 mb-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">Live Room Readiness Board</h5>
        <a routerLink="/rooms" class="btn btn-sm btn-outline-primary">Manage Rooms</a>
      </div>
      <div class="row g-3">
        <div class="col-xl-2 col-md-3 col-sm-4 col-6" *ngFor="let room of rooms">
          <div class="border rounded p-3 bg-white h-100 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="fw-bold fs-5">#{{ room.roomNumber }}</span>
                <span class="badge bg-light text-dark border">Fl {{ room.floor }}</span>
              </div>
              <div class="small text-muted mb-2">{{ room.roomType?.typeName }}</div>
            </div>
            <div>
              <app-status-badge [status]="room.roomStatus"></app-status-badge>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-lg-7">
        <div class="card p-4 h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Recent Reservations</h5>
            <a routerLink="/reservations" class="btn btn-sm btn-outline-primary">View All</a>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Res #</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Dates</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let res of reservations.slice(0, 5)">
                  <td class="fw-semibold">{{ res.reservationNumber }}</td>
                  <td>{{ res.guest?.fullName }}</td>
                  <td>#{{ res.room?.roomNumber }}</td>
                  <td class="small">{{ res.checkInDate }} &rarr; {{ res.checkOutDate }}</td>
                  <td><app-status-badge [status]="res.bookingStatus || ''"></app-status-badge></td>
                </tr>
                <tr *ngIf="reservations.length === 0">
                  <td colspan="5" class="text-center text-muted py-3">No reservations found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="card p-4 h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Open Housekeeping Tasks</h5>
            <a routerLink="/housekeeping" class="btn btn-sm btn-outline-primary">Task Board</a>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Room</th>
                  <th>Type</th>
                  <th>Assigned</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let t of openTasks.slice(0, 5)">
                  <td class="fw-bold">#{{ t.room?.roomNumber }}</td>
                  <td class="small">{{ t.taskType }}</td>
                  <td class="small">{{ t.assignedTo }}</td>
                  <td><app-status-badge [status]="t.taskStatus"></app-status-badge></td>
                </tr>
                <tr *ngIf="openTasks.length === 0">
                  <td colspan="4" class="text-center text-muted py-3">All rooms clean and ready!</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  summary: DashboardSummary | null = null;
  rooms: Room[] = [];
  reservations: Reservation[] = [];
  openTasks: HousekeepingTask[] = [];
  errorMessage = '';

  constructor(
    private reservationService: ReservationService,
    private roomService: RoomService,
    private housekeepingService: HousekeepingService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.errorMessage = '';
    this.reservationService.getDashboardSummary().subscribe({
      next: (data) => (this.summary = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
    this.roomService.getAll().subscribe({
      next: (data) => (this.rooms = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
    this.reservationService.getAll().subscribe({
      next: (data) => (this.reservations = data)
    });
    this.housekeepingService.getAll().subscribe({
      next: (data) => (this.openTasks = data.filter((t) => t.taskStatus !== 'COMPLETED'))
    });
  }
}
