// pages/Barcode.jsx
import { useRef, useState, useEffect } from "react";
import Modal from "../components/Modal";
import { FiBarChart2, FiDownload, FiPrinter, FiSettings, FiSave } from "react-icons/fi";
import JsBarcode from "jsbarcode";

export default function Barcode({ isOpen, onClose, onSave, studentId, existingBarcode, studentDBId }) {
    const barcodeRef = useRef(null);
    const [barcodeData, setBarcodeData] = useState(existingBarcode || null);
    const [barcodeFormat, setBarcodeFormat] = useState("CODE128");
    const [barcodeWidth, setBarcodeWidth] = useState(2);
    const [barcodeHeight, setBarcodeHeight] = useState(100);
    const [showText, setShowText] = useState(true);
    const [fontSize, setFontSize] = useState(16);
    const [margin, setMargin] = useState(0); // Changed default to 0
    const [background, setBackground] = useState("#ffffff");
    const [lineColor, setLineColor] = useState("#000000");
    const [isSaving, setIsSaving] = useState(false);
    const [padding, setPadding] = useState(0); // Changed default to 0

    // Generate barcode when modal opens or settings change
    useEffect(() => {
        if (isOpen && barcodeRef.current && studentId) {
            generateBarcode();
        }
    }, [isOpen, studentId, barcodeFormat, barcodeWidth, barcodeHeight, showText, fontSize, margin, background, lineColor, padding]);

    const generateBarcode = () => {
        if (barcodeRef.current && studentId) {
            try {
                JsBarcode(barcodeRef.current, studentId, {
                    format: barcodeFormat,
                    width: barcodeWidth,
                    height: barcodeHeight,
                    displayValue: showText,
                    fontSize: fontSize,
                    margin: margin,
                    background: background,
                    lineColor: lineColor,
                    padding: padding
                });
                
                const canvas = barcodeRef.current;
                const dataURL = canvas.toDataURL('image/png');
                setBarcodeData(dataURL);
            } catch (error) {
                console.error("Error generating barcode:", error);
            }
        }
    };

    const downloadBarcode = () => {
        if (barcodeRef.current) {
            const canvas = barcodeRef.current;
            const link = document.createElement('a');
            link.download = `barcode_${studentId}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
    };

    const printBarcode = () => {
        if (barcodeRef.current) {
            const printWindow = window.open('', '_blank');
            const barcodeImage = barcodeRef.current.toDataURL('image/png');
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Print Barcode - ${studentId}</title>
                        <style>
                            body {
                                display: flex;
                                justify-content: center;
                                align-items: center;
                                height: 100vh;
                                margin: 0;
                                font-family: Arial, sans-serif;
                            }
                            .barcode-container {
                                text-align: center;
                                padding: 20px;
                            }
                            img {
                                max-width: 100%;
                                height: auto;
                            }
                            .student-id {
                                margin-top: 10px;
                                font-size: 14px;
                                color: #333;
                            }
                            @media print {
                                body {
                                    margin: 0;
                                    padding: 0;
                                }
                                button {
                                    display: none;
                                }
                            }
                        </style>
                    </head>
                    <body>
                        <div class="barcode-container">
                            <img src="${barcodeImage}" alt="Barcode" />
                            <div class="student-id">Student ID: ${studentId}</div>
                            <button onclick="window.print()">Print</button>
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
        }
    };

    const saveBarcodeToServer = async () => {
        if (!barcodeData) {
            alert("Please generate a barcode first.");
            return;
        }

        if (!studentDBId) {
            alert("Student ID not found. Please refresh and try again.");
            return;
        }

        setIsSaving(true);

        try {
            const response = await fetch(`/api/students/${studentDBId}/barcode`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    barcode: barcodeData,
                    format: barcodeFormat,
                    width: barcodeWidth,
                    height: barcodeHeight,
                    show_text: showText,
                    font_size: fontSize,
                    margin: margin,
                    padding: padding,
                    background: background,
                    line_color: lineColor
                })
            });

            const result = await response.json();

            if (result.success) {
                alert("Barcode saved successfully!");
                if (onSave) {
                    onSave(result.url || result.data?.file_path || result.data);
                }
                onClose();
            } else {
                alert("Failed to save barcode: " + (result.message || "Unknown error"));
            }
        } catch (error) {
            console.error("Error saving barcode:", error);
            alert("Network error. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const saveBarcode = () => {
        if (barcodeData) {
            if (onSave) {
                onSave(barcodeData);
            }
            alert("Barcode saved to local state!");
        } else {
            alert("Please generate a barcode first.");
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Student ID Barcode Generator"
            size="lg"
        >
            <div className="flex flex-col items-center justify-center py-4 space-y-4">
                {/* Barcode Display */}
                <div className="bg-white rounded-lg overflow-hidden border border-slate-300 p-6 shadow-lg">
                    <canvas
                        ref={barcodeRef}
                        className="w-full h-auto"
                    />
                </div>

                {/* Student ID Display */}
                <div className="text-center">
                    <p className="text-slate-600 text-sm">Student ID:</p>
                    <p className="text-slate-800 font-mono font-bold text-xl">{studentId}</p>
                </div>

                {/* Barcode Settings */}
                <div className="w-full border-t border-slate-200 pt-3">
                    <h4 className="text-sm font-medium text-slate-700 mb-3 text-center flex items-center justify-center gap-2">
                        <FiSettings size={14} />
                        Barcode Settings
                    </h4>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {/* Format Selection */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Format:</label>
                            <select
                                value={barcodeFormat}
                                onChange={(e) => setBarcodeFormat(e.target.value)}
                                className="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                            >
                                <option value="CODE128">CODE 128</option>
                                <option value="CODE39">CODE 39</option>
                                <option value="EAN13">EAN-13</option>
                                <option value="ITF">ITF</option>
                                <option value="pharmacode">Pharmacode</option>
                            </select>
                        </div>

                        {/* Width Setting */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Bar Width:</label>
                            <select
                                value={barcodeWidth}
                                onChange={(e) => setBarcodeWidth(Number(e.target.value))}
                                className="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                            >
                                <option value={1}>Small (1px)</option>
                                <option value={2}>Medium (2px)</option>
                                <option value={3}>Large (3px)</option>
                                <option value={4}>X-Large (4px)</option>
                            </select>
                        </div>

                        {/* Height Setting */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Bar Height:</label>
                            <select
                                value={barcodeHeight}
                                onChange={(e) => setBarcodeHeight(Number(e.target.value))}
                                className="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                            >
                                <option value={60}>Small (60px)</option>
                                <option value={80}>Medium (80px)</option>
                                <option value={100}>Large (100px)</option>
                                <option value={120}>X-Large (120px)</option>
                                <option value={150}>XX-Large (150px)</option>
                            </select>
                        </div>



                        {/* Show/Hide Text */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Show Text:</label>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setShowText(true)}
                                    className={`px-3 py-1.5 rounded text-sm ${showText ? 'bg-blue-500 text-white' : 'bg-slate-200'}`}
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => setShowText(false)}
                                    className={`px-3 py-1.5 rounded text-sm ${!showText ? 'bg-blue-500 text-white' : 'bg-slate-200'}`}
                                >
                                    No
                                </button>
                            </div>
                        </div>

                        {/* Font Size */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Font Size:</label>
                            <select
                                value={fontSize}
                                onChange={(e) => setFontSize(Number(e.target.value))}
                                className="px-2 py-1.5 border border-slate-300 rounded text-sm bg-white"
                            >
                                <option value={12}>Small (12px)</option>
                                <option value={14}>Medium (14px)</option>
                                <option value={16}>Large (16px)</option>
                                <option value={18}>X-Large (18px)</option>
                                <option value={20}>XX-Large (20px)</option>
                            </select>
                        </div>



                        {/* Background Color */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Background:</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={background}
                                    onChange={(e) => setBackground(e.target.value)}
                                    className="w-8 h-8 rounded cursor-pointer border border-slate-300"
                                />
                                <span className="text-xs text-slate-500">Pick color</span>
                            </div>
                        </div>

                        {/* Line Color */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-500">Barcode Color:</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={lineColor}
                                    onChange={(e) => setLineColor(e.target.value)}
                                    className="w-8 h-8 rounded cursor-pointer border border-slate-300"
                                />
                                <span className="text-xs text-slate-500">Pick color</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-center gap-3 w-full">
                    <button
                        onClick={generateBarcode}
                        className="flex-1 px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2 text-sm font-medium"
                    >
                        <FiBarChart2 size={16} />
                        Generate
                    </button>
                    <button
                        onClick={downloadBarcode}
                        className="flex-1 px-4 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition flex items-center justify-center gap-2 text-sm font-medium"
                    >
                        <FiDownload size={16} />
                        Download
                    </button>
                    <button
                        onClick={printBarcode}
                        className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 text-sm font-medium"
                    >
                        <FiPrinter size={16} />
                        Print
                    </button>
                </div>

                {/* Save Buttons - Two options */}
                <div className="flex flex-col gap-3 w-full">
                    <button
                        onClick={saveBarcodeToServer}
                        disabled={isSaving}
                        className="w-full py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <FiSave size={16} />
                        {isSaving ? 'Saving...' : 'Save Barcode to Server'}
                    </button>
                    
                    <button
                        onClick={saveBarcode}
                        className="w-full py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-medium text-sm flex items-center justify-center gap-2"
                    >
                        <FiSave size={16} />
                        Save to Local State (Preview)
                    </button>
                </div>

                <div className="text-center text-xs text-slate-400">
                    Generate high-quality barcode for student identification
                </div>
            </div>
        </Modal>
    );
}