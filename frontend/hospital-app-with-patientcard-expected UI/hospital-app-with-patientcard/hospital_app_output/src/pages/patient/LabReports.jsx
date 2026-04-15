import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import Card   from '../../components/ui/Card';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLE = {
  Ready:   { bg: '#D1FAE5', color: '#065F46' },
  Pending: { bg: '#FEF3C7', color: '#92400E' },
};

const INITIAL_REPORTS = [
  { id: 1, name: 'Complete Blood Count (CBC)', date: '2026-03-10', doctor: 'Dr. Venkat Reddy', status: 'Ready',   type: 'Hematology',    typeColor: '#7C3AED', typeBg: '#F5F3FF' },
  { id: 2, name: 'Lipid Profile',              date: '2026-03-12', doctor: 'Dr. Amit Kumar',   status: 'Ready',   type: 'Biochemistry',  typeColor: '#0891B2', typeBg: '#ECFEFF' },
  { id: 3, name: 'HbA1c Test',                 date: '2026-03-15', doctor: 'Dr. Venkat Reddy', status: 'Pending', type: 'Endocrinology', typeColor: '#D97706', typeBg: '#FFFBEB' },
  { id: 4, name: 'Thyroid Function Test',      date: '2026-03-18', doctor: 'Dr. Amit Kumar',   status: 'Pending', type: 'Endocrinology', typeColor: '#D97706', typeBg: '#FFFBEB' },
];

export default function LabReports() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { showToast } = useToast();
  const [reports] = useState(INITIAL_REPORTS);
  const [search,  setSearch] = useState('');
  const [filter,  setFilter] = useState('All');

  const filtered = reports.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.doctor.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || r.status === filter;
    return matchSearch && matchFilter;
  });

  const FILTERS = ['All', 'Ready', 'Pending'];
  const FILTER_COLORS = { All: C.primary, Ready: C.success, Pending: C.warning };

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>Lab Reports</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Track and download your test results</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))', gap: isMobile ? 10 : 14, marginBottom: isMobile ? 14 : 22 }}>
        <StatCard label="Total Reports" value={reports.length}                                    iconName="lab"   color="#7C3AED" bg="#F5F3FF" />
        <StatCard label="Ready"         value={reports.filter(r => r.status === 'Ready').length}  iconName="check" color={C.success} bg="#D1FAE5" trend="Available to download" />
        <StatCard label="Pending"       value={reports.filter(r => r.status === 'Pending').length} iconName="clock" color={C.warning} bg="#FFFBEB" trend="Being processed" />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', display: 'flex', pointerEvents: 'none' }}>
            <Icon name="search" size={15} color={C.textMuted} />
          </span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by report name or doctor…"
            style={{
              width: '100%', paddingLeft: 36, paddingRight: 14, paddingTop: 10, paddingBottom: 10,
              border: `1.5px solid ${C.border}`, borderRadius: 10, fontSize: 13,
              fontFamily: 'inherit', background: '#fff', boxSizing: 'border-box',
              outline: 'none', transition: 'border-color .2s',
            }}
            onFocus={e => e.target.style.borderColor = C.primary}
            onBlur={e => e.target.style.borderColor = C.border}
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '8px 16px', borderRadius: 20,
                border: `1.5px solid ${filter === f ? FILTER_COLORS[f] : C.border}`,
                background: filter === f ? FILTER_COLORS[f] : '#fff',
                color: filter === f ? '#fff' : C.textMuted,
                fontWeight: 700, fontSize: 12, cursor: 'pointer',
                fontFamily: 'inherit', transition: 'all .15s',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0
          ? (
            <Card style={{ padding: 'clamp(14px,2vw,24px)' }}>
              <EmptyState iconName="lab" title="No reports found" subtitle="Try adjusting your search or filter" />
            </Card>
          )
          : filtered.map(r => {
            const sc = STATUS_STYLE[r.status];
            return (
              <div key={r.id} style={{
                background: '#fff',
                border: `1px solid ${C.border}`,
                borderRadius: 16,
                padding: 'clamp(14px, 2vw, 20px)',
                display: 'flex', alignItems: 'center', gap: 16,
                boxShadow: '0 2px 8px rgba(0,0,0,.04)',
                transition: 'box-shadow .18s',
                flexWrap: 'wrap',
              }}>
                {/* Icon */}
                <div style={{
                  width: 50, height: 50, borderRadius: 14,
                  background: r.typeBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon name="lab" color={r.typeColor} size={22} />
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: C.text }}>{r.name}</p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: C.textMuted }}>{r.doctor}</span>
                    <span style={{ fontSize: 10, color: C.textMuted }}>•</span>
                    <span style={{ fontSize: 12, color: C.textMuted }}>📅 {r.date}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, color: r.typeColor,
                      background: r.typeBg, padding: '2px 8px', borderRadius: 10,
                    }}>
                      {r.type}
                    </span>
                  </div>
                </div>

                {/* Status + actions */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                  <Badge bg={sc.bg} color={sc.color}>{r.status}</Badge>
                  {r.status === 'Ready' && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <Button size="sm" variant="secondary" iconLeft="download"
                        onClick={() => showToast(`${r.name} downloaded!`, 'success')}>
                        Download
                      </Button>
                      <Button size="sm" variant="whatsapp" iconLeft="whatsapp"
                        onClick={() => showToast('Sent to WhatsApp!', 'success')}>
                        WhatsApp
                      </Button>
                    </div>
                  )}
                  {r.status === 'Pending' && (
                    <span style={{ fontSize: 11, color: C.textMuted, fontStyle: 'italic' }}>Processing…</span>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
