// pages/SignaturePad.jsx
import { useRef, useState, useEffect } from "react";
import Modal from "../components/Modal";
import { FiTrash2, FiSave, FiSettings, FiUpload } from "react-icons/fi";

export default function SignaturePad({ isOpen, onClose, onSave, existingSignature, studentDBId }) {
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [ctx, setCtx] = useState(null);
    
    // Signature Settings
    const [penColor, setPenColor] = useState("#000000");
    const [penWidth, setPenWidth] = useState(2);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Initialize canvas
    useEffect(() => {
        if (isOpen && canvasRef.current) {
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            
            // Set canvas size - High quality
            canvas.width = 800;
            canvas.height = 400;
            
            // Set context properties for better quality
            context.lineWidth = penWidth;
            context.lineCap = 'round';
            context.lineJoin = 'round';
            context.strokeStyle = penColor;
            
            // Enable anti-aliasing for smoother lines
            context.imageSmoothingEnabled = true;
            
            // Always use transparent background
            context.clearRect(0, 0, canvas.width, canvas.height);
            
            setCtx(context);
            
            // Load existing signature if any
            if (existingSignature) {
                loadSignatureToCanvas(existingSignature, context);
            }
        }
    }, [isOpen, existingSignature]);

    // Load signature to canvas
    const loadSignatureToCanvas = (signatureData, context) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            try {
                context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                context.drawImage(img, 0, 0, canvasRef.current.width, canvasRef.current.height);
            } catch (e) {
                console.warn('Could not draw image to canvas:', e);
            }
        };
        img.onerror = () => {
            console.warn('Failed to load existing signature - will start fresh');
        };
        // Ensure image URL is from same origin or use relative path
        if (typeof signatureData === 'string') {
            if (signatureData.startsWith('data:')) {
                img.src = signatureData;
            } else if (signatureData.startsWith('http')) {
                // If it's an absolute URL, try to convert to relative
                try {
                    const url = new URL(signatureData, window.location.origin);
                    img.src = url.pathname;
                } catch (e) {
                    img.src = signatureData;
                }
            } else {
                img.src = signatureData;
            }
        }
    };

    // Update pen settings when changed
    useEffect(() => {
        if (ctx) {
            ctx.lineWidth = penWidth;
            ctx.strokeStyle = penColor;
        }
    }, [penWidth, penColor, ctx]);

    // Drawing functions with improved quality
    const startDrawing = (e) => {
        setIsDrawing(true);
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        let clientX, clientY;
        if (e.touches) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        const x = (clientX - rect.left) * scaleX;
        const y = (clientY - rect.top) * scaleY;
        
        ctx.beginPath();
        ctx.moveTo(x, y);
        // Small dot for when clicking without moving
        ctx.lineTo(x + 0.5, y + 0.5);
        ctx.stroke();
    };

    const draw = (e) => {
        if (!isDrawing) return;
        e.preventDefault();
        
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        let clientX, clientY;
        if (e.touches) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        const x = (clientX - rect.left) * scaleX;
        const y = (clientY - rect.top) * scaleY;
        
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        if (ctx) {
            ctx.beginPath();
        }
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    // Handle signature upload
    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a valid image file (PNG, JPEG, GIF, WEBP, or SVG)');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        setIsUploading(true);

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const img = new Image();
                img.onload = () => {
                    // Draw uploaded image on canvas with transparency
                    const canvas = canvasRef.current;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    
                    // Calculate scaling to fit canvas while maintaining aspect ratio
                    const scale = Math.min(
                        canvas.width / img.width,
                        canvas.height / img.height
                    );
                    
                    const x = (canvas.width - img.width * scale) / 2;
                    const y = (canvas.height - img.height * scale) / 2;
                    
                    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
                    setIsUploading(false);
                    
                    // Show success message
                    alert('Signature uploaded successfully! You can now save it.');
                };
                img.onerror = () => {
                    setIsUploading(false);
                    alert('Failed to load image. Please try another file.');
                };
                img.src = event.target.result;
            } catch (error) {
                setIsUploading(false);
                alert('Error processing image: ' + error.message);
            }
        };
        reader.onerror = () => {
            setIsUploading(false);
            alert('Failed to read file. Please try again.');
        };
        reader.readAsDataURL(file);

        // Reset file input
        e.target.value = '';
    };

    // Trigger file upload dialog
    const triggerFileUpload = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // Save signature with transparent background
    const saveSignatureWithTransparency = (canvas) => {
        // Canvas is already transparent, just convert to PNG
        return canvas.toDataURL('image/png');
    };

    const saveSignatureLocal = () => {
        const canvas = canvasRef.current;
        // Always save with transparency
        const dataURL = saveSignatureWithTransparency(canvas);
        
        if (onSave) {
            onSave(dataURL);
        }
        alert("Signature saved to local state with transparent background!");
        onClose();
    };

    const saveSignatureToServer = async () => {
        if (!studentDBId) {
            alert('Missing student id. Refresh and try again.');
            return;
        }

        // Check if canvas has any content (not empty)
        const canvas = canvasRef.current;
        const canvasData = canvas.toDataURL('image/png');
        if (!canvasData || canvasData === 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==') {
            alert('⚠️ Please sign or upload a signature before saving.');
            return;
        }

        setIsSaving(true);

        try {
            const canvas = canvasRef.current;
            // Always save with transparency
            const dataURL = saveSignatureWithTransparency(canvas);
            
            const response = await fetch(`/api/students/${studentDBId}/signature`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ 
                    signature: dataURL, 
                    pen_color: penColor, 
                    pen_width: penWidth, 
                    canvas_size: `${canvas.width}x${canvas.height}`,
                    background: 'transparent'
                })
            });

            const result = await response.json();
            if (result.success) {
                alert('Signature saved to server successfully!');
                if (onSave) {
                    onSave(result.url || result.data?.file_path || result.data);
                }
                onClose();
            } else {
                alert('Failed to save signature: ' + (result.message || 'Unknown'));
            }
        } catch (err) {
            console.error('Error saving signature to server:', err);
            
            if (err.name === 'SecurityError' || err.message.includes('tainted')) {
                alert('❌ Canvas security error: Cannot save signature. Please refresh and try again.');
            } else if (err instanceof TypeError) {
                alert('❌ Network error while saving signature. Check your connection.');
            } else {
                alert('❌ Failed to save signature: ' + err.message);
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Digital Signature Pad"
            size="full"
        >
            <div className="flex flex-col h-full overflow-hidden">
                {/* Main Content - Signature Canvas on Left, Settings on Right */}
                <div className="flex-1 flex gap-4 min-h-0 overflow-hidden">
                    
                    {/* Left Side - Signature Canvas (60%) - NO SCROLL */}
                    <div className="flex-[2] bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                        <div className="rounded-lg overflow-hidden border border-slate-300 shadow bg-white bg-opacity-50">
                            <canvas
                                ref={canvasRef}
                                width={800}
                                height={400}
                                className="w-[800px] h-[400px]"
                                style={{ 
                                    touchAction: 'none', 
                                    cursor: 'crosshair',
                                    borderRadius: '8px',
                                    backgroundColor: 'transparent'
                                }}
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={stopDrawing}
                            />
                        </div>
                    </div>

                    {/* Right Side - Settings + Buttons (35%) - SCROLLABLE */}
                    <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">
                        
                        {/* Signature Settings Panel */}
                        <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0">
                            <div className="p-3">
                                <h3 className="text-base font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200 flex items-center gap-2">
                                    <FiSettings size={16} />
                                    Signature Settings
                                </h3>
                                
                                <div className="grid grid-cols-2 gap-3">
                                    {/* Pen Color */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-medium text-slate-700">Pen Color</label>
                                        <input
                                            type="color"
                                            value={penColor}
                                            onChange={(e) => setPenColor(e.target.value)}
                                            className="w-full h-8 rounded cursor-pointer border border-slate-300"
                                        />
                                    </div>

                                    {/* Pen Width */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-medium text-slate-700">Pen Thickness</label>
                                        <select
                                            value={penWidth}
                                            onChange={(e) => setPenWidth(Number(e.target.value))}
                                            className="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                                        >
                                            <option value={1}>Thin (1px)</option>
                                            <option value={2}>Fine (2px)</option>
                                            <option value={3}>Medium (3px)</option>
                                            <option value={4}>Bold (4px)</option>
                                            <option value={5}>Thick (5px)</option>
                                        </select>
                                    </div>

                                    {/* Preview */}
                                    <div className="flex flex-col gap-1 col-span-2">
                                        <label className="text-xs font-medium text-slate-700">Preview</label>
                                        <div className="border border-slate-200 rounded bg-white p-2 flex items-center justify-center h-8">
                                            <svg width="60" height="20">
                                                <line 
                                                    x1="5" y1="10" 
                                                    x2="55" y2="10" 
                                                    stroke={penColor} 
                                                    strokeWidth={penWidth} 
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Upload Signature Panel */}
                        <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0">
                            <div className="p-3">
                                <h3 className="text-base font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200 flex items-center gap-2">
                                    <FiUpload size={16} />
                                    Upload Signature
                                </h3>
                                
                                <div className="space-y-2">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                    
                                    <button
                                        onClick={triggerFileUpload}
                                        disabled={isUploading}
                                        className="w-full px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                                    >
                                        <FiUpload size={16} />
                                        {isUploading ? 'Uploading...' : 'Upload Signature Image'}
                                    </button>
                                    
                                    <p className="text-xs text-slate-500 text-center">
                                        Supports PNG, JPEG, GIF, WEBP, SVG (Max 5MB)
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons Panel */}
                        <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0">
                            <div className="p-3">
                                <h3 className="text-base font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200">
                                    Actions
                                </h3>
                                
                                <div className="space-y-2">
                                    <button
                                        onClick={clearSignature}
                                        className="w-full px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center justify-center gap-2 text-sm font-medium"
                                    >
                                        <FiTrash2 size={16} />
                                        Clear Signature
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Save Options Panel */}
                        <div className="bg-white rounded-lg border border-slate-200 flex-shrink-0">
                            <div className="p-3">
                                <h3 className="text-base font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-200">
                                    Save Options
                                </h3>
                                
                                <div className="space-y-2">
                                    <button
                                        onClick={saveSignatureLocal}
                                        className="w-full px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center justify-center gap-2 text-sm font-medium"
                                    >
                                        <FiSave size={16} />
                                        Save to Local (Preview)
                                    </button>
                                    
                                    <button
                                        onClick={saveSignatureToServer}
                                        disabled={isSaving}
                                        className="w-full px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                                    >
                                        <FiSave size={16} />
                                        {isSaving ? 'Saving...' : 'Save to Server'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Instruction - Fixed */}
                <div className="flex-shrink-0 text-center text-slate-500 text-sm py-3 mt-2 border-t border-slate-200">
                    ✍️ Sign above using mouse or touch | Press and drag to draw | 📤 Upload an existing signature image | 🎯 Transparent background
                </div>
            </div>
        </Modal>
    );
}