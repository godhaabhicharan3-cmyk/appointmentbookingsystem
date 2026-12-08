
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8080/api/appointments";

function App() {
  const [appointments, setAppointments] = useState([]);
  const [studentName, setStudentName] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadAppointments() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load appointments");
      }

      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      setMessage("Cannot connect to backend. Please check whether it is running.");
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!studentName.trim() || !appointmentDate || !appointmentTime) {
      setMessage("Please enter all details.");
      return;
    }

    const appointment = {
      studentName: studentName.trim(),
      appointmentDate,
      appointmentTime
    };

    const url = editingId
      ? `${API_URL}/${editingId}`
      : API_URL;

    const method = editingId ? "PUT" : "POST";

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(appointment)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save appointment");
      }

      setMessage(
        editingId
          ? "Appointment updated successfully!"
          : "Appointment booked successfully!"
      );

      resetForm();
      await loadAppointments();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function editAppointment(appointment) {
    setEditingId(appointment.id);
    setStudentName(appointment.studentName);
    setAppointmentDate(appointment.appointmentDate);
    setAppointmentTime(appointment.appointmentTime);
    setMessage("Editing appointment #" + appointment.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function cancelAppointment(id) {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}/cancel`, {
        method: "PATCH"
      });

      if (!response.ok) {
        throw new Error("Unable to cancel appointment");
      }

      setMessage("Appointment cancelled successfully!");
      await loadAppointments();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteAppointment(id) {
    if (!window.confirm("Are you sure you want to delete this appointment?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete appointment");
      }

      setMessage("Appointment deleted successfully!");
      await loadAppointments();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function resetForm() {
    setStudentName("");
    setAppointmentDate("");
    setAppointmentTime("");
    setEditingId(null);
  }

  const bookedCount = appointments.filter(
    (appointment) => appointment.status === "BOOKED"
  ).length;

  const cancelledCount = appointments.filter(
    (appointment) => appointment.status === "CANCELLED"
  ).length;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Appointment Booking System</h1>
        <p>Book and manage your appointments easily</p>
      </header>

      <main className="main-content">
        <section className="stats-container">
          <div className="stat-card">
            <h3>Total Appointments</h3>
            <p>{appointments.length}</p>
          </div>

          <div className="stat-card">
            <h3>Booked</h3>
            <p>{bookedCount}</p>
          </div>

          <div className="stat-card">
            <h3>Cancelled</h3>
            <p>{cancelledCount}</p>
          </div>
        </section>

        <section className="form-card">
          <h2>{editingId ? "Edit Appointment" : "Book an Appointment"}</h2>

          <form onSubmit={handleSubmit}>
            <label>Student Name</label>
            <input
              type="text"
              placeholder="Enter student name"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              required
            />

            <label>Appointment Date</label>
            <input
              type="date"
              value={appointmentDate}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(event) => setAppointmentDate(event.target.value)}
              required
            />

            <label>Appointment Time</label>
            <input
              type="time"
              value={appointmentTime}
              onChange={(event) => setAppointmentTime(event.target.value)}
              required
            />

            <div className="form-buttons">
              <button type="submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : editingId
                    ? "Update Appointment"
                    : "Book Appointment"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-edit"
                  onClick={resetForm}
                >
                  Stop Editing
                </button>
              )}
            </div>
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="appointments-card">
          <div className="section-heading">
            <h2>All Appointments</h2>
            <button type="button" onClick={loadAppointments}>
              Refresh
            </button>
          </div>

          {appointments.length === 0 ? (
            <p className="empty-message">No appointments found.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student Name</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{appointment.id}</td>
                      <td>{appointment.studentName}</td>
                      <td>{appointment.appointmentDate}</td>
                      <td>{appointment.appointmentTime}</td>
                      <td>
                        <span
                          className={`status ${appointment.status.toLowerCase()}`}
                        >
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        {appointment.status === "BOOKED" && (
                          <>
                            <button
                              className="edit-button"
                              onClick={() => editAppointment(appointment)}
                            >
                              Edit
                            </button>

                            <button
                              className="cancel-button"
                              onClick={() => cancelAppointment(appointment.id)}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        <button
                          className="delete-button"
                          onClick={() => deleteAppointment(appointment.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer>
        Appointment Booking System © 2026
      </footer>
    </div>
  );
}

export default App;
