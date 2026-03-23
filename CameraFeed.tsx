import React, {
  useRef,
  useEffect,
  useState,
  useImperativeHandle,
  forwardRef
} from 'react';

interface CameraFeedProps {
  className?: string;
}

export interface CameraHandle {
  captureFrame: () => Promise<any>;
}

const CameraFeed = forwardRef<CameraHandle, CameraFeedProps>(
  ({ className }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      const startCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true, // ✅ IMPORTANT FIX
            audio: false
          });

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error(err);
          setError("Camera not found. Please allow camera access.");
        }
      };

      startCamera();

      return () => {
        if (videoRef.current?.srcObject) {
          (videoRef.current.srcObject as MediaStream)
            .getTracks()
            .forEach(track => track.stop());
        }
      };
    }, []);

    useImperativeHandle(ref, () => ({
      captureFrame: async () => {
        if (!videoRef.current || !canvasRef.current) {
          throw new Error("Camera not ready");
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.videoWidth === 0 || video.videoHeight === 0) {
          throw new Error("Video stream not ready");
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Canvas error");

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const base64Image = canvas
          .toDataURL('image/jpeg', 0.8)
          .split(',')[1];

        const response = await fetch("http://127.0.0.1:5000/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image })
        });

        if (!response.ok) {
          throw new Error("Backend error");
        }

        const data = await response.json();
        console.log("AI Response:", data);

        return data; // ✅ VERY IMPORTANT
      }
    }));

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center bg-red-900/20 text-red-500 p-8 text-center h-64 rounded-xl">
          <p className="font-bold text-xl mb-2">Camera Error</p>
          <p>{error}</p>
        </div>
      );
    }

    return (
      <div className={`relative overflow-hidden bg-black rounded-2xl ${className}`}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }
);

export default CameraFeed;
