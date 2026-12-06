package com.hotelreservation.controller;

import com.hotelreservation.model.Guest;
import com.hotelreservation.service.GuestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/guests")
@CrossOrigin(origins = "http://localhost:4200")
public class GuestController {

    private final GuestService guestService;

    public GuestController(GuestService guestService) {
        this.guestService = guestService;
    }

    @GetMapping
    public List<Guest> getAll(@RequestParam(value = "search", required = false) String search) {
        return guestService.getAll(search);
    }

    @GetMapping("/{id}")
    public Guest getById(@PathVariable Long id) {
        return guestService.getById(id);
    }

    @PostMapping
    public ResponseEntity<Guest> create(@Valid @RequestBody Guest guest) {
        return new ResponseEntity<>(guestService.create(guest), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public Guest update(@PathVariable Long id, @Valid @RequestBody Guest guest) {
        return guestService.update(id, guest);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        guestService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
