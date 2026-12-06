package com.hotelreservation.service;

import com.hotelreservation.exception.BusinessValidationException;
import com.hotelreservation.exception.DuplicateResourceException;
import com.hotelreservation.exception.ResourceNotFoundException;
import com.hotelreservation.model.Guest;
import com.hotelreservation.model.HousekeepingTask;
import com.hotelreservation.model.Reservation;
import com.hotelreservation.model.Room;
import com.hotelreservation.repository.GuestRepository;
import com.hotelreservation.repository.HousekeepingTaskRepository;
import com.hotelreservation.repository.ReservationRepository;
import com.hotelreservation.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final GuestRepository guestRepository;
    private final RoomRepository roomRepository;
    private final HousekeepingTaskRepository housekeepingTaskRepository;

    public ReservationService(ReservationRepository reservationRepository,
                              GuestRepository guestRepository,
                              RoomRepository roomRepository,
                              HousekeepingTaskRepository housekeepingTaskRepository) {
        this.reservationRepository = reservationRepository;
        this.guestRepository = guestRepository;
        this.roomRepository = roomRepository;
        this.housekeepingTaskRepository = housekeepingTaskRepository;
    }

    public List<Reservation> getAll() {
        return reservationRepository.findAll();
    }

    public Reservation getById(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + id));
    }

    @Transactional
    public Reservation create(Reservation request) {
        Guest guest = resolveGuest(request);
        Room room = resolveRoom(request);
        validateReservationRules(request, room, null);

        if (request.getReservationNumber() == null || request.getReservationNumber().isBlank()) {
            request.setReservationNumber("RES-2026-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        }
        request.setGuest(guest);
        request.setRoom(room);
        request.setBookingStatus("CONFIRMED");
        request.setTotalAmount(calculateTotal(request.getCheckInDate(), request.getCheckOutDate(), room));
        return reservationRepository.save(request);
    }

    @Transactional
    public Reservation update(Long id, Reservation request) {
        Reservation existing = getById(id);
        if ("CHECKED_OUT".equals(existing.getBookingStatus()) || "CANCELLED".equals(existing.getBookingStatus())) {
            throw new BusinessValidationException("Cannot modify a reservation that is already " + existing.getBookingStatus());
        }
        Guest guest = resolveGuest(request);
        Room room = resolveRoom(request);
        validateReservationRules(request, room, id);

        existing.setGuest(guest);
        existing.setRoom(room);
        existing.setCheckInDate(request.getCheckInDate());
        existing.setCheckOutDate(request.getCheckOutDate());
        existing.setGuestCount(request.getGuestCount());
        existing.setTotalAmount(calculateTotal(request.getCheckInDate(), request.getCheckOutDate(), room));
        return reservationRepository.save(existing);
    }

    @Transactional
    public Reservation checkIn(Long id) {
        Reservation reservation = getById(id);
        if (!"CONFIRMED".equals(reservation.getBookingStatus())) {
            throw new BusinessValidationException("Only CONFIRMED reservations can be checked in. Current status: " + reservation.getBookingStatus());
        }
        Room room = reservation.getRoom();
        if (!"AVAILABLE".equals(room.getRoomStatus())) {
            throw new DuplicateResourceException("Room " + room.getRoomNumber() + " is currently " + room.getRoomStatus() + " and not ready for check-in.");
        }
        reservation.setBookingStatus("CHECKED_IN");
        room.setRoomStatus("OCCUPIED");
        roomRepository.save(room);
        return reservationRepository.save(reservation);
    }

    @Transactional
    public Reservation checkOut(Long id) {
        Reservation reservation = getById(id);
        if (!"CHECKED_IN".equals(reservation.getBookingStatus())) {
            throw new BusinessValidationException("Only CHECKED_IN reservations can be checked out. Current status: " + reservation.getBookingStatus());
        }
        reservation.setBookingStatus("CHECKED_OUT");
        Room room = reservation.getRoom();
        room.setRoomStatus("CLEANING");
        roomRepository.save(room);
        Reservation saved = reservationRepository.save(reservation);

        HousekeepingTask task = housekeepingTaskRepository
                .findFirstByReservation_ReservationIdAndTaskStatusNot(id, "COMPLETED")
                .orElseGet(HousekeepingTask::new);
        task.setRoom(room);
        task.setReservation(saved);
        task.setTaskDate(LocalDate.now());
        task.setTaskType("CHECKOUT_CLEANING");
        if (task.getAssignedTo() == null || task.getAssignedTo().isBlank()) {
            task.setAssignedTo("Front Desk Queue");
        }
        task.setTaskStatus("PENDING");
        task.setRemarks("Auto-created on check-out for " + saved.getReservationNumber());
        housekeepingTaskRepository.save(task);

        return saved;
    }

    @Transactional
    public Reservation cancel(Long id) {
        Reservation reservation = getById(id);
        if (!"CONFIRMED".equals(reservation.getBookingStatus())) {
            throw new BusinessValidationException("Only CONFIRMED reservations can be cancelled. Current status: " + reservation.getBookingStatus());
        }
        reservation.setBookingStatus("CANCELLED");
        return reservationRepository.save(reservation);
    }

    @Transactional
    public void delete(Long id) {
        Reservation existing = getById(id);
        if ("CHECKED_IN".equals(existing.getBookingStatus())) {
            throw new DuplicateResourceException("Cannot delete an active CHECKED_IN reservation. Check out first.");
        }
        reservationRepository.delete(existing);
    }

    private void validateReservationRules(Reservation req, Room room, Long excludeReservationId) {
        if (req.getCheckInDate() == null || req.getCheckOutDate() == null) {
            throw new BusinessValidationException("Check-in and check-out dates are required.");
        }
        if (!req.getCheckOutDate().isAfter(req.getCheckInDate())) {
            throw new BusinessValidationException("Check-out date must be after check-in date.");
        }
        if (!Boolean.TRUE.equals(room.getActive()) || "OUT_OF_SERVICE".equalsIgnoreCase(room.getRoomStatus())) {
            throw new BusinessValidationException("Room " + room.getRoomNumber() + " is inactive or out of service.");
        }
        if (req.getGuestCount() == null || req.getGuestCount() < 1 || req.getGuestCount() > room.getRoomType().getMaxOccupancy()) {
            throw new BusinessValidationException("Guest count (" + req.getGuestCount() + ") exceeds room max occupancy (" + room.getRoomType().getMaxOccupancy() + ").");
        }
        List<Reservation> overlaps = reservationRepository.findOverlappingReservations(
                room.getRoomId(), req.getCheckInDate(), req.getCheckOutDate(), excludeReservationId
        );
        if (!overlaps.isEmpty()) {
            throw new DuplicateResourceException("Room " + room.getRoomNumber() + " already has an overlapping reservation (" + overlaps.get(0).getReservationNumber() + ").");
        }
    }

    private BigDecimal calculateTotal(LocalDate checkIn, LocalDate checkOut, Room room) {
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        return room.getRoomType().getBaseRate().multiply(BigDecimal.valueOf(nights));
    }

    private Guest resolveGuest(Reservation req) {
        if (req.getGuest() == null || req.getGuest().getGuestId() == null) {
            throw new BusinessValidationException("guestId is required.");
        }
        Long guestId = req.getGuest().getGuestId();
        return guestRepository.findById(guestId)
                .orElseThrow(() -> new ResourceNotFoundException("Guest not found with id: " + guestId));
    }

    private Room resolveRoom(Reservation req) {
        if (req.getRoom() == null || req.getRoom().getRoomId() == null) {
            throw new BusinessValidationException("roomId is required.");
        }
        Long roomId = req.getRoom().getRoomId();
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
    }
}
