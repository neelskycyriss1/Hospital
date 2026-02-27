import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import lcdService, { LcdDisplay } from '../../services/lcdService';

const REFRESH_INTERVAL = 10_000;

function LcdQueueDisplay() {
  const { departmentId } = useParams<{ departmentId?: string }>();
  const [displays, setDisplays] = useState<LcdDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchData = useCallback(async () => {
    try {
      if (departmentId) {
        const res = await lcdService.getDepartmentDisplay(departmentId);
        setDisplays([res.data.data]);
      } else {
        const res = await lcdService.getAllDisplays();
        setDisplays(res.data.data);
      }
    } catch {
      /* silently retry on next interval */
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    fetchData();
    const dataInterval = setInterval(fetchData, REFRESH_INTERVAL);
    const clockInterval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      clearInterval(dataInterval);
      clearInterval(clockInterval);
    };
  }, [fetchData]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight) return;

    let direction = 1;
    const interval = setInterval(() => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight) {
        direction = -1;
      } else if (el.scrollTop <= 0) {
        direction = 1;
      }
      el.scrollTop += direction;
    }, 50);

    return () => clearInterval(interval);
  }, [displays]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#1a1a2e' }}>
        <div className="text-white text-3xl animate-pulse">Loading Queue Display...</div>
      </div>
    );
  }

  if (displays.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: '#1a1a2e' }}>
        <div className="text-white text-4xl font-bold mb-4">Queue Display</div>
        <div className="text-gray-400 text-2xl">No active queues at the moment</div>
        <div className="text-gray-500 text-lg mt-4">
          {currentTime.toLocaleTimeString()}
        </div>
      </div>
    );
  }

  if (departmentId && displays.length === 1) {
    return <SingleDepartmentView display={displays[0]} currentTime={currentTime} scrollRef={scrollRef} />;
  }

  return (
    <div className="min-h-screen p-6" style={{ background: '#1a1a2e' }}>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-white text-4xl font-bold">Queue Display</h1>
        <div className="text-gray-300 text-2xl font-mono">{currentTime.toLocaleTimeString()}</div>
      </div>
      <div
        ref={scrollRef}
        className="grid gap-6"
        style={{
          gridTemplateColumns: displays.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(480px, 1fr))',
          maxHeight: 'calc(100vh - 120px)',
          overflowY: 'auto',
        }}
      >
        {displays.map((d, i) => (
          <DepartmentCard key={i} display={d} />
        ))}
      </div>
    </div>
  );
}

function SingleDepartmentView({
  display,
  currentTime,
  scrollRef,
}: {
  display: LcdDisplay;
  currentTime: Date;
  scrollRef: React.RefObject<HTMLDivElement>;
}) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#1a1a2e' }}>
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-700">
        <div>
          <h1 className="text-white text-5xl font-bold">{display.departmentName}</h1>
          {display.doctorName && (
            <p className="text-gray-300 text-2xl mt-2">{display.doctorName}</p>
          )}
        </div>
        <div className="text-gray-300 text-3xl font-mono">{currentTime.toLocaleTimeString()}</div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row p-8 gap-8">
        <div className="lg:w-1/3 flex flex-col items-center justify-center rounded-2xl p-8" style={{ background: '#16213e' }}>
          <div className="text-gray-400 text-2xl mb-4 uppercase tracking-widest">Now Serving</div>
          {display.currentlyServing ? (
            <>
              <div
                className="text-9xl font-bold mb-6"
                style={{ color: '#00e676' }}
              >
                {display.currentlyServing.queueNumber}
              </div>
              <div className="text-gray-300 text-2xl">{display.currentlyServing.patientName}</div>
              <div
                className="mt-4 px-6 py-2 rounded-full text-lg font-semibold"
                style={{
                  background: display.currentlyServing.status === 'IN_CONSULTATION' ? '#1b5e20' : '#e65100',
                  color: '#fff',
                }}
              >
                {display.currentlyServing.status === 'IN_CONSULTATION' ? 'In Consultation' : 'Called'}
              </div>
            </>
          ) : (
            <div className="text-gray-500 text-3xl">---</div>
          )}
        </div>

        <div className="lg:w-2/3 flex flex-col rounded-2xl p-8" style={{ background: '#16213e' }}>
          <div className="flex items-center justify-between mb-6">
            <div className="text-gray-400 text-2xl uppercase tracking-widest">Waiting</div>
            <div
              className="px-4 py-1 rounded-full text-lg font-semibold"
              style={{ background: '#0d47a1', color: '#fff' }}
            >
              {display.totalWaiting} in queue
            </div>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-hidden">
            {display.waitingQueue.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500 text-2xl">
                No patients waiting
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {display.waitingQueue.map((entry) => (
                  <div
                    key={entry.queueId}
                    className="flex flex-col items-center justify-center rounded-xl p-4"
                    style={{ background: '#1a1a2e', border: '1px solid #2d2d5e' }}
                  >
                    <div className="text-white text-4xl font-bold mb-2">{entry.queueNumber}</div>
                    <div className="text-gray-400 text-sm text-center truncate w-full">{entry.patientName}</div>
                    {entry.estimatedWaitMinutes != null && (
                      <div className="text-gray-500 text-xs mt-1">~{entry.estimatedWaitMinutes} min</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DepartmentCard({ display }: { display: LcdDisplay }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: '#16213e', border: '1px solid #2d2d5e' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-2xl font-bold">{display.departmentName}</h2>
          {display.doctorName && <p className="text-gray-400 text-sm">{display.doctorName}</p>}
        </div>
        <span
          className="px-3 py-1 rounded-full text-sm font-semibold"
          style={{ background: '#0d47a1', color: '#fff' }}
        >
          {display.totalWaiting} waiting
        </span>
      </div>

      <div className="flex items-center gap-4 mb-4 p-4 rounded-xl" style={{ background: '#1a1a2e' }}>
        <div className="text-gray-400 text-sm uppercase tracking-wider">Now Serving:</div>
        {display.currentlyServing ? (
          <div className="flex items-center gap-3">
            <span className="text-4xl font-bold" style={{ color: '#00e676' }}>
              {display.currentlyServing.queueNumber}
            </span>
            <span className="text-gray-300">{display.currentlyServing.patientName}</span>
          </div>
        ) : (
          <span className="text-gray-500">---</span>
        )}
      </div>

      {display.waitingQueue.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {display.waitingQueue.slice(0, 12).map((entry) => (
            <div
              key={entry.queueId}
              className="flex flex-col items-center px-3 py-2 rounded-lg"
              style={{ background: '#1a1a2e', border: '1px solid #2d2d5e' }}
            >
              <span className="text-white text-xl font-bold">{entry.queueNumber}</span>
              <span className="text-gray-500 text-xs truncate max-w-[80px]">{entry.patientName}</span>
            </div>
          ))}
          {display.waitingQueue.length > 12 && (
            <div className="flex items-center px-3 py-2 text-gray-400 text-sm">
              +{display.waitingQueue.length - 12} more
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default LcdQueueDisplay;
