import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { PrinterIcon } from '@heroicons/react/24/outline';

const QR_SIZES = [
  { label: 'Small', value: 200 },
  { label: 'Medium', value: 300 },
  { label: 'Large', value: 400 },
] as const;

export default function AdminQRGeneratorPage() {
  const [hospitalName, setHospitalName] = useState('');
  const [qrSize, setQrSize] = useState(300);
  const printRef = useRef<HTMLDivElement>(null);

  const kioskUrl = `${window.location.origin}/kiosk`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Print-only styles */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #qr-print-area, #qr-print-area * { visibility: visible !important; }
          #qr-print-area {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            text-align: center !important;
          }
        }
      `}</style>

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hospital Kiosk QR Code</h1>
          <p className="text-gray-500 mt-1">
            Print this QR code and place it at the hospital reception/waiting area. Patients can scan it to check in.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-800">Customization</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hospital Name (displayed above QR)
              </label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g. City General Hospital"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">QR Code Size</label>
              <div className="flex gap-3">
                {QR_SIZES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setQrSize(s.value)}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border-2 transition-colors ${
                      qrSize === s.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kiosk URL</label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 font-mono break-all">
                {kioskUrl}
              </div>
            </div>

            <button
              onClick={handlePrint}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors text-lg"
            >
              <PrinterIcon className="w-5 h-5" />
              Print QR Code
            </button>
          </div>

          {/* QR Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center justify-center">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">Preview</h2>

            <div ref={printRef} id="qr-print-area" className="flex flex-col items-center gap-4">
              {hospitalName && (
                <h3 className="text-2xl font-bold text-gray-900">{hospitalName}</h3>
              )}
              <p className="text-gray-500 text-sm">Scan to check in</p>
              <div className="p-4 bg-white border-2 border-gray-100 rounded-xl">
                <QRCodeSVG
                  value={kioskUrl}
                  size={qrSize}
                  level="H"
                  includeMargin
                />
              </div>
              <p className="text-xs text-gray-400 font-mono break-all max-w-xs text-center">
                {kioskUrl}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
