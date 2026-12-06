package com.hotelreservation.service;

import com.hotelreservation.exception.DuplicateResourceException;
import com.hotelreservation.exception.ResourceNotFoundException;
import com.hotelreservation.model.RoomType;
import com.hotelreservation.repository.RoomRepository;
import com.hotelreservation.repository.RoomTypeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomTypeService {

    private final RoomTypeRepository roomTypeRepository;
    private final RoomRepository roomRepository;

    public RoomTypeService(RoomTypeRepository roomTypeRepository, RoomRepository roomRepository) {
        this.roomTypeRepository = roomTypeRepository;
        this.roomRepository = roomRepository;
    }

    public List<RoomType> getAll() {
        return roomTypeRepository.findAll();
    }

    public RoomType getById(Long id) {
        return roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("RoomType not found with id: " + id));
    }

    public RoomType create(RoomType roomType) {
        roomTypeRepository.findByTypeNameIgnoreCase(roomType.getTypeName().trim())
                .ifPresent(existing -> {
                    throw new DuplicateResourceException("Room type already exists: " + roomType.getTypeName());
                });
        roomType.setTypeName(roomType.getTypeName().trim());
        return roomTypeRepository.save(roomType);
    }

    public RoomType update(Long id, RoomType updated) {
        RoomType existing = getById(id);
        roomTypeRepository.findByTypeNameIgnoreCase(updated.getTypeName().trim())
                .ifPresent(found -> {
                    if (!found.getRoomTypeId().equals(id)) {
                        throw new DuplicateResourceException("Room type name already in use: " + updated.getTypeName());
                    }
                });
        existing.setTypeName(updated.getTypeName().trim());
        existing.setDescription(updated.getDescription());
        existing.setBaseRate(updated.getBaseRate());
        existing.setMaxOccupancy(updated.getMaxOccupancy());
        return roomTypeRepository.save(existing);
    }

    public void delete(Long id) {
        RoomType existing = getById(id);
        if (roomRepository.existsByRoomType_RoomTypeId(id)) {
            throw new DuplicateResourceException("Cannot delete RoomType '" + existing.getTypeName() + "' because rooms are assigned to it.");
        }
        roomTypeRepository.delete(existing);
    }
}
