
package com.appointment.booking.service;

import com.appointment.booking.model.Appointment;
import com.appointment.booking.repository.AppointmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository repository;

    public AppointmentService(AppointmentRepository repository) {
        this.repository = repository;
    }

    public List<Appointment> getAllAppointments() {
        return repository.findAll();
    }

    public Appointment getAppointmentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
    }

    @Transactional
    public Appointment createAppointment(Appointment appointment) {

        if (repository.existsByAppointmentDateAndAppointmentTimeAndActiveSlot(
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                1)) {
            throw new IllegalArgumentException(
                    "This date and time slot is already booked");
        }

        appointment.setStatus("BOOKED");
        appointment.setActiveSlot(1);

        return repository.save(appointment);
    }

    @Transactional
    public Appointment updateAppointment(Long id, Appointment updatedAppointment) {

        Appointment existing = getAppointmentById(id);

        if (!"BOOKED".equals(existing.getStatus())) {
            throw new IllegalArgumentException(
                    "Only booked appointments can be edited");
        }

        boolean slotTaken =
                repository.existsByAppointmentDateAndAppointmentTimeAndActiveSlot(
                        updatedAppointment.getAppointmentDate(),
                        updatedAppointment.getAppointmentTime(),
                        1);

        boolean sameSlot =
                existing.getAppointmentDate().equals(updatedAppointment.getAppointmentDate())
                && existing.getAppointmentTime().equals(updatedAppointment.getAppointmentTime());

        if (slotTaken && !sameSlot) {
            throw new IllegalArgumentException(
                    "This date and time slot is already booked");
        }

        existing.setStudentName(updatedAppointment.getStudentName());
        existing.setAppointmentDate(updatedAppointment.getAppointmentDate());
        existing.setAppointmentTime(updatedAppointment.getAppointmentTime());

        return repository.save(existing);
    }

    @Transactional
    public Appointment cancelAppointment(Long id) {

        Appointment appointment = getAppointmentById(id);

        appointment.setStatus("CANCELLED");
        appointment.setActiveSlot(null);

        return repository.save(appointment);
    }

    public void deleteAppointment(Long id) {
        Appointment appointment = getAppointmentById(id);
        repository.delete(appointment);
    }
}
