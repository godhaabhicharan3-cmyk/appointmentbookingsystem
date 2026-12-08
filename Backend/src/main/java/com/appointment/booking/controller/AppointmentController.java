
package com.appointment.booking.controller;

import com.appointment.booking.model.Appointment;
import com.appointment.booking.service.AppointmentService;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:5173")
public class AppointmentController {

    private final AppointmentService service;

    public AppointmentController(AppointmentService service) {
        this.service = service;
    }

    // Display all appointments
    @GetMapping
    public List<Appointment> getAllAppointments() {
        return service.getAllAppointments();
    }

    // Display one appointment
    @GetMapping("/{id}")
    public Appointment getAppointment(@PathVariable Long id) {
        return service.getAppointmentById(id);
    }

    // Book a new appointment
    @PostMapping
    public ResponseEntity<?> createAppointment(
            @RequestBody Appointment appointment) {

        if (appointment.getStudentName() == null
                || appointment.getStudentName().isBlank()
                || appointment.getAppointmentDate() == null
                || appointment.getAppointmentTime() == null) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter all appointment details"));
        }

        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(service.createAppointment(appointment));

        } catch (IllegalArgumentException | DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "This date and time slot is already booked"));
        }
    }

    // Edit an appointment
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment appointment) {

        if (appointment.getStudentName() == null
                || appointment.getStudentName().isBlank()
                || appointment.getAppointmentDate() == null
                || appointment.getAppointmentTime() == null) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter all appointment details"));
        }

        try {
            return ResponseEntity.ok(
                    service.updateAppointment(id, appointment));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));

        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "This date and time slot is already booked"));
        }
    }

    // Cancel an appointment
    @PatchMapping("/{id}/cancel")
    public Appointment cancelAppointment(@PathVariable Long id) {
        return service.cancelAppointment(id);
    }

    // Delete an appointment
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(@PathVariable Long id) {
        service.deleteAppointment(id);

        return ResponseEntity.ok(
                Map.of("message", "Appointment deleted successfully"));
    }
}
