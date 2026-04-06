import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { wardService } from '../../services/wardService';
import { Ward, RoomInfo, BedInfo, WardType } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState, Modal } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const WARD_TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  GENERAL:      { bg: '#DBEAFE', color: '#1D4ED8' },
  SEMI_PRIVATE: { bg: '#E0E7FF', color: '#4338CA' },
  PRIVATE:      { bg: '#F3E8FF', color: '#7C3AED' },
  ICU:          { bg: '#FEE2E2', color: '#991B1B' },
  NICU:         { bg: '#FCE7F3', color: '#9D174D' },
  EMERGENCY:    { bg: '#FEF3C7', color: '#92400E' },
};

const BED_STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  AVAILABLE:   { bg: '#D1FAE5', color: '#065F46' },
  OCCUPIED:    { bg: '#FEE2E2', color: '#991B1B' },
  MAINTENANCE: { bg: '#FEF3C7', color: '#92400E' },
  RESERVED:    { bg: '#E0E7FF', color: '#4338CA' },
};

export default function WardManagement() {
  const [wards, setWards] = useState<Ward[]>([]);
  const [selectedWard, setSelectedWard] = useState<Ward | null>(null);
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWardModal, setShowWardModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showBedModal, setShowBedModal] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const [wardForm, setWardForm] = useState({ name: '', wardType: 'GENERAL' as string, floorNumber: 1, dailyRate: 0, description: '' });
  const [roomForm, setRoomForm] = useState({ roomNumber: '', floorNumber: 1, dailyRate: 0, roomType: 'STANDARD', hasAc: false, hasOxygen: false, hasAttachedBathroom: false });
  const [bedForm, setBedForm] = useState({ bedNumber: '', bedType: 'STANDARD' });

  const fetchWards = async () => {
    try {
      const data = await wardService.getAllWards();
      setWards(data);
    } catch { toast.error('Failed to load wards'); }
    finally { setLoading(false); }
  };

  const fetchWardDetails = async (wardId: string) => {
    try {
      const ward = await wardService.getWardById(wardId);
      setSelectedWard(ward);
      setRooms(ward.rooms || []);
    } catch { toast.error('Failed to load ward details'); }
  };

  useEffect(() => { fetchWards(); }, []);

  const handleCreateWard = async () => {
    try {
      await wardService.createWard(wardForm);
      toast.success('Ward created');
      setShowWardModal(false);
      setWardForm({ name: '', wardType: 'GENERAL', floorNumber: 1, dailyRate: 0, description: '' });
      fetchWards();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed to create ward'); }
  };

  const handleCreateRoom = async () => {
    if (!selectedWard) return;
    try {
      await wardService.createRoom({ ...roomForm, wardId: selectedWard.id });
      toast.success('Room created');
      setShowRoomModal(false);
      setRoomForm({ roomNumber: '', floorNumber: 1, dailyRate: 0, roomType: 'STANDARD', hasAc: false, hasOxygen: false, hasAttachedBathroom: false });
      fetchWardDetails(selectedWard.id);
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed to create room'); }
  };

  const handleCreateBed = async () => {
    if (!selectedRoomId) return;
    try {
      await wardService.createBed({ roomId: selectedRoomId, ...bedForm });
      toast.success('Bed created');
      setShowBedModal(false);
      setBedForm({ bedNumber: '', bedType: 'STANDARD' });
      if (selectedWard) fetchWardDetails(selectedWard.id);
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed to create bed'); }
  };

  const totalBeds = wards.reduce((s, w) => s + w.totalBeds, 0);
  const totalAvailable = wards.reduce((s, w) => s + (w.availableBeds || 0), 0);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}><LoadingSpinner size="lg" /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.text }}>Ward & Bed Management</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Manage wards, rooms, and beds for in-patient care</p>
        </div>
        <RichButton iconLeft="plus" onClick={() => setShowWardModal(true)}>Add Ward</RichButton>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        <StatCard label="Total Wards" value={wards.length} iconName="briefcase" color="#1E40AF" bg="#EFF6FF" />
        <StatCard label="Total Beds" value={totalBeds} iconName="user" color="#7C3AED" bg="#F3E8FF" />
        <StatCard label="Available" value={totalAvailable} iconName="check" color="#059669" bg="#ECFDF5" />
        <StatCard label="Occupied" value={totalBeds - totalAvailable} iconName="clock" color="#DC2626" bg="#FEF2F2" />
      </div>

      {/* Ward List */}
      {selectedWard ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <RichButton variant="ghost" size="sm" iconLeft="chevronLeft" onClick={() => { setSelectedWard(null); setRooms([]); }}>
              Back to Wards
            </RichButton>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.text }}>{selectedWard.name}</h2>
            <Badge {...WARD_TYPE_COLORS[selectedWard.wardType]}>{selectedWard.wardType.replace('_', ' ')}</Badge>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <RichButton size="sm" iconLeft="plus" onClick={() => setShowRoomModal(true)}>Add Room</RichButton>
          </div>

          {rooms.length === 0 ? (
            <EmptyState iconName="briefcase" title="No rooms yet" subtitle="Add rooms to this ward to get started" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
              {rooms.map(room => (
                <RichCard key={room.id} style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ padding: '14px 18px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>Room {room.roomNumber}</h3>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                        Floor {room.floorNumber} &bull; {room.roomType} &bull; ₹{room.dailyRate}/day
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {room.hasAc && <Badge bg="#DBEAFE" color="#1D4ED8">AC</Badge>}
                      {room.hasOxygen && <Badge bg="#D1FAE5" color="#065F46">O₂</Badge>}
                    </div>
                  </div>
                  <div style={{ padding: '12px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: C.textMuted }}>Beds</span>
                      <RichButton variant="ghost" size="sm" iconLeft="plus" onClick={() => { setSelectedRoomId(room.id); setShowBedModal(true); }}>
                        Add Bed
                      </RichButton>
                    </div>
                    {(!room.beds || room.beds.length === 0) ? (
                      <p style={{ fontSize: 12, color: C.textMuted, textAlign: 'center', padding: 12 }}>No beds added</p>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {room.beds.map((bed: BedInfo) => {
                          const sc = BED_STATUS_COLORS[bed.bedStatus] || BED_STATUS_COLORS.AVAILABLE;
                          return (
                            <div key={bed.id} style={{ padding: '8px 14px', borderRadius: 10, background: sc.bg, border: `1px solid ${sc.color}20`, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <Icon name="user" size={14} color={sc.color} />
                              <span style={{ fontSize: 12, fontWeight: 700, color: sc.color }}>{bed.bedNumber}</span>
                              <span style={{ fontSize: 10, fontWeight: 600, color: sc.color, opacity: 0.8 }}>{bed.bedStatus}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </RichCard>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {wards.length === 0 ? (
            <EmptyState iconName="briefcase" title="No wards configured" subtitle="Create your first ward to manage beds" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {wards.map(ward => {
                const wc = WARD_TYPE_COLORS[ward.wardType] || WARD_TYPE_COLORS.GENERAL;
                const occupancy = ward.totalBeds > 0 ? Math.round(((ward.totalBeds - (ward.availableBeds || 0)) / ward.totalBeds) * 100) : 0;
                return (
                  <RichCard key={ward.id} onClick={() => fetchWardDetails(ward.id)} style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', transition: 'all .2s' }}>
                    <div style={{ padding: '16px 20px', borderBottom: `1px solid ${C.border}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.text }}>{ward.name}</h3>
                          <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>Floor {ward.floorNumber} &bull; ₹{ward.dailyRate}/day</p>
                        </div>
                        <Badge bg={wc.bg} color={wc.color}>{ward.wardType.replace('_', ' ')}</Badge>
                      </div>
                      {ward.description && <p style={{ margin: '8px 0 0', fontSize: 12, color: C.textMuted }}>{ward.description}</p>}
                    </div>
                    <div style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                        <span style={{ color: C.textMuted }}>Bed Occupancy</span>
                        <span style={{ color: occupancy > 80 ? '#DC2626' : occupancy > 50 ? '#D97706' : '#059669' }}>{occupancy}%</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 3, background: '#E2E8F0', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${occupancy}%`, borderRadius: 3, background: occupancy > 80 ? '#DC2626' : occupancy > 50 ? '#D97706' : '#059669', transition: 'width .3s' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                        <span style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>{ward.availableBeds || 0} available</span>
                        <span style={{ fontSize: 11, color: C.textMuted, fontWeight: 600 }}>{ward.totalBeds} total</span>
                      </div>
                    </div>
                  </RichCard>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Create Ward Modal */}
      {showWardModal && (
        <Modal title="Create Ward" onClose={() => setShowWardModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input placeholder="Ward Name" value={wardForm.name} onChange={e => setWardForm({ ...wardForm, name: e.target.value })} style={inputStyle} />
            <select value={wardForm.wardType} onChange={e => setWardForm({ ...wardForm, wardType: e.target.value })} style={inputStyle}>
              {Object.values(WardType).map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
            <input type="number" placeholder="Floor Number" value={wardForm.floorNumber} onChange={e => setWardForm({ ...wardForm, floorNumber: +e.target.value })} style={inputStyle} />
            <input type="number" placeholder="Daily Rate (₹)" value={wardForm.dailyRate || ''} onChange={e => setWardForm({ ...wardForm, dailyRate: +e.target.value })} style={inputStyle} />
            <textarea placeholder="Description" value={wardForm.description} onChange={e => setWardForm({ ...wardForm, description: e.target.value })} style={{ ...inputStyle, minHeight: 60 }} />
            <RichButton fullWidth onClick={handleCreateWard}>Create Ward</RichButton>
          </div>
        </Modal>
      )}

      {/* Create Room Modal */}
      {showRoomModal && (
        <Modal title="Create Room" onClose={() => setShowRoomModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input placeholder="Room Number" value={roomForm.roomNumber} onChange={e => setRoomForm({ ...roomForm, roomNumber: e.target.value })} style={inputStyle} />
            <input type="number" placeholder="Floor Number" value={roomForm.floorNumber} onChange={e => setRoomForm({ ...roomForm, floorNumber: +e.target.value })} style={inputStyle} />
            <input type="number" placeholder="Daily Rate (₹)" value={roomForm.dailyRate || ''} onChange={e => setRoomForm({ ...roomForm, dailyRate: +e.target.value })} style={inputStyle} />
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <label style={checkboxStyle}><input type="checkbox" checked={roomForm.hasAc} onChange={e => setRoomForm({ ...roomForm, hasAc: e.target.checked })} /> AC</label>
              <label style={checkboxStyle}><input type="checkbox" checked={roomForm.hasOxygen} onChange={e => setRoomForm({ ...roomForm, hasOxygen: e.target.checked })} /> Oxygen</label>
              <label style={checkboxStyle}><input type="checkbox" checked={roomForm.hasAttachedBathroom} onChange={e => setRoomForm({ ...roomForm, hasAttachedBathroom: e.target.checked })} /> Bathroom</label>
            </div>
            <RichButton fullWidth onClick={handleCreateRoom}>Create Room</RichButton>
          </div>
        </Modal>
      )}

      {/* Create Bed Modal */}
      {showBedModal && (
        <Modal title="Create Bed" onClose={() => setShowBedModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input placeholder="Bed Number (e.g. B1)" value={bedForm.bedNumber} onChange={e => setBedForm({ ...bedForm, bedNumber: e.target.value })} style={inputStyle} />
            <select value={bedForm.bedType} onChange={e => setBedForm({ ...bedForm, bedType: e.target.value })} style={inputStyle}>
              <option value="STANDARD">Standard</option>
              <option value="ELECTRIC">Electric</option>
              <option value="ICU">ICU</option>
              <option value="PEDIATRIC">Pediatric</option>
            </select>
            <RichButton fullWidth onClick={handleCreateBed}>Create Bed</RichButton>
          </div>
        </Modal>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${C.border}`,
  fontSize: 13, fontWeight: 500, fontFamily: 'inherit', outline: 'none', width: '100%', boxSizing: 'border-box',
};

const checkboxStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600, color: C.text, cursor: 'pointer',
};
