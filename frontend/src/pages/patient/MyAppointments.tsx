import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { appointmentService } from '../../services/appointmentService';
import { Appointment, AppointmentStatus } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const getStatusBadge = (status: AppointmentStatus) => {
  switch (status) {
    case AppointmentStatus.SCHEDULED:
      return <Badge variant="info">Scheduled</Badge>;
    case AppointmentStatus.CHECKED_IN:
      return <Badge variant="warning">Checked In</Badge>;
    case AppointmentStatus.IN_PROGRESS:
      return <Badge variant="info">In Progress</Badge>;
    case AppointmentStatus.COMPLETED:
      return <Badge variant="success">Completed</Badge>;
    case AppointmentStatus.CANCELLED:
      return <Badge variant="danger">Cancelled</Badge>;
    case AppointmentStatus.NO_SHOW:
      return <Badge variant="gray">No Show</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

export default function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await appointmentService.getMyAppointments(0, 50);
      setAppointments(data.content);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (appointmentId: string) => {
    setProcessingId(appointmentId);
    try {
      await appointmentService.checkIn(appointmentId);
      toast.success('Checked in successfully!');
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (appointmentId: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    setProcessingId(appointmentId);
    try {
      await appointmentService.cancelAppointment(appointmentId, 'Cancelled by patient');
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cancellation failed');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const upcomingAppointments = appointments.filter(
    (a) => a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN
  );
  const pastAppointments = appointments.filter(
    (a) =>
      a.status === AppointmentStatus.COMPLETED ||
      a.status === AppointmentStatus.CANCELLED ||
      a.status === AppointmentStatus.NO_SHOW
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>

      {/* Upcoming Appointments */}
      <Card title="Upcoming Appointments">
        {upcomingAppointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No upcoming appointments</p>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                    <p className="text-sm text-gray-500">{appointment.doctorSpecialization}</p>
                    <p className="text-sm text-gray-500">{appointment.departmentName}</p>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  <p><strong>Date:</strong> {appointment.appointmentDate}</p>
                  <p><strong>Time:</strong> {appointment.startTime} - {appointment.endTime}</p>
                  {appointment.queueNumber && (
                    <p><strong>Queue Number:</strong> #{appointment.queueNumber}</p>
                  )}
                  {appointment.reasonForVisit && (
                    <p><strong>Reason:</strong> {appointment.reasonForVisit}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {appointment.status === AppointmentStatus.SCHEDULED && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleCheckIn(appointment.id)}
                        loading={processingId === appointment.id}
                      >
                        Check In
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleCancel(appointment.id)}
                        loading={processingId === appointment.id}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Past Appointments */}
      <Card title="Past Appointments">
        {pastAppointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No past appointments</p>
        ) : (
          <div className="space-y-4">
            {pastAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                    <p className="text-sm text-gray-500">{appointment.doctorSpecialization}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {appointment.appointmentDate} at {appointment.startTime}
                    </p>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
