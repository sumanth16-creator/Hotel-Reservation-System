package com.hotelreservation.service;

import com.hotelreservation.exception.BusinessValidationException;
import com.hotelreservation.exception.DuplicateResourceException;
import com.hotelreservation.exception.ResourceNotFoundException;
import com.hotelreservation.model.Room;
import com.hotelreservation.model.RoomType;
import com.hotelreservation.repository.HousekeepingTaskRepository;
import com.hotelreservation.repository.ReservationRepository;
import com.hotelreservation.repository.RoomRepository;
import com.hotelreservation.repository.RoomTypeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class RoomService {

    private static final Set<String> VALID_STATUSES = Set.of("AVAILABLE", "OCCUPIED", "CLEANING", "OUT_OF_SERVICE");

    private final RoomRepository roomRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final ReservationRepository reservationRepository;
    private final HousekeepingTaskRepository housekeepingTaskRepository;

    public RoomService(RoomRepository roomRepository,
                       RoomTypeRepository roomTypeRepository,
                       ReservationRepository reservationRepository,
                       HousekeepingTaskRepository housekeepingTaskRepository) {
        this.roomRepository = roomRepository;
        this.roomTypeRepository = roomTypeRepository;
        this.reservationRepository = reservationRepository;
        this.housekeepingTaskRepository = housekeepingTaskRepository;
    }

    public List<Room> getAll() {
        return roomRepository.findAll();
    }

    public Room getById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
    }

    public List<Room> getAvailableRooms(LocalDate from, LocalDate to) {
        if (from == null || to == null) {
            throw new BusinessValidationException("Both 'from' and 'to' dates are required.");
        }
        if (!to.isAfter(from)) {
            throw new BusinessValidationException("'to' date must be strictly after 'from' date.");
        }
        return roomRepository.findAvailableRooms(from, to);
    }

    public Room create(Room room) {
        String number = room.getRoomNumber().trim();
        roomRepository.findByRoomNumber(number).ifPresent(r -> {
            throw new DuplicateResourceException("Room number already exists: " + number);
        });
        RoomType type = resolveRoomType(room);
        room.setRoomNumber(number);
        room.setRoomType(type);
        room.setRoomStatus(normalizeStatus(room.getRoomStatus(), "AVAILABLE"));
        if (room.getActive() == null) {
            room.setActive(true);
        }
        return roomRepository.save(room);
    }

    public Room update(Long id, Room updated) {
        Room existing = getById(id);
        String number = updated.getRoomNumber().trim();
        roomRepository.findByRoomNumber(number).ifPresent(found -> {
            if (!found.getRoomId().equals(id)) {
                throw new DuplicateResourceException("Room number already exists: " + number);
            }
        });
        RoomType type = resolveRoomType(updated);
        existing.setRoomNumber(number);
        existing.setFloor(updated.getFloor());
        existing.setRoomType(type);
        if (updated.getRoomStatus() != null) {
            existing.setRoomStatus(normalizeStatus(updated.getRoomStatus(), existing.getRoomStatus()));
        }
        if (updated.getActive() != null) {
            existing.setActive(updated.getActive());
        }
        return roomRepository.save(existing);
    }

    public Room updateStatus(Long id, String status) {
        Room existing = getById(id);
        existing.setRoomStatus(normalizeStatus(status, existing.getRoomStatus()));
        return roomRepository.save(existing);
    }

    public void delete(Long id) {
        Room existing = getById(id);
        if (reservationRepository.existsByRoom_RoomId(id) || housekeepingTaskRepository.existsByRoom_RoomId(id)) {
            throw new DuplicateResourceException("Cannot delete Room " + existing.getRoomNumber() + " because it has reservation or housekeeping history. Deactivate it instead.");
        }
        roomRepository.delete(existing);
    }

    private RoomType resolveRoomType(Room room) {
        if (room.getRoomType() == null || room.getRoomType().getRoomTypeId() == null) {
            throw new BusinessValidationException("roomTypeId is required.");
        }
        Long rtId = room.getRoomType().getRoomTypeId();
        return roomTypeRepository.findById(rtId)
                .orElseThrow(() -> new ResourceNotFoundException("RoomType not found with id: " + rtId));
    }

    private String normalizeStatus(String status, String defaultVal) {
        if (status == null || status.isBlank()) return defaultVal;
        String upper = status.trim().toUpperCase();
        if (!VALID_STATUSES.contains(upper)) {
            throw new BusinessValidationException("Invalid roomStatus: " + status + ". Allowed: " + VALID_STATUSES);
        }
        return upper;
    }
}
