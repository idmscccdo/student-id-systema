// pages/Camera.jsx
import { useRef, useState, useEffect } from "react";
import Modal from "../components/Modal";
import { FiCamera, FiUpload, FiTrash2, FiSave, FiSettings, FiRefreshCw } from "react-icons/fi";

export default function Camera({ isOpen, onClose, onSave, existingPhoto, studentName, studentDBId }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const overlayCanvasRef = useRef(null);
    const [cameraStream, setCameraStream] = useState(null);
    const [capturedImage, setCapturedImage] = useState(existingPhoto || null);
    const [cameraActive, setCameraActive] = useState(false);
    const [devices, setDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState("");
    const [resolution, setResolution] = useState("1280x720");
    const [quality, setQuality] = useState("high");
    const [isStartingCamera, setIsStartingCamera] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isDetectingCameras, setIsDetectingCameras] = useState(false);
    const [cameraPermission, setCameraPermission] = useState(null);
    
    // Camera capabilities
    const [availableResolutions, setAvailableResolutions] = useState([
        { label: "HD (1280x720)", value: "1280x720" },
        { label: "Full HD (1920x1080)", value: "1920x1080" },
        { label: "SD (640x480)", value: "640x480" },
        { label: "Small (320x240)", value: "320x240" }
    ]);
    const [currentDeviceName, setCurrentDeviceName] = useState("");
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    
    // Square frame dimensions (calculated from video dimensions)
    const [frameRect, setFrameRect] = useState({ x: 0, y: 0, size: 0 });

    // 👇 ADJUST THIS VALUE TO CHANGE THE SQUARE SIZE (0.5 = 50%, 0.9 = 90%)
    const SQUARE_SIZE_PERCENT = 0.8; // Change this to make the square bigger or smaller

    // Get available camera devices with permission
    const getCameraDevices = async () => {
        setIsDetectingCameras(true);
        setErrorMessage("");
        
        try {
            const permissionStatus = await navigator.permissions.query({ name: 'camera' });
            setCameraPermission(permissionStatus.state);
            
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            console.log("📹 Found cameras:", videoDevices.length);
            videoDevices.forEach((device, index) => {
                console.log(`  Camera ${index + 1}:`, device.label || "Unknown Camera");
            });
            
            setDevices(videoDevices);
            
            if (videoDevices.length > 0) {
                const firstDevice = videoDevices[0];
                setSelectedDeviceId(firstDevice.deviceId);
                setCurrentDeviceName(firstDevice.label || "Camera");
                
                if (firstDevice.deviceId) {
                    await detectCameraCapabilities(firstDevice.deviceId);
                }
                return videoDevices;
            } else {
                setErrorMessage("No camera found on your device. Please connect a camera.");
                return [];
            }
        } catch (err) {
            console.error("Error getting camera devices:", err);
            
            if (err.name === 'NotAllowedError') {
                setErrorMessage("Camera permission denied. Please allow camera access.");
            } else if (err.name === 'NotFoundError') {
                setErrorMessage("No camera found on your device.");
            } else {
                setErrorMessage("Unable to detect cameras: " + err.message);
            }
            return [];
        } finally {
            setIsDetectingCameras(false);
        }
    };

    // Detect camera capabilities
    const detectCameraCapabilities = async (deviceId) => {
        if (!deviceId) {
            console.warn("No deviceId provided for capability detection");
            return;
        }
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { deviceId: { exact: deviceId } }
            });
            const track = stream.getVideoTracks()[0];
            const capabilities = track.getCapabilities();
            const settings = track.getSettings();
            
            console.log("🎥 Camera capabilities:", capabilities);
            console.log("📷 Current settings:", settings);
            
            if (capabilities.width && capabilities.height) {
                const supportedResolutions = [];
                
                const resolutionsToCheck = [
                    { label: "Full HD (1920x1080)", value: "1920x1080", width: 1920, height: 1080 },
                    { label: "HD (1280x720)", value: "1280x720", width: 1280, height: 720 },
                    { label: "WXGA (1366x768)", value: "1366x768", width: 1366, height: 768 },
                    { label: "SD (640x480)", value: "640x480", width: 640, height: 480 },
                    { label: "Small (320x240)", value: "320x240", width: 320, height: 240 }
                ];
                
                for (const res of resolutionsToCheck) {
                    if (capabilities.width.max >= res.width && capabilities.height.max >= res.height) {
                        supportedResolutions.push(res);
                    }
                }
                
                if (supportedResolutions.length > 0) {
                    setAvailableResolutions(supportedResolutions);
                    const hasHD = supportedResolutions.some(r => r.value === "1280x720");
                    if (hasHD && settings.width >= 1280) {
                        setResolution("1280x720");
                    } else {
                        setResolution(supportedResolutions[0].value);
                    }
                }
            }
            
            if (settings.deviceId) {
                const device = devices.find(d => d.deviceId === settings.deviceId);
                if (device && device.label) {
                    setCurrentDeviceName(device.label);
                }
            }
            
            stream.getTracks().forEach(track => track.stop());
            
        } catch (err) {
            console.error("Error detecting camera capabilities:", err);
            setResolution("640x480");
        }
    };

    // Start camera
    const startCamera = async () => {
        if (isStartingCamera) return;
        setIsStartingCamera(true);
        setErrorMessage("");
        setIsVideoPlaying(false);
        
        try {
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
                setCameraStream(null);
                setCameraActive(false);
            }
            
            await new Promise(resolve => setTimeout(resolve, 200));
            
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            
            const [width, height] = resolution.split('x').map(Number);
            
            const constraints = {
                video: {
                    width: { ideal: width },
                    height: { ideal: height },
                    facingMode: 'user'
                },
                audio: false
            };
            
            if (selectedDeviceId && selectedDeviceId !== '') {
                constraints.video.deviceId = { exact: selectedDeviceId };
            }
            
            console.log("📷 Starting camera with constraints:", constraints);
            
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            
            if (stream.getVideoTracks().length === 0) {
                throw new Error("No video track available");
            }
            
            const videoTrack = stream.getVideoTracks()[0];
            console.log("✅ Camera started:", videoTrack.label);
            console.log("✅ Video track settings:", videoTrack.getSettings());
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    console.log("✅ Video metadata loaded");
                    videoRef.current.play()
                        .then(() => {
                            console.log("✅ Video playing successfully");
                            setIsVideoPlaying(true);
                            setCameraActive(true);
                            // Calculate and draw square frame
                            setTimeout(() => {
                                calculateFrameRect();
                                drawSquareOverlay();
                            }, 100);
                        })
                        .catch(err => {
                            console.error("❌ Error playing video:", err);
                            setErrorMessage("Failed to play video: " + err.message);
                        });
                };
                
                videoRef.current.onerror = (err) => {
                    console.error("❌ Video element error:", err);
                    setErrorMessage("Video element error: " + err.message);
                };
            }
            
            setCameraStream(stream);
            setCurrentDeviceName(videoTrack.label || "Camera");
            
        } catch (err) {
            console.error("❌ Error starting camera:", err);
            setCameraActive(false);
            setIsVideoPlaying(false);
            
            if (err.name === 'NotAllowedError') {
                setErrorMessage("Camera access denied. Please allow camera permission.");
            } else if (err.name === 'NotFoundError') {
                setErrorMessage("No camera found on your device.");
            } else if (err.name === 'NotReadableError') {
                setErrorMessage("Camera is already in use by another application.");
            } else if (err.name === 'OverconstrainedError') {
                setErrorMessage("Selected resolution not supported. Trying default...");
                try {
                    const defaultStream = await navigator.mediaDevices.getUserMedia({ 
                        video: true,
                        audio: false 
                    });
                    
                    if (defaultStream.getVideoTracks().length > 0) {
                        if (videoRef.current) {
                            videoRef.current.srcObject = defaultStream;
                            await videoRef.current.play();
                            setIsVideoPlaying(true);
                            setCameraActive(true);
                            setCameraStream(defaultStream);
                            setErrorMessage("");
                            setTimeout(() => {
                                calculateFrameRect();
                                drawSquareOverlay();
                            }, 100);
                        }
                    }
                } catch (fallbackErr) {
                    console.error("❌ Fallback camera failed:", fallbackErr);
                    setErrorMessage("Unable to access camera with any settings.");
                }
            } else {
                setErrorMessage("Unable to access camera: " + err.message);
            }
        } finally {
            setIsStartingCamera(false);
        }
    };

    // Stop camera
    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
            setCameraActive(false);
            setIsVideoPlaying(false);
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        clearOverlay();
    };

    // Calculate the square frame rectangle based on video dimensions
    const calculateFrameRect = () => {
        const video = videoRef.current;
        if (!video) return;
        
        const w = video.videoWidth || 1280;
        const h = video.videoHeight || 720;
        const size = Math.min(w, h) * SQUARE_SIZE_PERCENT; // 👈 Uses the constant
        const x = (w - size) / 2;
        const y = (h - size) / 2;
        
        setFrameRect({ x, y, size });
    };

    // Draw square frame overlay
    const drawSquareOverlay = () => {
        const canvas = overlayCanvasRef.current;
        if (!canvas) return;
        
        const video = videoRef.current;
        if (!video || !isVideoPlaying) return;
        
        const ctx = canvas.getContext('2d');
        
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const w = canvas.width;
        const h = canvas.height;
        const size = Math.min(w, h) * SQUARE_SIZE_PERCENT; // 👈 Uses the constant
        const x = (w - size) / 2;
        const y = (h - size) / 2;
        
        const color = "#00ff00";
        const opacity = 0.6;
        
        ctx.strokeStyle = color;
        ctx.globalAlpha = opacity;
        ctx.lineWidth = 2;
        
        // Draw square frame
        ctx.strokeRect(x, y, size, size);
        
        // Draw corner marks
        const cornerSize = 20;
        const offset = 5;
        // Top-left
        ctx.beginPath();
        ctx.moveTo(x + offset, y + cornerSize);
        ctx.lineTo(x + offset, y + offset);
        ctx.lineTo(x + cornerSize, y + offset);
        ctx.stroke();
        // Top-right
        ctx.beginPath();
        ctx.moveTo(x + size - cornerSize, y + offset);
        ctx.lineTo(x + size - offset, y + offset);
        ctx.lineTo(x + size - offset, y + cornerSize);
        ctx.stroke();
        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(x + offset, y + size - cornerSize);
        ctx.lineTo(x + offset, y + size - offset);
        ctx.lineTo(x + cornerSize, y + size - offset);
        ctx.stroke();
        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(x + size - cornerSize, y + size - offset);
        ctx.lineTo(x + size - offset, y + size - offset);
        ctx.lineTo(x + size - offset, y + size - cornerSize);
        ctx.stroke();
        
        // Darken outside the square (optional - helps focus on the square area)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.globalAlpha = 0.3;
        // Top rectangle
        ctx.fillRect(0, 0, w, y);
        // Bottom rectangle
        ctx.fillRect(0, y + size, w, h - y - size);
        // Left rectangle
        ctx.fillRect(0, y, x, size);
        // Right rectangle
        ctx.fillRect(x + size, y, w - x - size, size);
        
        ctx.globalAlpha = 1;
    };

    // Clear overlay
    const clearOverlay = () => {
        const canvas = overlayCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    // Capture photo - ONLY captures the area inside the square frame!
    const capturePhoto = () => {
        if (videoRef.current && isVideoPlaying) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            
            // Get the square frame dimensions
            const w = video.videoWidth || 1280;
            const h = video.videoHeight || 720;
            const size = Math.min(w, h) * SQUARE_SIZE_PERCENT; // 👈 Uses the constant
            const x = (w - size) / 2;
            const y = (h - size) / 2;
            
            // Set canvas to the SQUARE size (not full video)
            canvas.width = size;
            canvas.height = size;
            
            const ctx = canvas.getContext('2d');
            
            // Draw ONLY the square portion of the video
            ctx.drawImage(video, x, y, size, size, 0, 0, size, size);
            
            // Draw the frame overlay on the captured image (optional)
            const overlayCanvas = overlayCanvasRef.current;
            if (overlayCanvas) {
                // Draw only the square portion of the overlay
                ctx.drawImage(overlayCanvas, x, y, size, size, 0, 0, size, size);
            }
            
            let qualityValue = 0.9;
            if (quality === 'high') qualityValue = 0.95;
            if (quality === 'medium') qualityValue = 0.8;
            if (quality === 'low') qualityValue = 0.6;
            
            const imageData = canvas.toDataURL('image/jpeg', qualityValue);
            setCapturedImage(imageData);
            stopCamera();
        } else {
            setErrorMessage("Camera is not ready. Please wait for video to load.");
        }
    };

    // Upload photo from file
    const uploadPhoto = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCapturedImage(reader.result);
                if (cameraActive) {
                    stopCamera();
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Clear captured image and restart camera
    const clearPhoto = () => {
        setCapturedImage(null);
        setErrorMessage("");
        setTimeout(() => {
            startCamera();
        }, 500);
    };

    // Save photo to server
    const savePhotoToServer = async () => {
        if (!capturedImage) {
            alert("No photo to save. Please capture or upload a photo first.");
            return;
        }

        if (!studentDBId) {
            alert("Student ID missing. Please refresh and try again.");
            return;
        }

        try {
            const response = await fetch(`/api/students/${studentDBId}/photo`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ 
                    photo: capturedImage, 
                    device: selectedDeviceId || 'webcam', 
                    resolution,
                    frame: 'square'
                }),
            });

            const result = await response.json();

            if (result.success) {
                alert('Photo saved to server successfully!');
                if (onSave) {
                    onSave(result.url || result.data?.file_path || result.data);
                }
                onClose();
            } else {
                alert('Failed to save photo: ' + (result.message || 'Unknown error'));
            }
        } catch (err) {
            console.error('Error saving photo to server:', err);
            alert('Network error while saving photo.');
        }
    };

    // Switch camera
    const switchCamera = async () => {
        if (devices.length > 1) {
            const currentIndex = devices.findIndex(d => d.deviceId === selectedDeviceId);
            const nextIndex = (currentIndex + 1) % devices.length;
            const newDevice = devices[nextIndex];
            setSelectedDeviceId(newDevice.deviceId);
            setCurrentDeviceName(newDevice.label || "Camera");
            await detectCameraCapabilities(newDevice.deviceId);
            setTimeout(() => {
                startCamera();
            }, 300);
        } else {
            alert("Only one camera available");
        }
    };

    // Handle device change
    const handleDeviceChange = async (e) => {
        const newDeviceId = e.target.value;
        setSelectedDeviceId(newDeviceId);
        const selectedDevice = devices.find(d => d.deviceId === newDeviceId);
        setCurrentDeviceName(selectedDevice?.label || "Camera");
        await detectCameraCapabilities(newDeviceId);
        setTimeout(() => {
            startCamera();
        }, 300);
    };

    // Refresh camera list
    const refreshCameras = async () => {
        stopCamera();
        setCapturedImage(null);
        setErrorMessage("");
        await getCameraDevices();
        if (devices.length > 0) {
            setTimeout(() => {
                startCamera();
            }, 300);
        }
    };

    // Redraw overlay when needed
    useEffect(() => {
        if (isVideoPlaying && !capturedImage) {
            calculateFrameRect();
            drawSquareOverlay();
        }
    }, [isVideoPlaying]);

    // Initialize camera when modal opens
    useEffect(() => {
        let mounted = true;
        
        const initCamera = async () => {
            if (!isOpen) return;
            if (capturedImage) return;
            
            try {
                if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
                    setErrorMessage("Camera API not supported in this browser.");
                    return;
                }
                
                const foundDevices = await getCameraDevices();
                
                if (foundDevices.length > 0 && mounted) {
                    await startCamera();
                }
            } catch (err) {
                console.error("Camera init error:", err);
                if (mounted) {
                    setErrorMessage("Failed to initialize camera: " + err.message);
                }
            }
        };
        
        const timer = setTimeout(() => {
            initCamera();
        }, 500);
        
        return () => {
            mounted = false;
            clearTimeout(timer);
            stopCamera();
        };
    }, [isOpen]);

    // Re-start camera when resolution changes
    useEffect(() => {
        if (isOpen && cameraActive && !capturedImage) {
            startCamera();
        }
    }, [resolution]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={() => {
                stopCamera();
                onClose();
            }}
            title={`Capture Photo - ${studentName || 'Student'}`}
            size="full"
        >
            <div className="flex flex-col h-full overflow-hidden">
                {/* Main Content - Camera on Left, Settings + Buttons on Right */}
                <div className="flex-1 flex gap-4 min-h-0 overflow-hidden">
                    
                    {/* Left Side - Camera Preview */}
                    <div className="flex-[2] bg-black rounded-lg overflow-hidden relative">
                        {isDetectingCameras ? (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100">
                                <FiRefreshCw size={48} className="text-slate-400 animate-spin mb-4" />
                                <p className="text-slate-500">Detecting cameras...</p>
                            </div>
                        ) : capturedImage ? (
                            <img 
                                src={capturedImage} 
                                alt="Captured" 
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <>
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-contain absolute top-0 left-0"
                                    style={{ 
                                        backgroundColor: '#1a1a1a',
                                        display: isVideoPlaying || cameraActive ? 'block' : 'none'
                                    }}
                                />
                                {/* Overlay Canvas - Square Frame */}
                                <canvas
                                    ref={overlayCanvasRef}
                                    className="absolute top-0 left-0 w-full h-full pointer-events-none"
                                    style={{ display: isVideoPlaying ? 'block' : 'none' }}
                                />
                                {!isVideoPlaying && !cameraActive && !isStartingCamera && !errorMessage && (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100">
                                        <FiCamera size={64} className="text-slate-400 mb-4" />
                                        <p className="text-slate-500 text-base">Camera ready</p>
                                        <p className="text-slate-400 text-xs mt-1">
                                            {devices.length > 0 ? `${devices.length} camera(s) found` : "No camera detected"}
                                        </p>
                                        {currentDeviceName && (
                                            <p className="text-slate-400 text-xs mt-1">Current: {currentDeviceName}</p>
                                        )}
                                        <div className="flex gap-3 mt-4">
                                            <button
                                                onClick={refreshCameras}
                                                disabled={isDetectingCameras}
                                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition flex items-center gap-2"
                                            >
                                                <FiRefreshCw size={16} className={isDetectingCameras ? "animate-spin" : ""} />
                                                Refresh
                                            </button>
                                            <button
                                                onClick={startCamera}
                                                disabled={isStartingCamera || devices.length === 0}
                                                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition"
                                            >
                                                {isStartingCamera ? 'Starting...' : 'Start Camera'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {isStartingCamera && !isVideoPlaying && (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100">
                                        <FiRefreshCw size={48} className="text-slate-400 animate-spin mb-4" />
                                        <p className="text-slate-500">Starting camera...</p>
                                    </div>
                                )}
                            </>
                        )}
                        
                        {/* Error message overlay */}
                        {errorMessage && !isVideoPlaying && (
                            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg text-sm max-w-md text-center">
                                {errorMessage}
                            </div>
                        )}
                        
                        {/* Video status indicator */}
                        {isVideoPlaying && (
                            <div className="absolute top-2 left-2 flex items-center gap-2 bg-green-500 bg-opacity-80 text-white px-2 py-1 rounded text-xs">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                LIVE
                            </div>
                        )}
                        
                        {/* Square frame indicator */}
                        {isVideoPlaying && (
                            <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                                Square Crop Area
                            </div>
                        )}
                        
                        {/* "Crop" indicator on the frame */}
                        {isVideoPlaying && (
                            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-3 py-1 rounded text-xs">
                                📐 Only the area inside the square will be captured
                            </div>
                        )}
                        
                        <canvas ref={canvasRef} className="hidden" />
                    </div>

                    {/* Right Side - Settings + Buttons */}
                    <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
                        
                        {/* Camera Status Bar */}
                        {!capturedImage && (
                            <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0 p-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${isVideoPlaying ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                                        <span className="text-sm font-medium text-slate-700">
                                            {isVideoPlaying ? 'Camera Active' : isStartingCamera ? 'Starting...' : 'Camera Inactive'}
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-400">
                                        {devices.length} camera(s) available
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Info Panel */}
                        {!capturedImage && isVideoPlaying && (
                            <div className="bg-blue-50 rounded-lg border border-blue-200 flex-shrink-0 p-3">
                                <h3 className="text-sm font-semibold text-blue-800 mb-1">📐 Square Crop Mode</h3>
                                <p className="text-xs text-blue-600">
                                    Only the area inside the green square frame will be captured. 
                                    Position the student within the square before taking the photo.
                                </p>
                            </div>
                        )}

                        {/* Camera Settings Panel */}
                        {!capturedImage && isVideoPlaying && (
                            <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0">
                                <div className="p-3">
                                    <h3 className="text-base font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200 flex items-center gap-2">
                                        <FiSettings size={16} />
                                        Camera Settings
                                    </h3>
                                    
                                    <div className="grid grid-cols-2 gap-3">
                                        {devices.length > 1 && (
                                            <div className="col-span-2">
                                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                                    Camera Device
                                                </label>
                                                <select
                                                    value={selectedDeviceId}
                                                    onChange={handleDeviceChange}
                                                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                                                >
                                                    {devices.map(device => (
                                                        <option key={device.deviceId} value={device.deviceId}>
                                                            {device.label?.substring(0, 40) || `Camera ${device.deviceId.slice(0, 5)}`}
                                                        </option>
                                                    ))}
                                                </select>
                                                <p className="text-xs text-slate-400 mt-1 truncate">
                                                    Current: {currentDeviceName}
                                                </p>
                                            </div>
                                        )}

                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                                Resolution
                                            </label>
                                            <select
                                                value={resolution}
                                                onChange={(e) => setResolution(e.target.value)}
                                                className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                                            >
                                                {availableResolutions.map(res => (
                                                    <option key={res.value} value={res.value}>
                                                        {res.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                                Quality
                                            </label>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => setQuality('high')}
                                                    className={`flex-1 px-2 py-1 rounded text-xs font-medium transition ${
                                                        quality === 'high' 
                                                            ? 'bg-blue-500 text-white' 
                                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                    }`}
                                                >
                                                    High
                                                </button>
                                                <button
                                                    onClick={() => setQuality('medium')}
                                                    className={`flex-1 px-2 py-1 rounded text-xs font-medium transition ${
                                                        quality === 'medium' 
                                                            ? 'bg-blue-500 text-white' 
                                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                    }`}
                                                >
                                                    Med
                                                </button>
                                                <button
                                                    onClick={() => setQuality('low')}
                                                    className={`flex-1 px-2 py-1 rounded text-xs font-medium transition ${
                                                        quality === 'low' 
                                                            ? 'bg-blue-500 text-white' 
                                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                    }`}
                                                >
                                                    Low
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons Panel */}
                        <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0">
                            <div className="p-3">
                                <h3 className="text-base font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200">
                                    Actions
                                </h3>
                                
                                {!capturedImage ? (
                                    <div className="space-y-2">
                                        <button
                                            onClick={capturePhoto}
                                            disabled={!isVideoPlaying}
                                            className="w-full px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FiCamera size={16} />
                                            Capture Square Photo
                                        </button>
                                        
                                        <label className="w-full px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center justify-center gap-2 text-sm font-medium cursor-pointer">
                                            <FiUpload size={16} />
                                            Upload Image
                                            <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
                                        </label>
                                        
                                        {devices.length > 1 && (
                                            <button
                                                onClick={switchCamera}
                                                disabled={!isVideoPlaying}
                                                className="w-full px-3 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                                            >
                                                <FiCamera size={16} />
                                                Switch Camera
                                            </button>
                                        )}
                                        
                                        <button
                                            onClick={refreshCameras}
                                            disabled={isDetectingCameras}
                                            className="w-full px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                                        >
                                            <FiRefreshCw size={16} className={isDetectingCameras ? "animate-spin" : ""} />
                                            Refresh Cameras
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <button
                                            onClick={clearPhoto}
                                            className="w-full px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center justify-center gap-2 text-sm font-medium"
                                        >
                                            <FiTrash2 size={16} />
                                            Retake Photo
                                        </button>
                                        
                                        <button
                                            onClick={savePhotoToServer}
                                            className="w-full px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2 text-sm font-medium"
                                        >
                                            <FiSave size={16} />
                                            Save to Server
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Instruction */}
                <div className="flex-shrink-0 text-center text-slate-500 text-sm py-3 mt-2 border-t border-slate-200">
                    {isDetectingCameras ? (
                        "🔍 Searching for cameras..."
                    ) : !capturedImage && devices.length === 0 ? (
                        "⚠️ No camera detected. Please connect a camera and click Refresh."
                    ) : !capturedImage && !isVideoPlaying && !isStartingCamera ? (
                        "📸 Click 'Start Camera' to begin video preview"
                    ) : !capturedImage ? (
                        "📐 Position the student inside the green square and click 'Capture Square Photo'"
                    ) : (
                        "✅ Square photo captured successfully! You can save or retake."
                    )}
                </div>
            </div>
        </Modal>
    );
}