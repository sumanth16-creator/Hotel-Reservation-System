package com.hotelreservation.service;

import com.hotelreservation.exception.DuplicateResourceException;
import com.hotelreservation.exception.ResourceNotFoundException;
import com.hotelreservation.model.Guest;
import com.hotelreservation.repository.GuestRepository;
import com.hotelreservation.repository.ReservationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class GuestService {

    private final GuestRepository guestRepository;
    private final ReservationRepository reservationRepository;

    public GuestService(GuestRepository guestRepository, ReservationRepository reservationRepository) {
        this.guestRepository = guestRepository;
        this.reservationRepository = reservationRepository;
    }

    public List<Guest> getAll(String search) {
        if (search != null && !search.isBlank()) {
            return guestRepository.searchGuests(search.trim());
        }
        return guestRepository.findAll();
    }

    public Guest getById(Long id) {
        return guestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Guest not found with id: " + id));
    }

    public Guest create(Guest guest) {
        if (guest.getGuestCode() == null || guest.getGuestCode().isBlank()) {
            guest.setGuestCode("GST-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        } else {
            guest.setGuestCode(guest.getGuestCode().trim().toUpperCase());
            guestRepository.findByGuestCode(guest.getGuestCode()).ifPresent(g -> {
                throw new DuplicateResourceException("Guest code already exists: " + guest.getGuestCode());
            });
        }
        return guestRepository.save(guest);
    }

    public Guest update(Long id, Guest updated) {
        Guest existing = getById(id);
        if (updated.getGuestCode() != null && !updated.getGuestCode().isBlank()) {
            String code = updated.getGuestCode().trim().toUpperCase();
            guestRepository.findByGuestCode(code).ifPresent(found -> {
                if (!found.getGuestId().equals(id)) {
                    throw new DuplicateResourceException("Guest code already in use: " + code);
                }
            });
            existing.setGuestCode(code);
        }
        existing.setFullName(updated.getFullName());
        existing.setPhone(updated.getPhone());
        existing.setEmail(updated.getEmail());
        existing.setAddress(updated.getAddress());
        existing.setIdentityType(updated.getIdentityType());
        existing.setIdentityReference(updated.getIdentityReference());
        return guestRepository.save(existing);
    }

    public void delete(Long id) {
        Guest existing = getById(id);
        if (reservationRepository.existsByGuest_GuestId(id)) {
            throw new DuplicateResourceException("Cannot delete Guest '" + existing.getFullName() + "' because reservations exist for this guest.");
        }
        guestRepository.delete(existing);
    }
}
