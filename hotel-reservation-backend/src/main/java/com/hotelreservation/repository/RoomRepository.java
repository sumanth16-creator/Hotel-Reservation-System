package com.hotelreservation.repository;

import com.hotelreservation.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomNumber(String roomNumber);
    boolean existsByRoomType_RoomTypeId(Long roomTypeId);
    long countByRoomStatus(String roomStatus);

    @Query("""
        SELECT r FROM Room r
        WHERE r.active = true
          AND r.roomStatus <> 'OUT_OF_SERVICE'
          AND r.roomId NOT IN (
              SELECT res.room.roomId FROM Reservation res
              WHERE res.bookingStatus IN ('CONFIRMED', 'CHECKED_IN')
                AND res.checkInDate < :toDate
                AND res.checkOutDate > :fromDate
          )
        ORDER BY r.roomNumber ASC
    """)
    List<Room> findAvailableRooms(@Param("fromDate") LocalDate fromDate, @Param("toDate") LocalDate toDate);
}
