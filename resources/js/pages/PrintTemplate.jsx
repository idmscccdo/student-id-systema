// resources/js/pages/PrintTemplate.jsx
import React, { useState, useEffect, useRef } from 'react';
import Modal from '../components/Modal';

export function PrintTemplate({ 
  frontImageSrc, 
  backImageSrc,
  frontPlacements, 
  backPlacements,
  studentData, 
  canvasDims,
  isOpen,
  onClose 
}) {
  const [selectedSide, setSelectedSide] = useState('front');
  const [isPrinting, setIsPrinting] = useState(false);
  const [printerAvailable, setPrinterAvailable] = useState(true);
  const printAreaRef = useRef(null);

  const IMAGE_PLACEHOLDERS = new Set(["PHOTO", "SIGNATURE", "BARCODE"]);

  // Check if printer is available
  useEffect(() => {
    const checkPrinter = async () => {
      try {
        if (typeof window.print === 'function') {
          setPrinterAvailable(true);
        } else {
          setPrinterAvailable(false);
        }
      } catch (error) {
        console.error('Printer check failed:', error);
        setPrinterAvailable(false);
      }
    };
    checkPrinter();
  }, []);

  if (!isOpen) return null;

  const getPlaceholderValue = (key, studentData) => {
    if (!studentData) return key;
    
    const mapping = {
      'FULL_NAME': [
        studentData.first_name,
        studentData.middle_name ? `${studentData.middle_name.charAt(0).toUpperCase()}.` : null,
        studentData.last_name,
      ].filter(Boolean).join(' '),
      'FIRST_NAME': studentData.first_name,
      'MIDDLE_NAME': studentData.middle_name ? `${studentData.middle_name.charAt(0).toUpperCase()}.` : '',
      'LAST_NAME': studentData.last_name,
      'ID_NUMBER': studentData.id_number,
      'COURSE': studentData.course,
      'YEAR_LEVEL': studentData.year_level || studentData.department,
      'BIRTH_DATE': studentData.birth_date,
      'HOME_ADDRESS': studentData.home_address,
      'CONTACT_NUMBER': studentData.contact_number,
      'EMAIL_ADDRESS': studentData.email_address,
      'EMERGENCY_CONTACT_NAME': studentData.emergency_contact_name,
      'EMERGENCY_CONTACT_NUMBER': studentData.emergency_contact_number,
      'EMERGENCY_CONTACT_ADDRESS': studentData.emergency_contact_address,
      'PHOTO': studentData.photo_url || '📷',
      'BARCODE': studentData.barcode_url || '████████',
      'SIGNATURE': studentData.signature_url || '✓',
    };
    
    return mapping[key] || key;
  };

  const getPlaceholderImageUrl = (key, studentData) => {
    if (!studentData) return null;
    const mapping = {
      'PHOTO': studentData.photo_url,
      'BARCODE': studentData.barcode_url,
      'SIGNATURE': studentData.signature_url,
    };
    return mapping[key] || null;
  };

  const renderPlaceholders = (placements) => {
    if (!placements || placements.length === 0) {
      return null;
    }

    return placements.map((p, index) => {
      const isImage = IMAGE_PLACEHOLDERS.has(p.key);
      const imgUrl = isImage ? getPlaceholderImageUrl(p.key, studentData) : null;
      const textContent = getPlaceholderValue(p.key, studentData);

      let content = null;
      if (isImage && imgUrl) {
        content = (
          <img 
            src={imgUrl} 
            alt={p.key.toLowerCase()}
            className="w-full h-full"
            style={{
              objectFit: p.style?.objectFit || 'cover',
              borderRadius: p.style?.borderRadius || '0px',
            }}
          />
        );
      } else if (isImage && !imgUrl) {
        content = (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            No {p.key.toLowerCase()}
          </div>
        );
      } else {
        content = (
          <span
            style={{
              fontSize: p.style?.fontSize || 14,
              fontFamily: p.style?.fontFamily || 'Arial',
              fontWeight: p.style?.fontWeight || 'normal',
              fontStyle: p.style?.fontStyle || 'normal',
              color: p.style?.color || '#000000',
              textAlign: p.style?.textAlign || 'center',
            }}
          >
            {textContent}
          </span>
        );
      }

      const width = p.style?.width || (isImage ? '120px' : 'auto');
      const height = p.style?.height || (isImage ? '120px' : 'auto');
      const bgColor = isImage ? 'transparent' : (p.style?.backgroundColor || 'transparent');
      const border = isImage ? 'none' : `${p.style?.borderWidth || '0px'} ${p.style?.borderStyle || 'solid'} ${p.style?.borderColor || 'transparent'}`;
      const borderRadius = p.style?.borderRadius || '0px';
      const padding = isImage ? '0px' : (p.style?.padding || '4px 8px');
      const rotation = p.style?.rotation || 0;
      const opacity = p.style?.opacity || 1;

      return (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            width: width,
            height: height,
            transform: `rotate(${rotation}deg)`,
            opacity: opacity,
            backgroundColor: bgColor,
            border: border,
            borderRadius: borderRadius,
            padding: padding,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            boxSizing: 'border-box',
            zIndex: index,
            pointerEvents: 'none',
          }}
        >
          {content}
        </div>
      );
    });
  };

  const handlePrint = () => {
    setIsPrinting(true);
    
    const isFront = selectedSide === 'front';
    const imageSrc = isFront ? frontImageSrc : backImageSrc;
    const placements = isFront ? frontPlacements : backPlacements;

    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      alert('Please allow popups for printing');
      setIsPrinting(false);
      return;
    }

    // Build the HTML for printing - ONLY the template, no extra text
    let placeholdersHTML = '';
    if (placements && placements.length > 0) {
      placements.forEach((p) => {
        const isImage = IMAGE_PLACEHOLDERS.has(p.key);
        const imgUrl = isImage ? getPlaceholderImageUrl(p.key, studentData) : null;
        const textContent = getPlaceholderValue(p.key, studentData);
        
        let content = '';
        if (isImage && imgUrl) {
          content = `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:${p.style?.objectFit || 'cover'};border-radius:${p.style?.borderRadius || '0px'};" />`;
        } else if (isImage && !imgUrl) {
          content = `<span style="color:#6b7280;font-size:12px;">No ${p.key.toLowerCase()}</span>`;
        } else {
          content = `<span style="font-size:${p.style?.fontSize || 14}px;font-family:${p.style?.fontFamily || 'Arial'};font-weight:${p.style?.fontWeight || 'normal'};color:${p.style?.color || '#000000'};">${textContent}</span>`;
        }

        const width = p.style?.width || (isImage ? '120px' : 'auto');
        const height = p.style?.height || (isImage ? '120px' : 'auto');
        const bgColor = isImage ? 'transparent' : (p.style?.backgroundColor || 'transparent');
        const border = isImage ? 'none' : `${p.style?.borderWidth || '0px'} ${p.style?.borderStyle || 'solid'} ${p.style?.borderColor || 'transparent'}`;
        const borderRadius = p.style?.borderRadius || '0px';
        const padding = isImage ? '0px' : (p.style?.padding || '4px 8px');
        const rotation = p.style?.rotation || 0;
        const opacity = p.style?.opacity || 1;

        placeholdersHTML += `
          <div class="print-placeholder" style="
            left: ${p.x}px;
            top: ${p.y}px;
            width: ${width};
            height: ${height};
            transform: rotate(${rotation}deg);
            opacity: ${opacity};
            background-color: ${bgColor};
            border: ${border};
            border-radius: ${borderRadius};
            padding: ${padding};
            z-index: ${p.style?.zIndex || index};
          ">
            ${content}
          </div>
        `;
      });
    }

    // Write ONLY the template - no extra text, no headers, no footers
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ID Card</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background: white;
              margin: 0;
              padding: 0;
            }
            .template-card {
              position: relative;
              width: ${canvasDims?.width || 800}px;
              height: ${canvasDims?.height || 500}px;
              overflow: hidden;
              background: white;
              margin: 0;
              padding: 0;
            }
            .template-card img {
              width: 100%;
              height: 100%;
              object-fit: contain;
              position: absolute;
              top: 0;
              left: 0;
              display: block;
            }
            .print-placeholder {
              position: absolute;
              display: flex;
              align-items: center;
              justify-content: center;
              overflow: hidden;
              box-sizing: border-box;
              pointer-events: none;
            }
            @page {
              size: auto;
              margin: 0;
            }
            @media print {
              body { margin: 0; padding: 0; }
              .template-card { 
                box-shadow: none; 
                border: none;
                margin: 0;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="template-card">
            ${imageSrc ? `<img src="${imageSrc}" alt="ID Card" />` : ''}
            ${placeholdersHTML}
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              }, 300);
            };
          <\/script>
        </body>
      </html>
    `);
    printWindow.document.close();

    setIsPrinting(false);
  };

  const handleClose = () => {
    if (onClose) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Print ID Card"
      size="lg"
    >
      <div className="p-6">
        {/* Printer Status */}
        {!printerAvailable && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3 mb-4">
            <p>⚠️ No printer detected. Please connect a printer and try again.</p>
          </div>
        )}

        {/* Selection Section */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Select which side to print:</h3>
          <div className="grid grid-cols-2 gap-4">
            {/* Front Side */}
            <div 
              onClick={() => setSelectedSide('front')}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                selectedSide === 'front' 
                  ? 'border-green-600 bg-green-50 ring-2 ring-green-300' 
                  : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`font-medium ${selectedSide === 'front' ? 'text-green-700' : 'text-gray-700'}`}>
                  Front Side
                </span>
                {selectedSide === 'front' && (
                  <span className="text-green-600 text-sm font-semibold">✓ Selected</span>
                )}
              </div>
              <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '120px' }}>
                {frontImageSrc ? (
                  <img 
                    src={frontImageSrc} 
                    alt="Front Template" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    No front template
                  </div>
                )}
              </div>
            </div>

            {/* Back Side */}
            <div 
              onClick={() => setSelectedSide('back')}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                selectedSide === 'back' 
                  ? 'border-green-600 bg-green-50 ring-2 ring-green-300' 
                  : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`font-medium ${selectedSide === 'back' ? 'text-green-700' : 'text-gray-700'}`}>
                  Back Side
                </span>
                {selectedSide === 'back' && (
                  <span className="text-green-600 text-sm font-semibold">✓ Selected</span>
                )}
              </div>
              <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '120px' }}>
                {backImageSrc ? (
                  <img 
                    src={backImageSrc} 
                    alt="Back Template" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    No back template
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={handleClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            disabled={isPrinting || !printerAvailable}
            className={`px-6 py-2 rounded-lg transition flex items-center gap-2 ${
              isPrinting || !printerAvailable 
                ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {isPrinting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Printing...
              </>
            ) : (
              <>🖨️ Print {selectedSide === 'front' ? 'Front' : 'Back'}</>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}