package com.hotelreservation.repository;

import com.hotelreservation.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    boolean existsByRoom_RoomId(Long roomId);
    boolean existsByGuest_GuestId(Long guestId);
    long countByBookingStatus(String bookingStatus);
    long countByCheckInDateAndBookingStatus(LocalDate checkInDate, String bookingStatus);
    long countByCheckOutDateAndBookingStatus(LocalDate checkOutDate, String bookingStatus);

    @Query("""
        SELECT res FROM Reservation res
        WHERE res.room.roomId = :roomId
          AND res.bookingStatus IN ('CONFIRMED', 'CHECKED_IN')
          AND (:excludeId IS NULL OR res.reservationId <> :excludeId)
          AND res.checkInDate < :checkOutDate
          AND res.checkOutDate > :checkInDate
    """)
    List<Reservation> findOverlappingReservations(
            @Param("roomId") Long roomId,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate,
            @Param("excludeId") Long excludeId
    );
}
