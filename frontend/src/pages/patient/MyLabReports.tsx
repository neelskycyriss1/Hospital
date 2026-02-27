import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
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
    case LabOrderStatus.CANCELLED:
      return <Badge variant="danger">Cancelled</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

export default function MyLabReports() {
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    const fetchLabOrders = async () => {
      try {
        const data = await labService.getMyLabOrders(0, 50);
        setLabOrders(data.content);
      } catch (error) {
        toast.error('Failed to load lab reports');
      } finally {
        setLoading(false);
      }
    };

    fetchLabOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Lab Reports</h1>

      {labOrders.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">No lab reports yet</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {labOrders.map((order) => (
            <Card key={order.id}>
              <div
                className="cursor-pointer"
                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                    <p className="text-sm text-gray-500">
                      Ordered by Dr. {order.doctorName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.orderedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(order.status)}
                    <p className="text-sm text-gray-500 mt-1">
                      {order.items.length} test(s)
                    </p>
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedOrder === order.id && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-3">Test Results</h4>
                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">{item.testName}</p>
                            <p className="text-sm text-gray-500">{item.category}</p>
                          </div>
                          {getStatusBadge(item.status)}
                        </div>

                        {item.result && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>
                                <p className="text-gray-500">Result</p>
                                <p className={`font-medium ${item.result.isAbnormal ? 'text-red-600' : 'text-gray-900'}`}>
                                  {item.result.resultValue} {item.result.resultUnit}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-500">Reference Range</p>
                                <p className="font-medium text-gray-900">{item.result.referenceRange}</p>
                              </div>
                            </div>
                            {item.result.interpretation && (
                              <div className="mt-2">
                                <p className="text-gray-500 text-sm">Interpretation</p>
                                <p className="text-gray-900">{item.result.interpretation}</p>
                              </div>
                            )}
                            {item.result.isAbnormal && (
                              <Badge variant="danger" size="md">Abnormal</Badge>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {order.clinicalNotes && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500">Clinical Notes</p>
                      <p className="text-gray-900">{order.clinicalNotes}</p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
