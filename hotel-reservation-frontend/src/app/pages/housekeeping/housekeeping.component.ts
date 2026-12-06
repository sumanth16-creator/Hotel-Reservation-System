import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HousekeepingService } from '../../services/housekeeping.service';
import { RoomService } from '../../services/room.service';
import { HousekeepingTask, Room, extractErrorMessage } from '../../models/hotel.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-housekeeping',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold mb-1">Housekeeping & Room Readiness Board</h3>
        <p class="text-muted mb-0">Track post-checkout sanitization, assign attendants, and mark rooms ready for check-in</p>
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
          <h5 class="fw-bold mb-3">{{ editingId ? 'Update Housekeeping Task' : 'Create Housekeeping Task' }}</h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Room *</label>
              <select class="form-select" formControlName="roomId">
                <option [ngValue]="null">-- Select Room --</option>
                <option *ngFor="let r of rooms" [ngValue]="r.roomId">
                  Room #{{ r.roomNumber }} ({{ r.roomStatus }})
                </option>
              </select>
              <div class="text-danger small" *ngIf="form.get('roomId')?.touched && form.get('roomId')?.invalid">
                Please select a room.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Task Date *</label>
              <input type="date" class="form-control" formControlName="taskDate">
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Task Type *</label>
              <select class="form-select" formControlName="taskType">
                <option value="CHECKOUT_CLEANING">CHECKOUT_CLEANING</option>
                <option value="ROUTINE_CLEANING">ROUTINE_CLEANING</option>
                <option value="DEEP_CLEANING">DEEP_CLEANING</option>
                <option value="MAINTENANCE_CHECK">MAINTENANCE_CHECK</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Assigned Staff *</label>
              <input type="text" class="form-control" formControlName="assignedTo" placeholder="Staff member name">
              <div class="text-danger small" *ngIf="form.get('assignedTo')?.touched && form.get('assignedTo')?.invalid">
                Assigned staff name is required.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Task Status *</label>
              <select class="form-select" formControlName="taskStatus">
                <option value="PENDING">PENDING</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Remarks</label>
              <textarea rows="2" class="form-control" formControlName="remarks" placeholder="Cleaning notes or instructions"></textarea>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary flex-grow-1">
                {{ editingId ? 'Update Task' : 'Create Task' }}
              </button>
              <button type="button" class="btn btn-outline-secondary" *ngIf="editingId" (click)="resetForm()">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h5 class="fw-bold mb-0">Housekeeping Tasks ({{ tasks.length }})</h5>
            <div class="btn-group">
              <button class="btn btn-sm" [ngClass]="statusFilter === 'ALL' ? 'btn-dark' : 'btn-outline-dark'" (click)="setFilter('ALL')">All</button>
              <button class="btn btn-sm" [ngClass]="statusFilter === 'PENDING' ? 'btn-warning' : 'btn-outline-warning'" (click)="setFilter('PENDING')">Pending</button>
              <button class="btn btn-sm" [ngClass]="statusFilter === 'IN_PROGRESS' ? 'btn-info' : 'btn-outline-info'" (click)="setFilter('IN_PROGRESS')">In Progress</button>
              <button class="btn btn-sm" [ngClass]="statusFilter === 'COMPLETED' ? 'btn-success' : 'btn-outline-success'" (click)="setFilter('COMPLETED')">Completed</button>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Task #</th>
                  <th>Room</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let t of tasks">
                  <td>{{ t.taskId }}</td>
                  <td class="fw-bold">#{{ t.room?.roomNumber }}</td>
                  <td class="small">{{ t.taskDate }}</td>
                  <td class="small">{{ t.taskType }}</td>
                  <td>{{ t.assignedTo }}</td>
                  <td><app-status-badge [status]="t.taskStatus"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <button *ngIf="t.taskStatus !== 'COMPLETED'"
                            class="btn btn-sm btn-success me-1" (click)="markDone(t)" title="Complete & Mark Room Ready">
                      <i class="bi bi-check2-circle me-1"></i>Complete
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(t)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="deleteTarget = t" title="Delete">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="tasks.length === 0">
                  <td colspan="7" class="text-center text-muted py-4">No housekeeping tasks found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Housekeeping Task"
      [message]="'Delete housekeeping task #' + (deleteTarget?.taskId || '') + '?'"
      confirmLabel="Delete"
      (confirm)="executeDelete()"
      (cancel)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class HousekeepingComponent implements OnInit {
  tasks: HousekeepingTask[] = [];
  rooms: Room[] = [];
  form: FormGroup;
  editingId: number | null = null;
  statusFilter = 'ALL';
  successMessage = '';
  errorMessage = '';
  deleteTarget: HousekeepingTask | null = null;

  constructor(
    private fb: FormBuilder,
    private housekeepingService: HousekeepingService,
    private roomService: RoomService
  ) {
    const today = new Date().toISOString().split('T')[0];
    this.form = this.fb.group({
      roomId: [null, [Validators.required]],
      taskDate: [today, [Validators.required]],
      taskType: ['CHECKOUT_CLEANING', [Validators.required]],
      assignedTo: ['', [Validators.required]],
      taskStatus: ['PENDING', [Validators.required]],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.housekeepingService.getAll(this.statusFilter).subscribe({
      next: (data) => (this.tasks = data),
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
    this.roomService.getAll().subscribe({ next: (data) => (this.rooms = data) });
  }

  setFilter(status: string): void {
    this.statusFilter = status;
    this.loadAll();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    const payload: HousekeepingTask = this.form.value;
    const obs = this.editingId
      ? this.housekeepingService.update(this.editingId, payload)
      : this.housekeepingService.create(payload);

    obs.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Task updated.' : 'Housekeeping task created.';
        this.resetForm();
        this.loadAll();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  markDone(t: HousekeepingTask): void {
    if (!t.taskId) return;
    this.housekeepingService.complete(t.taskId).subscribe({
      next: () => {
        this.successMessage = `Task completed! Room #${t.room?.roomNumber} is now AVAILABLE (Ready).`;
        this.loadAll();
      },
      error: (err) => (this.errorMessage = extractErrorMessage(err))
    });
  }

  edit(t: HousekeepingTask): void {
    this.editingId = t.taskId ?? null;
    this.form.patchValue({
      roomId: t.room?.roomId ?? t.roomId,
      taskDate: t.taskDate,
      taskType: t.taskType,
      assignedTo: t.assignedTo,
      taskStatus: t.taskStatus,
      remarks: t.remarks
    });
  }

  resetForm(): void {
    this.editingId = null;
    const today = new Date().toISOString().split('T')[0];
    this.form.reset({
      roomId: null,
      taskDate: today,
      taskType: 'CHECKOUT_CLEANING',
      assignedTo: '',
      taskStatus: 'PENDING',
      remarks: ''
    });
  }

  executeDelete(): void {
    if (!this.deleteTarget?.taskId) return;
    this.housekeepingService.delete(this.deleteTarget.taskId).subscribe({
      next: () => {
        this.successMessage = 'Task deleted.';
        this.deleteTarget = null;
        this.loadAll();
      },
      error: (err) => {
        this.errorMessage = extractErrorMessage(err);
        this.deleteTarget = null;
      }
    });
  }
}
