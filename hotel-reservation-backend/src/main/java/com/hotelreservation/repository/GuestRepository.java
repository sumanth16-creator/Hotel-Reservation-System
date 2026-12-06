package com.hotelreservation.repository;

import com.hotelreservation.model.Guest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface GuestRepository extends JpaRepository<Guest, Long> {
    Optional<Guest> findByGuestCode(String guestCode);

    @Query("""
        SELECT g FROM Guest g
        WHERE LOWER(g.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(g.guestCode) LIKE LOWER(CONCAT('%', :q, '%'))
           OR g.phone LIKE CONCAT('%', :q, '%')
           OR LOWER(g.email) LIKE LOWER(CONCAT('%', :q, '%'))
    """)
    List<Guest> searchGuests(@Param("q") String query);
}
