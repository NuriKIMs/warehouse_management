import React, { useEffect, useRef, useState } from 'react';
import { X, ScanLine, RefreshCw, CameraOff } from 'lucide-react';

interface ScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>('');
  const [scanning, setScanning] = useState(true);

  const startCamera = async () => {
    setError('');
    
    // Check if browser supports mediaDevices
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('이 브라우저는 카메라를 지원하지 않습니다.');
        return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
            facingMode: 'environment' 
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      } else {
        // Component unmounted during await, stop stream immediately
        stream.getTracks().forEach(track => track.stop());
      }
    } catch (err: any) {
      console.error("Camera error:", err);
      let msg = '카메라를 실행할 수 없습니다.';
      
      // Handle specific error cases
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.message?.includes('Permission dismissed')) {
          msg = '카메라 권한이 거부되었습니다. 브라우저 설정에서 권한을 허용해주세요.';
      } else if (err.name === 'NotFoundError') {
          msg = '카메라 장치를 찾을 수 없습니다.';
      } else if (err.name === 'NotReadableError') {
          msg = '카메라에 접근할 수 없습니다. 다른 앱에서 사용 중인지 확인해주세요.';
      } else if (err.message) {
          msg = `카메라 오류: ${err.message}`;
      }
      
      setError(msg);
    }
  };

  useEffect(() => {
    startCamera();

    return () => {
      // Cleanup: stop all tracks when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
         const stream = videoRef.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleSimulateScan = () => {
    setScanning(false);
    // Simulate processing delay
    setTimeout(() => {
        onScan('8801234567891'); 
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="absolute top-4 right-4 z-20">
        <button onClick={onClose} className="p-4 bg-white/20 rounded-full text-white backdrop-blur-sm active:bg-white/30 transition-colors">
          <X size={32} />
        </button>
      </div>

      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-gray-900">
        {error ? (
          <div className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto animate-in fade-in duration-300">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                <CameraOff size={40} className="text-red-400" />
            </div>
            <p className="mb-8 text-white font-bold text-xl leading-relaxed break-keep">{error}</p>
            
            <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={() => startCamera()}
                  className="flex items-center justify-center gap-2 bg-gray-700 text-white px-8 py-4 rounded-xl font-bold text-lg active:scale-95 transition-transform"
                >
                  <RefreshCw size={24} /> 다시 시도
                </button>
                <button 
                  onClick={handleSimulateScan}
                  className="bg-brand-600 text-white px-8 py-4 rounded-xl font-bold text-lg active:scale-95 transition-transform shadow-lg shadow-brand-900/50"
                >
                  (데모용) 바코드 인식 시뮬레이션
                </button>
            </div>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Overlay UI */}
            <div className="relative z-10 w-72 h-72 border-4 border-white/50 rounded-3xl flex items-center justify-center shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                <div className="w-64 h-0.5 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] animate-pulse" />
                <ScanLine className="absolute text-white/20 w-32 h-32" />
                
                {/* Corner Markers */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl-xl -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr-xl -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl-xl -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white rounded-br-xl -mb-1 -mr-1"></div>
            </div>
            
            {/* Click area to simulate scan in browser without working camera */}
            <button 
              onClick={handleSimulateScan}
              className="absolute bottom-24 bg-black/40 backdrop-blur-md text-white px-6 py-3 rounded-full border border-white/20 text-sm font-medium hover:bg-black/60 transition-colors"
            >
              화면을 터치하여 스캔 (시뮬레이션)
            </button>
          </>
        )}
      </div>
      
      <div className="p-8 bg-black text-white text-center pb-12 safe-area-pb">
        <p className="text-lg font-medium opacity-90">바코드를 사각형 안에 맞춰주세요</p>
      </div>
    </div>
  );
};