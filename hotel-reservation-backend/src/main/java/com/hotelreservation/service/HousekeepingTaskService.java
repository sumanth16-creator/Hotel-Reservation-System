package com.hotelreservation.service;

import com.hotelreservation.exception.BusinessValidationException;
import com.hotelreservation.exception.ResourceNotFoundException;
import com.hotelreservation.model.HousekeepingTask;
import com.hotelreservation.model.Reservation;
import com.hotelreservation.model.Room;
import com.hotelreservation.repository.HousekeepingTaskRepository;
import com.hotelreservation.repository.ReservationRepository;
import com.hotelreservation.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class HousekeepingTaskService {

    private static final Set<String> VALID_STATUSES = Set.of("PENDING", "IN_PROGRESS", "COMPLETED");

    private final HousekeepingTaskRepository taskRepository;
    private final RoomRepository roomRepository;
    private final ReservationRepository reservationRepository;

    public HousekeepingTaskService(HousekeepingTaskRepository taskRepository,
                                   RoomRepository roomRepository,
                                   ReservationRepository reservationRepository) {
        this.taskRepository = taskRepository;
        this.roomRepository = roomRepository;
        this.reservationRepository = reservationRepository;
    }

    public List<HousekeepingTask> getAll(String status) {
        if (status != null && !status.isBlank()) {
            return taskRepository.findByTaskStatus(status.trim().toUpperCase());
        }
        return taskRepository.findAll();
    }

    public HousekeepingTask getById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("HousekeepingTask not found with id: " + id));
    }

    @Transactional
    public HousekeepingTask create(HousekeepingTask request) {
        Room room = resolveRoom(request);
        Reservation reservation = resolveOptionalReservation(request);

        request.setRoom(room);
        request.setReservation(reservation);
        if (request.getTaskDate() == null) {
            request.setTaskDate(LocalDate.now());
        }
        String status = normalizeStatus(request.getTaskStatus(), "PENDING");
        request.setTaskStatus(status);

        if (!"COMPLETED".equals(status) && "AVAILABLE".equals(room.getRoomStatus())) {
            room.setRoomStatus("CLEANING");
            roomRepository.save(room);
        }
        return taskRepository.save(request);
    }

    @Transactional
    public HousekeepingTask update(Long id, HousekeepingTask updated) {
        HousekeepingTask existing = getById(id);
        Room room = updated.getRoom() != null && updated.getRoom().getRoomId() != null
                ? resolveRoom(updated) : existing.getRoom();

        existing.setRoom(room);
        if (updated.getReservation() != null && updated.getReservation().getReservationId() != null) {
            existing.setReservation(resolveOptionalReservation(updated));
        }
        if (updated.getTaskDate() != null) {
            existing.setTaskDate(updated.getTaskDate());
        }
        if (updated.getTaskType() != null && !updated.getTaskType().isBlank()) {
            existing.setTaskType(updated.getTaskType());
        }
        if (updated.getAssignedTo() != null && !updated.getAssignedTo().isBlank()) {
            existing.setAssignedTo(updated.getAssignedTo());
        }
        existing.setRemarks(updated.getRemarks());

        String newStatus = normalizeStatus(updated.getTaskStatus(), existing.getTaskStatus());
        existing.setTaskStatus(newStatus);
        HousekeepingTask saved = taskRepository.save(existing);

        syncRoomReadiness(room);
        return saved;
    }

    @Transactional
    public HousekeepingTask markCompleted(Long id) {
        HousekeepingTask existing = getById(id);
        existing.setTaskStatus("COMPLETED");
        HousekeepingTask saved = taskRepository.save(existing);
        syncRoomReadiness(existing.getRoom());
        return saved;
    }

    public void delete(Long id) {
        HousekeepingTask existing = getById(id);
        taskRepository.delete(existing);
    }

    private void syncRoomReadiness(Room room) {
        long openTasks = taskRepository.countByRoom_RoomIdAndTaskStatusNot(room.getRoomId(), "COMPLETED");
        if (openTasks == 0 && "CLEANING".equals(room.getRoomStatus())) {
            room.setRoomStatus("AVAILABLE");
            roomRepository.save(room);
        }
    }

    private Room resolveRoom(HousekeepingTask req) {
        if (req.getRoom() == null || req.getRoom().getRoomId() == null) {
            throw new BusinessValidationException("roomId is required.");
        }
        Long roomId = req.getRoom().getRoomId();
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
    }

    private Reservation resolveOptionalReservation(HousekeepingTask req) {
        if (req.getReservation() == null || req.getReservation().getReservationId() == null) {
            return null;
        }
        Long resId = req.getReservation().getReservationId();
        return reservationRepository.findById(resId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + resId));
    }

    private String normalizeStatus(String status, String defaultVal) {
        if (status == null || status.isBlank()) return defaultVal;
        String upper = status.trim().toUpperCase();
        if (!VALID_STATUSES.contains(upper)) {
            throw new BusinessValidationException("Invalid taskStatus: " + status + ". Allowed: " + VALID_STATUSES);
        }
        return upper;
    }
}
