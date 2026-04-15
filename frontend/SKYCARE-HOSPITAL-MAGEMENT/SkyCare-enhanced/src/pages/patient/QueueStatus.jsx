import React, { useState, useEffect } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import Card   from '../../components/ui/Card';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/SharedUI';
import { useToast }   from '../../context/ToastContext';

export default function QueueStatus() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { showToast } = useToast();
  const [inQueue,  setInQueue]  = useState(false);
  const [position, setPosition] = useState(5);
  const TOTAL = 8;

  useEffect(() => {
    if (!inQueue) return;
    const t = setInterval(() => setPosition(p => (p > 1 ? p - 1 : 1)), 10000);
    return () => clearInterval(t);
  }, [inQueue]);

  const estWait  = position * 12;
  const progress = ((TOTAL - position) / TOTAL) * 100;

  const handleCheckIn = () => { setInQueue(true);  showToast('Joined queue! Position: #5', 'success'); };
  const handleLeave   = () => { setInQueue(false); setPosition(5); showToast("You've left the queue.", 'info'); };

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      <h2 style={{ margin: '0 0 24px', fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>Queue Status</h2>

      {!inQueue ? (
        <Card style={{ padding: 'clamp(24px, 4vw, 52px)', textAlign: 'center' }}>
          <EmptyState
            iconName="queue"
            title="You are not in any queue today"
            subtitle="Check in for your appointment to join the queue and track your real-time waiting position."
          />
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}>
            <Button size="lg" iconLeft="check" onClick={handleCheckIn}>Check In & Join Queue</Button>
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Main banner */}
          <div style={{
            background: 'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
            borderRadius: 20, padding: 'clamp(22px, 3vw, 32px) clamp(20px, 3vw, 36px)',
            boxShadow: '0 12px 40px rgba(30,64,175,.3)',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', right: -40, top: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,.05)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', left: -20, bottom: -40, width: 150, height: 150, borderRadius: '50%', background: 'rgba(6,182,212,.12)', pointerEvents: 'none' }} />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <p style={{ margin: 0, color: 'rgba(255,255,255,.6)', fontSize: 13, fontWeight: 600 }}>Your Queue Position</p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                    <span style={{ fontSize: 'clamp(50px,8vw,72px)', fontWeight: 900, color: '#fff', lineHeight: 1 }}>#{position}</span>
                    <span style={{ fontSize: 16, color: 'rgba(255,255,255,.5)', fontWeight: 600 }}>/ {TOTAL}</span>
                  </div>
                </div>
                <div style={{
                  width: 68, height: 68, borderRadius: '50%',
                  background: 'rgba(255,255,255,.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(0,0,0,.2)',
                }}>
                  <Icon name="queue" color="#fff" size={30} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 'clamp(16px,3vw,28px)', flexWrap: 'wrap', marginBottom: isMobile ? 14 : 22 }}>
                {[
                  ['Est. Wait', `${estWait} mins`],
                  ['Doctor', 'Dr. Venkat Reddy'],
                  ['Department', 'Cardiology'],
                  ['Room', 'OPD – 3B'],
                ].map(([l, v]) => (
                  <div key={l}>
                    <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>{l}</p>
                    <p style={{ margin: '3px 0 0', fontWeight: 800, fontSize: 14, color: '#fff' }}>{v}</p>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', fontWeight: 600 }}>Queue Progress</span>
                  <span style={{ fontSize: 12, color: '#fff', fontWeight: 700 }}>{Math.round(progress)}% through</span>
                </div>
                <div style={{ height: 8, background: 'rgba(255,255,255,.15)', borderRadius: 4 }}>
                  <div style={{
                    height: '100%', width: `${progress}%`,
                    background: 'linear-gradient(90deg, #67E8F9, #22D3EE)',
                    borderRadius: 4, transition: 'width .5s',
                    boxShadow: '0 0 10px rgba(34,211,238,.4)',
                  }} />
                </div>
              </div>
            </div>
          </div>

          {/* Tracker */}
          <Card style={{ padding: 'clamp(14px,2vw,26px)' }}>
            <h3 style={{ margin: '0 0 20px', fontWeight: 800, color: C.text, fontSize: 15 }}>Queue Tracker</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Array.from({ length: Math.min(TOTAL, 7) }, (_, i) => {
                const num    = i + 1;
                const done   = num < position;
                const active = num === position;
                return (
                  <div key={num} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: done ? C.success : active ? C.primary : C.border,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background .4s',
                      boxShadow: active ? '0 4px 14px rgba(30,64,175,.35)' : 'none',
                    }}>
                      {done
                        ? <Icon name="check" size={15} color="#fff" />
                        : <span style={{ color: active ? '#fff' : C.textMuted, fontWeight: 800, fontSize: 13 }}>{num}</span>
                      }
                    </div>
                    <div style={{
                      flex: 1, height: 5, borderRadius: 3,
                      background: done ? C.success : active ? C.primaryLight : C.border,
                      transition: 'background .4s',
                    }} />
                    {active && (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        background: C.primaryLight, padding: '3px 9px',
                        borderRadius: 20, flexShrink: 0,
                      }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.primary, animation: 'pulse 1.5s infinite' }} />
                        <span style={{ fontSize: 11, fontWeight: 700, color: C.primary }}>You are here</span>
                      </div>
                    )}
                    {done && <span style={{ fontSize: 11, color: C.success, flexShrink: 0, fontWeight: 600 }}>✓ Done</span>}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Notice + leave */}
          <Card style={{ padding: 22 }}>
            <div style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: '#FFFBEB', border: '1px solid #FDE68A',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Icon name="alertTriangle" color="#D97706" size={18} />
              </div>
              <p style={{ margin: 0, fontSize: 13, color: C.textMuted, lineHeight: 1.6 }}>
                Please stay nearby. You'll be called in when it's your turn. Missing your slot may require re-joining the queue.
              </p>
            </div>
            <Button variant="danger" iconLeft="x" onClick={handleLeave}>Leave Queue</Button>
          </Card>
        </div>
      )}
    </div>
  );
}
