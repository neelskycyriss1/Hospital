import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { 
  CalendarIcon, 
  ClipboardDocumentListIcon, 
  BeakerIcon, 
  QueueListIcon,
  CurrencyRupeeIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { useUser } from '../../context/authStore';
import { patientService } from '../../services/patientService';
import { appointmentService } from '../../services/appointmentService';
import { labService } from '../../services/labService';
import { Patient, Appointment, AppointmentStatus, LabOrder, LabOrderStatus } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const quickActions = [
  { name: 'Book Appointment', href: '/patient/book-appointment', icon: CalendarIcon, color: 'bg-blue-500' },
  { name: 'My Appointments', href: '/patient/appointments', icon: ClipboardDocumentListIcon, color: 'bg-green-500' },
  { name: 'Lab Reports', href: '/patient/lab-reports', icon: BeakerIcon, color: 'bg-purple-500' },
  { name: 'Prescriptions', href: '/patient/prescriptions', icon: DocumentTextIcon, color: 'bg-indigo-500' },
  { name: 'Treatment Plans', href: '/patient/treatment-plans', icon: ClipboardDocumentListIcon, color: 'bg-teal-500' },
  { name: 'Payments', href: '/patient/payments', icon: CurrencyRupeeIcon, color: 'bg-yellow-500' },
  { name: 'Queue Status', href: '/patient/queue', icon: QueueListIcon, color: 'bg-orange-500' },
];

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
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

export default function PatientDashboard() {
  const user = useUser();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientData, appointmentData, labData] = await Promise.all([
          patientService.getCurrentPatient(),
          appointmentService.getMyAppointments(0, 10),
          labService.getMyLabOrders(0, 5),
        ]);
        setPatient(patientData);
        setAppointments(appointmentData.content);
        setLabOrders(labData.content);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getLabStatusBadge = (status: LabOrderStatus) => {
    switch (status) {
      case LabOrderStatus.ORDERED:
        return <Badge variant="info">Ordered</Badge>;
      case LabOrderStatus.SAMPLE_COLLECTED:
        return <Badge variant="warning">Sample Collected</Badge>;
      case LabOrderStatus.PROCESSING:
        return <Badge variant="warning">Processing</Badge>;
      case LabOrderStatus.COMPLETED:
        return <Badge variant="success">Completed</Badge>;
      case LabOrderStatus.CANCELLED:
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge variant="gray">{status}</Badge>;
    }
  };

  // Group appointments: waiting (today, not yet started), upcoming (future), in-consultation (in progress)
  const today = format(new Date(), 'yyyy-MM-dd');
  const completedAppointments = appointments.filter(a => a.status === AppointmentStatus.COMPLETED);
  const waitingAppointments = appointments.filter(a =>
    a.appointmentDate === today &&
    (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN)
  );
  const upcomingAppointments = appointments.filter(a =>
    a.appointmentDate > today && a.status === AppointmentStatus.SCHEDULED
  );
  const inConsultationAppointments = appointments.filter(a =>
    a.status === AppointmentStatus.IN_PROGRESS
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome back, {user?.firstName}!</h1>
        <p className="mt-1 text-primary-100">
          {patient?.medicalRecordNumber && `MRN: ${patient.medicalRecordNumber}`}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link
            key={action.name}
            to={action.href}
            className="card hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col items-center text-center">
              <div className={`${action.color} p-3 rounded-lg text-white mb-3`}>
                <action.icon className="h-6 w-6" />
              </div>
              <span className="font-medium text-gray-900">{action.name}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Waiting Appointments – today, doctor not started yet */}
      <Card title="Waiting Appointments" action={
        <Link to="/patient/appointments" className="text-sm text-primary-600 hover:text-primary-700">
          View all
        </Link>
      }>
        {waitingAppointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No waiting appointments for today</p>
        ) : (
          <div className="space-y-4">
            {waitingAppointments.slice(0, 5).map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                  <p className="text-sm text-gray-500">{appointment.doctorSpecialization}</p>
                  <p className="text-sm text-gray-500">
                    Today at {appointment.startTime}
                  </p>
                </div>
                {getStatusBadge(appointment.status)}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* In-consultation Appointments */}
      <Card title="In-consultation Appointments" action={
        <Link to="/patient/appointments" className="text-sm text-primary-600 hover:text-primary-700">
          View all
        </Link>
      }>
        {inConsultationAppointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No appointments in consultation</p>
        ) : (
          <div className="space-y-4">
            {inConsultationAppointments.slice(0, 5).map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200"
              >
                <div>
                  <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                  <p className="text-sm text-gray-500">{appointment.doctorSpecialization}</p>
                  <p className="text-sm text-green-700 font-medium">In consultation</p>
                </div>
                {getStatusBadge(appointment.status)}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Upcoming Appointments – future */}
      <Card title="Upcoming Appointments" action={
        <Link to="/patient/appointments" className="text-sm text-primary-600 hover:text-primary-700">
          View all
        </Link>
      }>
        {upcomingAppointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No upcoming appointments</p>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.slice(0, 3).map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                  <p className="text-sm text-gray-500">{appointment.doctorSpecialization}</p>
                  <p className="text-sm text-gray-500">
                    {appointment.appointmentDate} at {appointment.startTime}
                  </p>
                </div>
                {getStatusBadge(appointment.status)}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Two column layout for Lab Reports and Visit History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Lab Reports */}
        <Card title="Recent Lab Reports" action={
          <Link to="/patient/lab-reports" className="text-sm text-primary-600 hover:text-primary-700">
            View all
          </Link>
        }>
          {labOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No lab reports yet</p>
          ) : (
            <div className="space-y-3">
              {labOrders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                      <p className="text-sm text-gray-500">
                        {order.items.length} test(s) • Dr. {order.doctorName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(order.orderedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      {getLabStatusBadge(order.status)}
                      {order.status === LabOrderStatus.COMPLETED && order.items.some(i => i.result?.isAbnormal) && (
                        <div className="flex items-center mt-1 text-xs text-red-600">
                          <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
                          Abnormal results
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Visit History */}
        <Card title="Visit History" action={
          <Link to="/patient/appointments" className="text-sm text-primary-600 hover:text-primary-700">
            View all
          </Link>
        }>
          {completedAppointments.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No visit history yet</p>
          ) : (
            <div className="space-y-3">
              {completedAppointments.slice(0, 4).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                    <p className="text-sm text-gray-500">{appointment.doctorSpecialization}</p>
                    <p className="text-xs text-gray-400">
                      {appointment.appointmentDate} • {appointment.reasonForVisit || 'General checkup'}
                    </p>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
