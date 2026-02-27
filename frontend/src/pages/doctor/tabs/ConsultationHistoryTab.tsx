import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  CalendarDaysIcon,
  UserIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import { Appointment, AppointmentStatus } from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';

interface ConsultationHistoryTabProps {
  patientId: string;
  refreshTrigger?: number;
}

export default function ConsultationHistoryTab({ patientId, refreshTrigger = 0 }: ConsultationHistoryTabProps) {
  const [consultations, setConsultations] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState<'all' | 'completed' | 'cancelled'>('all');

  useEffect(() => {
    fetchConsultations();
  }, [patientId, page, filter, refreshTrigger]);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const response = await patientMedicalRecordService.getPatientConsultations(patientId, page, 10, filter);
      setConsultations(response.content);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error fetching consultations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.COMPLETED:
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case AppointmentStatus.CANCELLED:
      case AppointmentStatus.NO_SHOW:
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <ExclamationCircleIcon className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.COMPLETED:
        return <Badge variant="success">Completed</Badge>;
      case AppointmentStatus.CANCELLED:
        return <Badge variant="danger">Cancelled</Badge>;
      case AppointmentStatus.NO_SHOW:
        return <Badge variant="danger">No Show</Badge>;
      case AppointmentStatus.SCHEDULED:
        return <Badge variant="info">Scheduled</Badge>;
      case AppointmentStatus.CHECKED_IN:
        return <Badge variant="warning">Checked In</Badge>;
      case AppointmentStatus.IN_PROGRESS:
        return <Badge variant="primary">In Progress</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  if (loading && page === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter */}
      <div className="flex items-center justify-end gap-2">
          <span className="text-sm text-gray-500">Filter:</span>
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value as 'all' | 'completed' | 'cancelled');
              setPage(0);
            }}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Consultations</option>
            <option value="completed">Completed Only</option>
            <option value="cancelled">Cancelled/No Show</option>
          </select>
      </div>

      {/* Consultations List */}
      {consultations.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <CalendarDaysIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No consultation history found</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {consultations.map((consultation) => (
            <Card key={consultation.id}>
              <div className="flex items-start gap-4">
                {/* Status Icon */}
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(consultation.status)}
                </div>

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-lg font-medium text-gray-900">
                        {format(new Date(consultation.appointmentDate), 'EEEE, MMMM dd, yyyy')}
                      </h4>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <ClockIcon className="h-4 w-4" />
                          {formatTime(consultation.startTime)} - {formatTime(consultation.endTime)}
                        </span>
                      </div>
                    </div>
                    {getStatusBadge(consultation.status)}
                  </div>

                  {/* Doctor Info */}
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <UserIcon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Dr. {consultation.doctorName}</p>
                        <p className="text-sm text-gray-500">
                          {consultation.doctorSpecialization} • {consultation.departmentName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Reason for Visit */}
                  {consultation.reasonForVisit && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700">Reason for Visit:</p>
                      <p className="text-sm text-gray-600 mt-1">{consultation.reasonForVisit}</p>
                    </div>
                  )}

                  {/* Notes */}
                  {consultation.notes && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700">Consultation Notes:</p>
                      <p className="text-sm text-gray-600 mt-1">{consultation.notes}</p>
                    </div>
                  )}

                  {/* Timestamps for Completed */}
                  {consultation.status === AppointmentStatus.COMPLETED && (
                    <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                      {consultation.checkedInAt && (
                        <span>Checked in: {format(new Date(consultation.checkedInAt), 'hh:mm a')}</span>
                      )}
                      {consultation.consultationStartedAt && (
                        <span>Started: {format(new Date(consultation.consultationStartedAt), 'hh:mm a')}</span>
                      )}
                      {consultation.consultationEndedAt && (
                        <span>Ended: {format(new Date(consultation.consultationEndedAt), 'hh:mm a')}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                disabled={page >= totalPages - 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
