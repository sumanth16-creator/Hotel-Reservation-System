import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top">
      <div class="container-fluid px-4">
        <a class="navbar-brand fw-bold d-flex align-items-center gap-2" routerLink="/dashboard">
          <i class="bi bi-building-check text-warning fs-4"></i>
          <span>GrandStay PMS</span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="mainNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-1">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active fw-semibold">
                <i class="bi bi-speedometer2 me-1"></i>Dashboard
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/reservations" routerLinkActive="active fw-semibold">
                <i class="bi bi-calendar2-check me-1"></i>Reservations
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/housekeeping" routerLinkActive="active fw-semibold">
                <i class="bi bi-stars me-1"></i>Housekeeping
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/rooms" routerLinkActive="active fw-semibold">
                <i class="bi bi-door-open me-1"></i>Rooms
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/room-types" routerLinkActive="active fw-semibold">
                <i class="bi bi-tags me-1"></i>Room Types
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/guests" routerLinkActive="active fw-semibold">
                <i class="bi bi-people me-1"></i>Guests
              </a>
            </li>
          </ul>
          <span class="navbar-text small text-light opacity-75">
            Hospitality Operations Portal
          </span>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {}
