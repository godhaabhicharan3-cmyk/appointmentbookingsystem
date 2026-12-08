
package com.appointment.booking.repository;

import com.appointment.booking.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    boolean existsByAppointmentDateAndAppointmentTimeAndActiveSlot(
        LocalDate appointmentDate,
        LocalTime appointmentTime,
        Integer activeSlot
    );
}
