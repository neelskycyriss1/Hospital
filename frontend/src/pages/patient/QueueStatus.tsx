import { useEffect, useState } from 'react';
import { queueService } from '../../services/queueService';
import { QueueEntry, QueueStatus as QueueStatusEnum } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const getStatusBadge = (status: QueueStatusEnum) => {
  switch (status) {
    case QueueStatusEnum.WAITING:
      return <Badge variant="warning" size="md">Waiting</Badge>;
    case QueueStatusEnum.CALLED:
      return <Badge variant="info" size="md">Called - Please Proceed</Badge>;
    case QueueStatusEnum.IN_CONSULTATION:
      return <Badge variant="success" size="md">In Consultation</Badge>;
    case QueueStatusEnum.SENT_TO_LAB:
    case QueueStatusEnum.LAB_SAMPLE_COLLECTED:
    case QueueStatusEnum.LAB_IN_PROGRESS:
      return <Badge variant="info" size="md">Waiting for lab reports</Badge>;
    case QueueStatusEnum.LAB_REPORTS_READY:
      return <Badge variant="primary" size="md">Lab reports ready – with doctor</Badge>;
    case QueueStatusEnum.REFERRED_OUT:
      return <Badge variant="secondary" size="md">Referred to another doctor</Badge>;
    case QueueStatusEnum.COMPLETED:
      return <Badge variant="success" size="md">Completed</Badge>;
    case QueueStatusEnum.SKIPPED:
      return <Badge variant="danger" size="md">Cancelled</Badge>;
    default:
      return <Badge variant="gray" size="md">{status}</Badge>;
  }
};

export default function QueueStatus() {
  const [queueEntry, setQueueEntry] = useState<QueueEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQueueStatus = async () => {
      try {
        const data = await queueService.getMyQueueStatus();
        setQueueEntry(data);
        setError(null);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('You are not in any queue today');
        } else {
          setError('Failed to load queue status');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchQueueStatus();

    // Poll for updates every 10 seconds
    const interval = setInterval(fetchQueueStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Queue Status</h1>
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-500">{error}</p>
            <p className="text-sm text-gray-400 mt-2">
              Check in for your appointment to join the queue
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Queue Status</h1>

      {queueEntry && (
        <>
          {/* Queue Number Display */}
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-500 mb-2">Your Queue Number</p>
              <div className="text-7xl font-bold text-primary-600 mb-4">
                #{queueEntry.queueNumber}
              </div>
              {getStatusBadge(queueEntry.status)}
              
              {queueEntry.status === QueueStatusEnum.CALLED && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <p className="text-lg font-medium text-green-800">
                    It's your turn! Please proceed to Dr. {queueEntry.doctorName}'s consultation room.
                  </p>
                </div>
              )}

              {queueEntry.status === QueueStatusEnum.REFERRED_OUT && (
                <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-lg font-medium text-amber-800">
                    You have been referred to another doctor.
                  </p>
                  <p className="text-sm text-amber-700 mt-1">
                    Please check with the front desk or follow the instructions from your current doctor.
                  </p>
                </div>
              )}

              {queueEntry.status === QueueStatusEnum.WAITING && queueEntry.estimatedWaitMinutes && (
                <p className="text-gray-500 mt-4">
                  Estimated wait time: ~{queueEntry.estimatedWaitMinutes} minutes
                </p>
              )}
            </div>
          </Card>

          {/* Queue Details */}
          <Card title="Appointment Details">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Doctor</span>
                <span className="font-medium">Dr. {queueEntry.doctorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Department</span>
                <span className="font-medium">{queueEntry.departmentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date</span>
                <span className="font-medium">{queueEntry.queueDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Check-in Time</span>
                <span className="font-medium">
                  {new Date(queueEntry.checkInTime).toLocaleTimeString()}
                </span>
              </div>
              {queueEntry.reasonForVisit && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Reason</span>
                  <span className="font-medium">{queueEntry.reasonForVisit}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Auto-refresh notice */}
          <p className="text-center text-sm text-gray-500">
            This page auto-refreshes every 10 seconds
          </p>
        </>
      )}
    </div>
  );
}
