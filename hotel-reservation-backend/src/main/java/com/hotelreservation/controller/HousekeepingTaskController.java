package com.hotelreservation.controller;

import com.hotelreservation.model.HousekeepingTask;
import com.hotelreservation.service.HousekeepingTaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/housekeeping-tasks")
@CrossOrigin(origins = "http://localhost:4200")
public class HousekeepingTaskController {

    private final HousekeepingTaskService taskService;

    public HousekeepingTaskController(HousekeepingTaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<HousekeepingTask> getAll(@RequestParam(value = "status", required = false) String status) {
        return taskService.getAll(status);
    }

    @GetMapping("/{id}")
    public HousekeepingTask getById(@PathVariable Long id) {
        return taskService.getById(id);
    }

    @PostMapping
    public ResponseEntity<HousekeepingTask> create(@Valid @RequestBody HousekeepingTask task) {
        return new ResponseEntity<>(taskService.create(task), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public HousekeepingTask update(@PathVariable Long id, @Valid @RequestBody HousekeepingTask task) {
        return taskService.update(id, task);
    }

    @PutMapping("/{id}/complete")
    public HousekeepingTask complete(@PathVariable Long id) {
        return taskService.markCompleted(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        taskService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
