package com.hotelreservation.repository;

import com.hotelreservation.model.HousekeepingTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface HousekeepingTaskRepository extends JpaRepository<HousekeepingTask, Long> {
    boolean existsByRoom_RoomId(Long roomId);
    long countByTaskStatusNot(String taskStatus);
    List<HousekeepingTask> findByTaskStatus(String taskStatus);
    Optional<HousekeepingTask> findFirstByReservation_ReservationIdAndTaskStatusNot(Long reservationId, String taskStatus);
    long countByRoom_RoomIdAndTaskStatusNot(Long roomId, String taskStatus);
}
