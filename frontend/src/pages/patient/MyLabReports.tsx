import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { labService } from '../../services/labService';
import { LabOrder, LabOrderStatus } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

type FilterType = 'all' | 'ready' | 'pending';

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  [LabOrderStatus.ORDERED]: { label: 'Pending', bg: '#FEF3C7', color: '#92400E' },
  [LabOrderStatus.SAMPLE_COLLECTED]: { label: 'Processing', bg: '#DBEAFE', color: '#1D4ED8' },
  [LabOrderStatus.PROCESSING]: { label: 'Processing', bg: '#DBEAFE', color: '#1D4ED8' },
  [LabOrderStatus.COMPLETED]: { label: 'Ready', bg: '#D1FAE5', color: '#065F46' },
  [LabOrderStatus.CANCELLED]: { label: 'Cancelled', bg: '#FEE2E2', color: '#991B1B' },
};

function getStatusDisplay(status: LabOrderStatus) {
  return STATUS_MAP[status] || { label: status, bg: '#F1F5F9', color: '#475569' };
}

function isReady(status: LabOrderStatus) {
  return status === LabOrderStatus.COMPLETED;
}

function isPending(status: LabOrderStatus) {
  return (
    status === LabOrderStatus.ORDERED ||
    status === LabOrderStatus.SAMPLE_COLLECTED ||
    status === LabOrderStatus.PROCESSING
  );
}

