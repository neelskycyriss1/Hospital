import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardDocumentListIcon, BeakerIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { labService } from '../../services/labService';
import { LabOrder, LabOrderStatus } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const getStatusBadge = (status: LabOrderStatus) => {
  switch (status) {
    case LabOrderStatus.ORDERED:
      return <Badge variant="info">Ordered</Badge>;
    case LabOrderStatus.SAMPLE_COLLECTED:
      return <Badge variant="warning">Sample Collected</Badge>;
    case LabOrderStatus.PROCESSING:
      return <Badge variant="warning">Processing</Badge>;
    case LabOrderStatus.COMPLETED:
      return <Badge variant="success">Completed</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

export default function LabDashboard() {
  const [pendingOrders, setPendingOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await labService.getPendingOrders(0, 10);
        setPendingOrders(data.content);
      } catch (error) {
        console.error('Failed to fetch lab orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const orderedCount = pendingOrders.filter((o) => o.status === LabOrderStatus.ORDERED).length;
  const collectedCount = pendingOrders.filter((o) => o.status === LabOrderStatus.SAMPLE_COLLECTED).length;
  const processingCount = pendingOrders.filter((o) => o.status === LabOrderStatus.PROCESSING).length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Lab Technician Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <ClipboardDocumentListIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">Awaiting Sample</p>
              <p className="text-2xl font-bold text-gray-900">{orderedCount}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <BeakerIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">Processing</p>
              <p className="text-2xl font-bold text-gray-900">{collectedCount + processingCount}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircleIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">Total Pending</p>
              <p className="text-2xl font-bold text-gray-900">{pendingOrders.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Pending Orders */}
      <Card
        title="Recent Pending Orders"
        action={
          <Link to="/lab/pending" className="text-sm text-primary-600 hover:text-primary-700">
            View All
          </Link>
        }
      >
        {pendingOrders.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No pending orders</p>
        ) : (
          <div className="space-y-3">
            {pendingOrders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">{order.patientName} - {order.patientMrn}</p>
                  <p className="text-sm text-gray-500">
                    {order.items.map((i) => i.testName).join(', ')}
                  </p>
                </div>
                <div className="text-right">
                  {getStatusBadge(order.status)}
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(order.orderedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
