import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { labService } from '../../services/labService';
import { LabOrder, LabOrderStatus } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const getStatusBadge = (status: LabOrderStatus) => {
  switch (status) {
    case LabOrderStatus.ORDERED:
      return <Badge variant="info">Awaiting Sample</Badge>;
    case LabOrderStatus.SAMPLE_COLLECTED:
      return <Badge variant="warning">Sample Collected</Badge>;
    case LabOrderStatus.PROCESSING:
      return <Badge variant="warning">Processing</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

export default function PendingOrders() {
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await labService.getPendingOrders(0, 50);
      setOrders(data.content);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCollectSample = async (orderId: string) => {
    setProcessingId(orderId);
    try {
      await labService.collectSample(orderId);
      toast.success('Sample collected');
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to collect sample');
    } finally {
      setProcessingId(null);
    }
  };

  const handleSubmitResult = async (itemId: string, resultValue: string) => {
    if (!resultValue.trim()) {
      toast.error('Please enter a result value');
      return;
    }

    setProcessingId(itemId);
    try {
      await labService.submitResult({
        labOrderItemId: itemId,
        resultValue,
        isAbnormal: false,
      });
      toast.success('Result submitted');
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit result');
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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Pending Lab Orders</h1>

      {orders.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">No pending orders</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <div
                className="cursor-pointer"
                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{order.orderNumber}</p>
                    <p className="text-gray-600">{order.patientName}</p>
                    <p className="text-sm text-gray-500">MRN: {order.patientMrn}</p>
                    <p className="text-sm text-gray-500">
                      Ordered by Dr. {order.doctorName}
                    </p>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(order.status)}
                    <p className="text-sm text-gray-500 mt-2">
                      {new Date(order.orderedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Expanded Section */}
              {expandedOrder === order.id && (
                <div className="mt-4 pt-4 border-t">
                  {order.clinicalNotes && (
                    <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                      <p className="text-sm font-medium text-yellow-800">Clinical Notes</p>
                      <p className="text-yellow-700">{order.clinicalNotes}</p>
                    </div>
                  )}

                  {/* Collect Sample Button */}
                  {order.status === LabOrderStatus.ORDERED && (
                    <Button
                      onClick={() => handleCollectSample(order.id)}
                      loading={processingId === order.id}
                      className="mb-4"
                    >
                      Collect Sample
                    </Button>
                  )}

                  {/* Test Items */}
                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium">{item.testName}</p>
                            <p className="text-sm text-gray-500">{item.testCode} - {item.category}</p>
                          </div>
                          {getStatusBadge(item.status)}
                        </div>

                        {/* Result Entry */}
                        {(order.status === LabOrderStatus.SAMPLE_COLLECTED ||
                          order.status === LabOrderStatus.PROCESSING) &&
                          item.status !== LabOrderStatus.COMPLETED && (
                            <div className="mt-3 flex gap-2">
                              <input
                                type="text"
                                placeholder="Enter result value"
                                className="input flex-1"
                                id={`result-${item.id}`}
                              />
                              <Button
                                size="sm"
                                onClick={() => {
                                  const input = document.getElementById(`result-${item.id}`) as HTMLInputElement;
                                  handleSubmitResult(item.id, input.value);
                                }}
                                loading={processingId === item.id}
                              >
                                Submit
                              </Button>
                            </div>
                          )}

                        {/* Show submitted result */}
                        {item.result && (
                          <div className="mt-2 p-2 bg-green-50 rounded">
                            <p className="text-sm text-green-800">
                              Result: {item.result.resultValue} {item.result.resultUnit}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
