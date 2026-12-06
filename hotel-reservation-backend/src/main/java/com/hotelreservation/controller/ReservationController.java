package com.hotelreservation.controller;

import com.hotelreservation.model.Reservation;
import com.hotelreservation.repository.HousekeepingTaskRepository;
import com.hotelreservation.repository.ReservationRepository;
import com.hotelreservation.repository.RoomRepository;
import com.hotelreservation.service.ReservationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "http://localhost:4200")
public class ReservationController {

    private final ReservationService reservationService;
    private final RoomRepository roomRepository;
    private final ReservationRepository reservationRepository;
    private final HousekeepingTaskRepository housekeepingTaskRepository;

    public ReservationController(ReservationService reservationService,
                                 RoomRepository roomRepository,
                                 ReservationRepository reservationRepository,
                                 HousekeepingTaskRepository housekeepingTaskRepository) {
        this.reservationService = reservationService;
        this.roomRepository = roomRepository;
        this.reservationRepository = reservationRepository;
        this.housekeepingTaskRepository = housekeepingTaskRepository;
    }

    @GetMapping
    public List<Reservation> getAll() {
        return reservationService.getAll();
    }

    @GetMapping("/{id}")
    public Reservation getById(@PathVariable Long id) {
        return reservationService.getById(id);
    }

    @GetMapping("/dashboard-summary")
    public Map<String, Object> getDashboardSummary() {
        LocalDate today = LocalDate.now();
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalRooms", roomRepository.count());
        summary.put("availableRooms", roomRepository.countByRoomStatus("AVAILABLE"));
        summary.put("occupiedRooms", roomRepository.countByRoomStatus("OCCUPIED"));
        summary.put("cleaningRooms", roomRepository.countByRoomStatus("CLEANING"));
        summary.put("outOfServiceRooms", roomRepository.countByRoomStatus("OUT_OF_SERVICE"));
        summary.put("confirmedReservations", reservationRepository.countByBookingStatus("CONFIRMED"));
        summary.put("checkedInReservations", reservationRepository.countByBookingStatus("CHECKED_IN"));
        summary.put("todaysCheckIns", reservationRepository.countByCheckInDateAndBookingStatus(today, "CONFIRMED"));
        summary.put("todaysCheckOuts", reservationRepository.countByCheckOutDateAndBookingStatus(today, "CHECKED_IN"));
        summary.put("pendingHousekeepingTasks", housekeepingTaskRepository.countByTaskStatusNot("COMPLETED"));
        return summary;
    }

    @PostMapping
    public ResponseEntity<Reservation> create(@Valid @RequestBody Reservation reservation) {
        return new ResponseEntity<>(reservationService.create(reservation), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public Reservation update(@PathVariable Long id, @Valid @RequestBody Reservation reservation) {
        return reservationService.update(id, reservation);
    }

    @PutMapping("/{id}/check-in")
    public Reservation checkIn(@PathVariable Long id) {
        return reservationService.checkIn(id);
    }

    @PutMapping("/{id}/check-out")
    public Reservation checkOut(@PathVariable Long id) {
        return reservationService.checkOut(id);
    }

    @PutMapping("/{id}/cancel")
    public Reservation cancel(@PathVariable Long id) {
        return reservationService.cancel(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reservationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
