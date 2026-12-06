package com.hotelreservation.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Entity
@Table(name = "housekeeping_tasks")
public class HousekeepingTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "task_id")
    private Long taskId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "reservation_id", nullable = true)
    private Reservation reservation;

    @NotNull(message = "Task date is required")
    @Column(name = "task_date", nullable = false)
    private LocalDate taskDate;

    @NotBlank(message = "Task type is required")
    @Column(name = "task_type", nullable = false, length = 50)
    private String taskType;

    @NotBlank(message = "Assigned staff is required")
    @Column(name = "assigned_to", nullable = false, length = 100)
    private String assignedTo;

    @Column(name = "task_status", nullable = false, length = 30)
    private String taskStatus = "PENDING";

    @Column(name = "remarks", length = 255)
    private String remarks;

    public HousekeepingTask() {}

    @JsonProperty("roomId")
    public Long getRoomId() {
        return room != null ? room.getRoomId() : null;
    }

    @JsonProperty("roomId")
    public void setRoomId(Long roomId) {
        if (roomId != null) {
            Room r = new Room();
            r.setRoomId(roomId);
            this.room = r;
        }
    }

    @JsonProperty("reservationId")
    public Long getReservationId() {
        return reservation != null ? reservation.getReservationId() : null;
    }

    @JsonProperty("reservationId")
    public void setReservationId(Long reservationId) {
        if (reservationId != null) {
            Reservation res = new Reservation();
            res.setReservationId(reservationId);
            this.reservation = res;
        }
    }

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public Reservation getReservation() { return reservation; }
    public void setReservation(Reservation reservation) { this.reservation = reservation; }

    public LocalDate getTaskDate() { return taskDate; }
    public void setTaskDate(LocalDate taskDate) { this.taskDate = taskDate; }

    public String getTaskType() { return taskType; }
    public void setTaskType(String taskType) { this.taskType = taskType; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

    public String getTaskStatus() { return taskStatus; }
    public void setTaskStatus(String taskStatus) { this.taskStatus = taskStatus; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
