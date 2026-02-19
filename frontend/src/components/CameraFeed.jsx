import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw } from 'lucide-react';

const CameraFeed = ({ onCapture, label = "카메라" }) => {
    const webcamRef = useRef(null);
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

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
            // Convert base64 to blob/file if needed, but for now pass base64
            // Actually api expects File object. 
            // We can convert inside this component or parent.
            // Let's pass the base64 string to parent.
            onCapture(imageSrc);
        }
    }, [webcamRef, onCapture]);

    const switchCamera = () => {
        setDeviceIndex((prev) => (prev + 1) % devices.length);
    };

    return (
        <div className="relative w-full max-w-lg mx-auto bg-black rounded-lg overflow-hidden shadow-lg">
            <div className="absolute top-2 left-2 z-10 bg-black/50 text-white px-2 py-1 rounded text-sm flex items-center gap-1">
                <Camera size={16} />
                {label}
            </div>

            {devices.length > 1 && (
                <button
                    onClick={switchCamera}
                    className="absolute top-2 right-2 z-10 bg-white/20 hover:bg-white/30 text-white p-1 rounded-full transition"
                >
                    <RefreshCw size={16} />
                </button>
            )}

            <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={{ deviceId: devices[deviceIndex]?.deviceId }}
                className="w-full h-auto object-cover"
            />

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
};

export default CameraFeed;