export default function MyLabReports() {
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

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

  const filteredOrders = useMemo(() => {
    let list = labOrders;

    if (filter === 'ready') list = list.filter((o) => isReady(o.status));
    else if (filter === 'pending') list = list.filter((o) => isPending(o.status));

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (o) =>
          o.items.some((i) => i.testName.toLowerCase().includes(q)) ||
          o.doctorName.toLowerCase().includes(q)
      );
    }

    return list;
  }, [labOrders, filter, searchQuery]);

  const totalCount = labOrders.length;
  const readyCount = labOrders.filter((o) => isReady(o.status)).length;
  const pendingCount = labOrders.filter((o) => isPending(o.status)).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 256 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const FILTERS: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: totalCount },
    { key: 'ready', label: 'Ready', count: readyCount },
    { key: 'pending', label: 'Pending', count: pendingCount },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.text }}>Lab Reports</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>
          Track your lab orders and view test results
        </p>
      </div>

      {/* Stats Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard label="Total Reports" value={totalCount} iconName="lab" color={C.primary} bg={C.primaryLight} />
        <StatCard label="Ready" value={readyCount} iconName="check" color="#065F46" bg="#D1FAE5" trend={readyCount > 0 ? `${readyCount} available` : undefined} />
        <StatCard label="Pending" value={pendingCount} iconName="clock" color="#92400E" bg="#FEF3C7" />
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <div
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
          }}
        >
          <Icon name="search" size={16} color={C.textMuted} />
        </div>
        <input
          type="text"
          placeholder="Search by test name or doctor name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px 10px 40px',
            borderRadius: 12,
            border: `1.5px solid ${C.border}`,
            fontSize: 13,
            fontFamily: 'inherit',
            color: C.text,
            background: '#fff',
            outline: 'none',
            boxSizing: 'border-box',
            transition: 'border-color .2s',
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = C.primaryMid)}
          onBlur={(e) => (e.currentTarget.style.borderColor = C.border)}
        />
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {FILTERS.map((f) => {
          const isActive = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '6px 16px',
                borderRadius: 20,
                border: `1.5px solid ${isActive ? C.primaryMid : C.border}`,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                fontFamily: 'inherit',
                background: isActive ? C.primaryLight : '#fff',
                color: isActive ? C.primary : C.textMuted,
                transition: 'all .2s',
              }}
            >
              {f.label} ({f.count})
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <RichCard style={{ padding: 24 }}>
          <EmptyState
            iconName="lab"
            title="No lab reports found"
            subtitle={searchQuery ? 'Try a different search term' : 'Your lab reports will appear here'}
          />
        </RichCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredOrders.map((order) => {
            const sd = getStatusDisplay(order.status);
            const isExpanded = expandedOrder === order.id;
            const primaryTestName = order.items.length > 0 ? order.items[0].testName : 'Lab Order';

            return (
              <RichCard key={order.id} style={{ padding: 0, overflow: 'hidden' }}>
                {/* Clickable Header */}
                <div
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                  style={{ padding: '16px 20px', cursor: 'pointer' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          background: sd.bg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="lab" size={22} color={sd.color} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.text }}>
                          {primaryTestName}
                          {order.items.length > 1 && (
                            <span style={{ fontWeight: 500, color: C.textMuted, fontSize: 12, marginLeft: 6 }}>
                              +{order.items.length - 1} more
                            </span>
                          )}
                        </p>
                        <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                          Dr. {order.doctorName}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                          <span style={{ fontSize: 11, color: C.textMuted }}>
                            {new Date(order.orderedAt).toLocaleDateString()}
                          </span>
                          {order.items[0]?.category && (
                            <Badge bg="#F1F5F9" color="#475569">
                              {order.items[0].category}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                      <Badge bg={sd.bg} color={sd.color}>
                        {sd.label}
                      </Badge>
                      <div
                        style={{
                          transition: 'transform .2s',
                          transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        }}
                      >
                        <Icon name="chevronRight" size={16} color={C.textMuted} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                {!isExpanded && (
                  <div
                    style={{
                      padding: '0 20px 14px',
                      display: 'flex',
                      gap: 10,
                    }}
                  >
                    {isReady(order.status) ? (
                      <RichButton variant="primary" size="sm" iconLeft="eye">
                        View Results
                      </RichButton>
                    ) : (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          color: C.textMuted,
                        }}
                      >
                        <Icon name="clock" size={14} color={C.textMuted} />
                        {isPending(order.status) ? 'Processing...' : 'Cancelled'}
                      </span>
                    )}
                  </div>
                )}

                {/* Expanded Details */}
                {isExpanded && (
                  <div
                    style={{
                      padding: '0 20px 20px',
                      borderTop: `1px solid ${C.border}`,
                    }}
                  >
                    <p
                      style={{
                        margin: '16px 0 12px',
                        fontSize: 13,
                        fontWeight: 700,
                        color: C.text,
                      }}
                    >
                      Test Results ({order.items.length})
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {order.items.map((item) => {
                        const itemSd = getStatusDisplay(item.status);

                        return (
                          <div
                            key={item.id}
                            style={{
                              background: C.bg,
                              borderRadius: 12,
                              padding: 14,
                              border: `1px solid ${C.border}`,
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: item.result ? 10 : 0,
                              }}
                            >
                              <div>
                                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>
                                  {item.testName}
                                </p>
                                {item.category && (
                                  <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted }}>
                                    {item.category}
                                  </p>
                                )}
                              </div>
                              <Badge bg={itemSd.bg} color={itemSd.color}>
                                {itemSd.label}
                              </Badge>
                            </div>

                            {item.result && (
                              <div
                                style={{
                                  background: '#fff',
                                  borderRadius: 10,
                                  padding: 12,
                                  border: `1px solid ${C.border}`,
                                }}
                              >
                                <div
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: 12,
                                    marginBottom: item.result.interpretation ? 10 : 0,
                                  }}
                                >
                                  <div>
                                    <p style={{ margin: 0, fontSize: 11, color: C.textMuted, fontWeight: 600 }}>
                                      Result
                                    </p>
                                    <p
                                      style={{
                                        margin: '2px 0 0',
                                        fontSize: 14,
                                        fontWeight: 700,
                                        color: item.result.isAbnormal ? C.danger : C.text,
                                      }}
                                    >
                                      {item.result.resultValue} {item.result.resultUnit}
                                      {item.result.isAbnormal && (
                                        <Badge
                                          bg="#FEE2E2"
                                          color="#991B1B"
                                          style={{ marginLeft: 8, fontSize: 9 }}
                                        >
                                          Abnormal
                                        </Badge>
                                      )}
                                    </p>
                                  </div>
                                  <div>
                                    <p style={{ margin: 0, fontSize: 11, color: C.textMuted, fontWeight: 600 }}>
                                      Reference Range
                                    </p>
                                    <p style={{ margin: '2px 0 0', fontSize: 14, fontWeight: 600, color: C.text }}>
                                      {item.result.referenceRange}
                                    </p>
                                  </div>
                                </div>
                                {item.result.interpretation && (
                                  <div
                                    style={{
                                      borderTop: `1px solid ${C.border}`,
                                      paddingTop: 10,
                                    }}
                                  >
                                    <p style={{ margin: 0, fontSize: 11, color: C.textMuted, fontWeight: 600 }}>
                                      Interpretation
                                    </p>
                                    <p style={{ margin: '2px 0 0', fontSize: 13, color: C.text }}>
                                      {item.result.interpretation}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {order.clinicalNotes && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: 12,
                          background: '#FFFBEB',
                          borderRadius: 10,
                          border: '1px solid #FDE68A',
                        }}
                      >
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#92400E' }}>
                          Clinical Notes
                        </p>
                        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#78350F' }}>
                          {order.clinicalNotes}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </RichCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
