import React, { useRef, useState, useCallback, useEffect, useImperativeHandle, forwardRef } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw } from 'lucide-react';

const CameraFeed = forwardRef(({ onCapture, label = "카메라", results = null }, ref) => {
    const webcamRef = useRef(null);
    const canvasRef = useRef(null);
    const [deviceIndex, setDeviceIndex] = useState(0);
    const [devices, setDevices] = useState([]);

    const handleDevices = useCallback(
        (mediaDevices) =>
            setDevices(mediaDevices.filter(({ kind }) => kind === "videoinput")),
        [setDevices]
    );

    React.useEffect(() => {
        navigator.mediaDevices.enumerateDevices().then(handleDevices);
    }, [handleDevices]);

    // Draw bounding boxes when results change
    useEffect(() => {
        if (!canvasRef.current || !webcamRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const video = webcamRef.current.video;

        if (!video || video.readyState !== 4) return;

        // Sync canvas size with video display size
        canvas.width = video.clientWidth;
        canvas.height = video.clientHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results && results.bbox) {
            const [x1, y1, x2, y2] = results.bbox;

            // Adjust coordinates based on video scale
            const scaleX = canvas.width / video.videoWidth;
            const scaleY = canvas.height / video.videoHeight;

            const bx = x1 * scaleX;
            const by = y1 * scaleY;
            const bw = (x2 - x1) * scaleX;
            const bh = (y2 - y1) * scaleY;

            // Draw Box
            ctx.strokeStyle = results.identified ? '#10b981' : '#3b82f6'; // Green if identified, Blue if unknown
            ctx.lineWidth = 3;
            ctx.strokeRect(bx, by, bw, bh);

            // Draw Label background
            ctx.fillStyle = results.identified ? '#10b981' : '#3b82f6';
            ctx.font = 'bold 16px Arial';
            const labelText = `${results.name}${results.identified ? ` (${(results.similarity * 100).toFixed(0)}%)` : ''}`;
            const textWidth = ctx.measureText(labelText).width;
            ctx.fillRect(bx, by - 25, textWidth + 10, 25);

            // Draw Label text
            ctx.fillStyle = '#ffffff';
            ctx.fillText(labelText, bx + 5, by - 7);
        }
    }, [results]);

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
            onCapture(imageSrc);
        }
    }, [webcamRef, onCapture]);

    const switchCamera = () => {
        setDeviceIndex((prev) => (prev + 1) % devices.length);
    };

    useImperativeHandle(ref, () => ({
        getScreenshot: () => webcamRef.current?.getScreenshot()
    }));

    return (
        <div className="relative w-full max-w-lg mx-auto bg-black rounded-lg overflow-hidden shadow-lg border-2 border-gray-800">
            <div className="absolute top-2 left-2 z-20 bg-black/50 text-white px-2 py-1 rounded text-sm flex items-center gap-1">
                <Camera size={16} />
                {label}
            </div>

            {devices.length > 1 && (
                <button
                    onClick={switchCamera}
                    className="absolute top-2 right-2 z-20 bg-white/20 hover:bg-white/30 text-white p-1 rounded-full transition"
                >
                    <RefreshCw size={16} />
                </button>
            )}

            <div className="relative flex justify-center items-center">
                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{
                        deviceId: devices[deviceIndex]?.deviceId,
                        width: 640,
                        height: 480
                    }}
                    className="w-full h-auto"
                />
                <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
                />
            </div>

            <div className="p-4 bg-gray-900 flex justify-center">
                <button
                    onClick={capture}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full font-semibold shadow-lg transition transform hover:scale-105 active:scale-95"
                >
                    캡처
                </button>
            </div>
        </div>
    );
});

export default CameraFeed;
