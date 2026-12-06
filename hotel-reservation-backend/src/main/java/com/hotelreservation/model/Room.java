package com.hotelreservation.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "room_id")
    private Long roomId;

    @NotBlank(message = "Room number is required")
    @Column(name = "room_number", nullable = false, unique = true, length = 20)
    private String roomNumber;

    @NotNull(message = "Floor is required")
    @Column(name = "floor", nullable = false)
    private Integer floor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    @Column(name = "room_status", nullable = false, length = 30)
    private String roomStatus = "AVAILABLE";

    @Column(name = "active", nullable = false)
    private Boolean active = true;

    public Room() {}

    @JsonProperty("roomTypeId")
    public Long getRoomTypeId() {
        return roomType != null ? roomType.getRoomTypeId() : null;
    }

    @JsonProperty("roomTypeId")
    public void setRoomTypeId(Long roomTypeId) {
        if (roomTypeId != null) {
            RoomType rt = new RoomType();
            rt.setRoomTypeId(roomTypeId);
            this.roomType = rt;
        }
    }

    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getFloor() { return floor; }
    public void setFloor(Integer floor) { this.floor = floor; }

    public RoomType getRoomType() { return roomType; }
    public void setRoomType(RoomType roomType) { this.roomType = roomType; }

    public String getRoomStatus() { return roomStatus; }
    public void setRoomStatus(String roomStatus) { this.roomStatus = roomStatus; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
