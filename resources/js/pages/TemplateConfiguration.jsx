import { useEffect, useRef, useState, useCallback } from "react";
import Modal from "../components/Modal";
import { PrintTemplate } from "./PrintTemplate.jsx";

import LoadingSpinner from "../components/LoadingSpinner";

const PLACEHOLDERS = [
  { key: "FULL_NAME", label: "Full Name" },
  { key: "FIRST_NAME", label: "First Name" },
  { key: "MIDDLE_NAME", label: "Middle Name" },
  { key: "LAST_NAME", label: "Last Name" },
  { key: "ID_NUMBER", label: "ID Number" },
  { key: "COURSE", label: "Course" },
  { key: "YEAR_LEVEL", label: "Year Level" },
  { key: "BIRTH_DATE", label: "Birth Date" },
  { key: "HOME_ADDRESS", label: "Home Address" },
  { key: "CONTACT_NUMBER", label: "Contact Number" },
  { key: "EMAIL_ADDRESS", label: "Email Address" },
  { key: "EMERGENCY_CONTACT_NAME", label: "Emergency Contact Name" },
  { key: "EMERGENCY_CONTACT_NUMBER", label: "Emergency Contact Number" },
  { key: "EMERGENCY_CONTACT_ADDRESS", label: "Emergency Contact Address" },
  { key: "PHOTO", label: "Photo" },
  { key: "BARCODE", label: "Barcode" },
  { key: "SIGNATURE", label: "Signature" },
];

const IMAGE_PLACEHOLDERS = new Set(["PHOTO", "SIGNATURE", "BARCODE"]);

const PLACEHOLDER_SAMPLES = {
  FULL_NAME: "John Doe",
  FIRST_NAME: "John",
  MIDDLE_NAME: "Michael",
  LAST_NAME: "Doe",
  ID_NUMBER: "2024001234",
  COURSE: "BS Information Technology",
  YEAR_LEVEL: "Third Year",
  BIRTH_DATE: "01/15/1996",
  HOME_ADDRESS: "123 Main Street, City",
  CONTACT_NUMBER: "+63 912 345 6789",
  EMAIL_ADDRESS: "john.doe@email.com",
  EMERGENCY_CONTACT_NAME: "Jane Doe",
  EMERGENCY_CONTACT_NUMBER: "+63 987 654 3210",
  EMERGENCY_CONTACT_ADDRESS: "456 Oak Avenue, City",
  PHOTO: "📷",
  BARCODE: "████████",
  SIGNATURE: "✓",
};

const DEFAULT_STYLE = {
  fontSize: 14,
  fontFamily: "Arial",
  fontWeight: "normal",
  fontStyle: "normal",
  textAlign: "left",
  color: "#000000",
  backgroundColor: "transparent",
  padding: "4px 8px",
  borderRadius: "4px",
  borderWidth: "0px",
  borderColor: "#000000",
  borderStyle: "solid",
  opacity: 1,
  rotation: 0,
  zIndex: 1,
  objectFit: "contain",
  maintainAspectRatio: false,
  aspectRatio: 1,
};

function uniqueId() {
  return `p_${Math.random().toString(36).slice(2, 10)}`;
}

// Function to get placeholder value from student data
function getPlaceholderValue(key, studentData = null) {
  if (!studentData) return PLACEHOLDER_SAMPLES[key] || '';
  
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
    'YEAR_LEVEL': studentData.department || studentData.year_level,
    'BIRTH_DATE': studentData.birth_date,
    'HOME_ADDRESS': studentData.home_address,
    'CONTACT_NUMBER': studentData.contact_number,
    'EMAIL_ADDRESS': studentData.email_address,
    'EMERGENCY_CONTACT_NAME': studentData.emergency_contact_name,
    'EMERGENCY_CONTACT_NUMBER': studentData.emergency_contact_number,
    'EMERGENCY_CONTACT_ADDRESS': studentData.emergency_contact_address,
    'PHOTO': studentData.photo_url || PLACEHOLDER_SAMPLES.PHOTO,
    'BARCODE': studentData.barcode_url || PLACEHOLDER_SAMPLES.BARCODE,
    'SIGNATURE': studentData.signature_url || PLACEHOLDER_SAMPLES.SIGNATURE,
  };
  
  return mapping[key] || PLACEHOLDER_SAMPLES[key] || '';
}

function getPlaceholderImageUrl(key, studentData = null) {
  if (!studentData) return null;

  const mapping = {
    'PHOTO': studentData.photo_url,
    'BARCODE': studentData.barcode_url,
    'SIGNATURE': studentData.signature_url,
  };

  const url = mapping[key] || null;
  if (!url) return null;

  // Convert any /storage/ URLs (absolute or relative) to relative paths to avoid CORS issues
  try {
    if (typeof url === 'string') {
      // Extract /storage/ path from absolute URLs (handles different domains/ports like 127.0.0.1:8000 and student-id-system.test)
      const storageMatch = url.match(/\/storage\/[^?#]*/);
      if (storageMatch && storageMatch[0]) {
        const relativePath = storageMatch[0];
        // Preserve query string and hash if they exist
        const hashIndex = url.indexOf('#');
        const queryIndex = url.indexOf('?');
        let suffix = '';
        if (queryIndex !== -1) {
          suffix += url.substring(queryIndex, hashIndex !== -1 ? hashIndex : undefined);
        }
        if (hashIndex !== -1) {
          suffix += url.substring(hashIndex);
        }
        return relativePath + suffix;
      }

      // If it's still an absolute same-origin URL, convert to relative
      if (url.startsWith('http') && typeof window !== 'undefined') {
        const u = new URL(url);
        if (u.origin === window.location.origin) {
          return u.pathname + (u.search || '') + (u.hash || '');
        }
      }
    }
  } catch (e) {
    // ignore and return original url
  }

  return url;
}

/**
 * TemplateConfiguration renders the ID card template editor.
 *
 * Function name: TemplateConfiguration
 *
 * Users can upload or edit a card template image, place text and image placeholders,
 * adjust position, size, and style, then save or export the resulting template.
 *
 * Props:
 *  - isOpen: controls whether the editor modal is visible
 *  - onClose: callback when the modal is closed
 *  - onSave: callback to save the current template configuration
 *  - initialImage: front template background image URL for the preview
 *  - initialBackImage: back template background image URL for the preview
 *  - initialPlacements: existing front placeholder configuration to initialize editing
 *  - initialBackPlacements: existing back placeholder configuration to initialize editing
 *  - studentData: actual student data object for placeholder preview values
 */
export default function TemplateConfiguration({
  isOpen = true,
  onClose = () => {},
  onSave = () => {},
  onDefaultSourceStudentIdChange = () => {},
  initialImage = null,
  initialBackImage = null,
  initialPlacements = [],
  initialBackPlacements = [],
  studentData = null,
  templateId = null,
  templateName = null,
  defaultSourceStudentId = null,
  templateDefaultFront = [],
  templateDefaultBack = [],
  hasStudentSavedTemplate = false,
}) {
  const [frontImageSrc, setFrontImageSrc] = useState(null);
  const [backImageSrc, setBackImageSrc] = useState(null);
  const [currentDefaultSourceStudentId, setCurrentDefaultSourceStudentId] = useState(defaultSourceStudentId);
  const [frontPlacements, setFrontPlacements] = useState([]);
  const [backPlacements, setBackPlacements] = useState([]);
  const [activeSide, setActiveSide] = useState("front");
  const [selectedId, setSelectedId] = useState(null);
  const [selectedPlaceholder, setSelectedPlaceholder] = useState(
    PLACEHOLDERS[0]?.key || ""
  );

  const imageSrc = activeSide === "front" ? frontImageSrc : backImageSrc;
  const placements = activeSide === "front" ? frontPlacements : backPlacements;
  const setImageSrc = activeSide === "front" ? setFrontImageSrc : setBackImageSrc;
  const setPlacements = activeSide === "front" ? setFrontPlacements : setBackPlacements;
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [useDefault, setUseDefault] = useState(false);
  const [gridSize, setGridSize] = useState(5);
  const placementsBeforeDefaultRef = useRef({ front: [], back: [] });
  const [canvasDims, setCanvasDims] = useState({ width: 800, height: 500 });
  const [frontCanvasDims, setFrontCanvasDims] = useState({ width: 800, height: 500 });
  const [backCanvasDims, setBackCanvasDims] = useState({ width: 800, height: 500 });
  const [frontImageNaturalDims, setFrontImageNaturalDims] = useState({ width: 0, height: 0 });
  const [backImageNaturalDims, setBackImageNaturalDims] = useState({ width: 0, height: 0 });
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [copiedItem, setCopiedItem] = useState(null);
  const [groupSelected, setGroupSelected] = useState([]);
  const [isDraggingGroup, setIsDraggingGroup] = useState(false);
  const [dragStartPos, setDragStartPos] = useState(null);

  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [availableSize, setAvailableSize] = useState({ width: 0, height: 0 });
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingDefault, setIsSettingDefault] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const dragRef = useRef({ id: null, offsetX: 0, offsetY: 0 });
  const transformRef = useRef({
    active: false,
    id: null,
    handle: null,
    startX: 0,
    startY: 0,
    startClientAngle: 0,
    startRotation: 0,
    startWidth: 0,
    startHeight: 0,
    startLeft: 0,
    startTop: 0,
  });

  const parsePx = (value) => Number(String(value || '').replace('px', '')) || 0;
  const scalePadding = (padding, scale) => {
    const parts = String(padding || '').trim().split(/\s+/).map((value) => {
      const numeric = Number(String(value).replace('px', '')) || 0;
      return `${Math.round(numeric * scale)}px`;
    });
    return parts.join(' ');
  };

  const normalizeSavedPlacement = (placement, targetDims) => {
    if (!placement) return placement;

    // Simply return the placement as-is with default styles merged
    // The coordinates are already in the correct display format
    // Canvas dimensions may vary due to viewport resizing - don't rescale
    return {
      ...placement,
      style: { ...DEFAULT_STYLE, ...placement.style },
    };
  };

  const toSourcePlacement = (placement, sourceDims, displayDims) => {
    if (!placement) return placement;

    // Store placements exactly as they are on the display canvas.
    // Preserve font-family, font-size, font-weight, text-align and all other style properties.
    return {
      ...placement,
      style: { ...(placement.style || {}) },
      canvas_width: displayDims.width,
      canvas_height: displayDims.height,
    };
  };

  const [initialPlacementsApplied, setInitialPlacementsApplied] = useState({ front: false, back: false });

  // ================= UNDO/REDO =================
  const saveToUndo = useCallback(() => {
    setUndoStack((prev) => [
      ...prev,
      {
        frontPlacements,
        backPlacements,
        activeSide,
      },
    ]);
    setRedoStack([]);
  }, [frontPlacements, backPlacements, activeSide]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev,
      {
        frontPlacements,
        backPlacements,
        activeSide,
      },
    ]);
    setFrontPlacements(previous.frontPlacements);
    setBackPlacements(previous.backPlacements);
    setActiveSide(previous.activeSide);
    setUndoStack((prev) => prev.slice(0, -1));
  }, [undoStack, frontPlacements, backPlacements, activeSide]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev,
      {
        frontPlacements,
        backPlacements,
        activeSide,
      },
    ]);
    setFrontPlacements(next.frontPlacements);
    setBackPlacements(next.backPlacements);
    setActiveSide(next.activeSide);
    setRedoStack((prev) => prev.slice(0, -1));
  }, [redoStack, frontPlacements, backPlacements, activeSide]);

  // ================= KEYBOARD NAVIGATION =================
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle arrow keys if there's a selection
      if (!selectedId && groupSelected.length === 0) return;
      
      // Don't interfere with input fields
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;

      const step = e.shiftKey ? 10 : (snapToGrid ? gridSize : 1);
      let dx = 0;
      let dy = 0;

      switch (e.key) {
        case 'ArrowUp':
          dy = -step;
          e.preventDefault();
          break;
        case 'ArrowDown':
          dy = step;
          e.preventDefault();
          break;
        case 'ArrowLeft':
          dx = -step;
          e.preventDefault();
          break;
        case 'ArrowRight':
          dx = step;
          e.preventDefault();
          break;
        default:
          return;
      }

      if (dx === 0 && dy === 0) return;

      // Get the ids to move (either group or single selection)
      const ids = groupSelected.length > 0 ? groupSelected : [selectedId];
      
      // Save to undo before moving
      saveToUndo();

      // Get container dimensions for bounds checking
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      setPlacements((prev) =>
        prev.map((p) => {
          if (!ids.includes(p.id)) return p;
          
          // Calculate new position
          let newX = p.x + dx;
          let newY = p.y + dy;

          // Get element dimensions for bounds checking
          const el = document.getElementById(p.id);
          const elRect = el?.getBoundingClientRect();
          const elW = elRect?.width || 100;
          const elH = elRect?.height || 24;

          // Apply bounds
          newX = Math.max(0, Math.min(newX, rect.width - elW));
          newY = Math.max(0, Math.min(newY, rect.height - elH));

          return { ...p, x: newX, y: newY };
        })
      );
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, groupSelected, saveToUndo, snapToGrid, gridSize]);

  // ================= INIT =================
  useEffect(() => {
    if (!isOpen) return;

    setFrontImageSrc(initialImage || null);
    setBackImageSrc(initialBackImage || null);

    setSelectedId(null);
    setGroupSelected([]);
    setZoomLevel(1);
    setActiveSide("front");
    setInitialPlacementsApplied({ front: false, back: false });
    setUseDefault(false);
    placementsBeforeDefaultRef.current = { front: [], back: [] };
  }, [isOpen, initialImage, initialBackImage, initialPlacements, initialBackPlacements]);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentDefaultSourceStudentId(defaultSourceStudentId);
  }, [defaultSourceStudentId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (!initialPlacements || initialPlacements.length === 0) return;
    if (initialPlacementsApplied.front) return;
    if (!frontCanvasDims.width || !frontCanvasDims.height) return;

    if (!useDefault) {
      setFrontPlacements((initialPlacements || []).map((p) => normalizeSavedPlacement(p, frontCanvasDims)));
    }
    setInitialPlacementsApplied((prev) => ({ ...prev, front: true }));
  }, [isOpen, initialPlacements, frontCanvasDims, initialPlacementsApplied.front, useDefault]);

  useEffect(() => {
    if (!isOpen) return;
    if (!initialBackPlacements || initialBackPlacements.length === 0) return;
    if (initialPlacementsApplied.back) return;
    if (!backCanvasDims.width || !backCanvasDims.height) return;

    if (!useDefault) {
      setBackPlacements((initialBackPlacements || []).map((p) => normalizeSavedPlacement(p, backCanvasDims)));
    }
    setInitialPlacementsApplied((prev) => ({ ...prev, back: true }));
  }, [isOpen, initialBackPlacements, backCanvasDims, initialPlacementsApplied.back, useDefault]);

  // ================= CLEANUP IMAGE =================
  useEffect(() => {
    return () => {
      [frontImageSrc, backImageSrc].forEach((src) => {
        if (src?.startsWith("blob:")) {
          URL.revokeObjectURL(src);
        }
      });
    };
  }, [frontImageSrc, backImageSrc]);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const observer = new ResizeObserver(() => {
      const rect = wrapperRef.current.getBoundingClientRect();
      setAvailableSize({ width: rect.width, height: rect.height });
    });
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    if (useDefault) {
      if (!placementsBeforeDefaultRef.current.front.length && !placementsBeforeDefaultRef.current.back.length) {
        placementsBeforeDefaultRef.current = {
          front: frontPlacements,
          back: backPlacements,
        };
      }
      setFrontPlacements((templateDefaultFront || []).map((p) => normalizeSavedPlacement(p, frontCanvasDims)));
      setBackPlacements((templateDefaultBack || []).map((p) => normalizeSavedPlacement(p, backCanvasDims)));
    } else if (placementsBeforeDefaultRef.current.front.length || placementsBeforeDefaultRef.current.back.length) {
      setFrontPlacements((placementsBeforeDefaultRef.current.front || []).map((p) => normalizeSavedPlacement(p, frontCanvasDims)));
      setBackPlacements((placementsBeforeDefaultRef.current.back || []).map((p) => normalizeSavedPlacement(p, backCanvasDims)));
      placementsBeforeDefaultRef.current = { front: [], back: [] };
    }
  }, [useDefault, templateDefaultFront, templateDefaultBack, frontCanvasDims, backCanvasDims, isOpen]);

  // ================= CANVAS SIZE =================
  useEffect(() => {
    const src = activeSide === "front" ? frontImageSrc : backImageSrc;
    if (!src) {
      setCanvasDims({ width: 800, height: 500 });
      return;
    }

    const img = new Image();
    img.onload = () => {
      const targetWidth = Math.max(600, availableSize.width || 800);
      const targetHeight = Math.max(400, availableSize.height || 500);
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      const ratio = width / height;

      if (width > targetWidth) {
        width = targetWidth;
        height = Math.round(width / ratio);
      }
      if (height > targetHeight) {
        height = targetHeight;
        width = Math.round(height * ratio);
      }

      setCanvasDims({ width, height });
      if (activeSide === 'front') {
        setFrontImageNaturalDims({ width: img.naturalWidth, height: img.naturalHeight });
      } else {
        setBackImageNaturalDims({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.src = src;
  }, [activeSide, frontImageSrc, backImageSrc, availableSize.width, availableSize.height]);

  useEffect(() => {
    if (activeSide === 'front') {
      setFrontCanvasDims(canvasDims);
    } else {
      setBackCanvasDims(canvasDims);
    }
  }, [activeSide, canvasDims]);

  // ================= DRAG WITH SNAP & GROUP =================
  useEffect(() => {
    const handleMouseUp = () => {
      if (isDraggingGroup && groupSelected.length > 0) {
        setIsDraggingGroup(false);
        setDragStartPos(null);
      }
      dragRef.current.id = null;
      transformRef.current.active = false;
      transformRef.current.id = null;
    };

      const handleMouseMove = (e) => {
      if (transformRef.current.active && transformRef.current.id && containerRef.current) {
        const {
          id,
          handle,
          startX,
          startY,
          startClientAngle,
          startRotation,
          startWidth,
          startHeight,
          startLeft,
          startTop,
        } = transformRef.current;

        const currentX = e.clientX;
        const currentY = e.clientY;
        const deltaX = currentX - startX;
        const deltaY = currentY - startY;

        setPlacements((prev) =>
          prev.map((p) => {
            if (p.id !== id) return p;
            const ratio =
              parseFloat(p.style.aspectRatio) ||
              (parsePx(p.style.width) && parsePx(p.style.height)
                ? parsePx(p.style.width) / parsePx(p.style.height)
                : 1);

            if (handle === "rotate") {
              const rect = document.getElementById(id)?.getBoundingClientRect();
              if (!rect) return p;
              const centerX = rect.left + rect.width / 2;
              const centerY = rect.top + rect.height / 2;
              const currentAngle = Math.atan2(currentY - centerY, currentX - centerX);
              const angleDelta = currentAngle - startClientAngle;
              const nextRotation = Math.round((startRotation + (angleDelta * 180) / Math.PI) % 360);
              return {
                ...p,
                style: {
                  ...p.style,
                  rotation: nextRotation,
                },
              };
            }

            const handleX = handle.includes("e") ? 1 : -1;
            const handleY = handle.includes("s") ? 1 : -1;
            let nextWidth = startWidth;
            let nextHeight = startHeight;
            let nextX = startLeft;
            let nextY = startTop;

            if (p.style.maintainAspectRatio) {
              const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
              nextWidth = Math.max(20, startWidth + handleX * delta);
              nextHeight = Math.max(20, Math.round(nextWidth / ratio));
            } else {
              nextWidth = Math.max(20, startWidth + handleX * deltaX);
              nextHeight = Math.max(20, startHeight + handleY * deltaY);
            }

            if (handle.includes("w")) {
              nextX = startLeft + (startWidth - nextWidth);
            }
            if (handle.includes("n")) {
              nextY = startTop + (startHeight - nextHeight);
            }

            return {
              ...p,
              x: Math.max(0, nextX),
              y: Math.max(0, nextY),
              style: {
                ...p.style,
                width: `${nextWidth}px`,
                height: `${nextHeight}px`,
                aspectRatio: p.style.maintainAspectRatio ? ratio : p.style.aspectRatio,
              },
            };
          })
        );

        return;
      }

      const id = dragRef.current.id;
      if (!id || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      let x = e.clientX - rect.left - dragRef.current.offsetX;
      let y = e.clientY - rect.top - dragRef.current.offsetY;

      const el = document.getElementById(id);
      const elRect = el?.getBoundingClientRect();
      const elW = elRect?.width || 100;
      const elH = elRect?.height || 24;

      // Snap to grid if enabled
      if (snapToGrid) {
        x = Math.round(x / gridSize) * gridSize;
        y = Math.round(y / gridSize) * gridSize;
      }

      x = Math.max(0, Math.min(x, rect.width - elW));
      y = Math.max(0, Math.min(y, rect.height - elH));

      setPlacements((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            return { ...p, x, y };
          }
          // Move grouped items together
          if (groupSelected.includes(p.id) && isDraggingGroup && dragStartPos) {
            const deltaX = x - dragStartPos.x;
            const deltaY = y - dragStartPos.y;
            return {
              ...p,
              x: Math.max(0, Math.min(p.x + deltaX, rect.width - (elRect?.width || 100))),
              y: Math.max(0, Math.min(p.y + deltaY, rect.height - (elRect?.height || 24))),
            };
          }
          return p;
        })
      );

      if (groupSelected.length > 0 && !isDraggingGroup) {
        setIsDraggingGroup(true);
        setDragStartPos({ x, y });
      }
    };

    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [snapToGrid, gridSize, groupSelected, isDraggingGroup, dragStartPos]);

  // ================= ADD PLACEHOLDER =================
  // Function name: onAddPlaceholder
  // Adds a new placeholder element to the template canvas.
  // phKey is the placeholder type (e.g. PHOTO, BARCODE, FULL_NAME)
  // phLabel is the user-facing label shown in the UI.
  const onAddPlaceholder = useCallback((phKey, phLabel) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const id = uniqueId();

    const newPlacement = {
      id,
      key: phKey,
      label: phLabel,
      x: (rect?.width || canvasDims.width) / 2 - 50,
      y: (rect?.height || canvasDims.height) / 2 - 12,
      style: {
        ...DEFAULT_STYLE,
        ...(IMAGE_PLACEHOLDERS.has(phKey)
          ? {
              width: "120px",
              height: "120px",
              aspectRatio: 1,
              maintainAspectRatio: true,
              objectFit: 'cover',
            }
          : {}),
      },
    };

    saveToUndo();
    setPlacements((prev) => [...prev, newPlacement]);
    setSelectedId(id);

    // Special handling for BARCODE: adopt the actual image size when available
    if (phKey === 'BARCODE') {
      (async () => {
        try {
          const url = getPlaceholderImageUrl('BARCODE', studentData);
          if (!url) return;

          const img = new Image();
          try {
            if (typeof url === 'string' && url.startsWith('http')) {
              const u = new URL(url);
              if (u.origin !== window.location.origin) img.crossOrigin = 'anonymous';
            }
          } catch (e) {}

          const loaded = await new Promise((resolve, reject) => {
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('failed'));
            img.src = url;
          });

          let w = loaded.naturalWidth || parsePx(newPlacement.style.width);
          let h = loaded.naturalHeight || parsePx(newPlacement.style.height);

          // Constrain to canvas display area if image is huge
          const maxW = (canvasDims.width || 800) * 0.9;
          const maxH = (canvasDims.height || 500) * 0.9;
          const scale = Math.min(1, maxW / w, maxH / h);
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));

          const aspect = loaded.naturalWidth && loaded.naturalHeight ? (loaded.naturalWidth / loaded.naturalHeight) : (w / h || 1);

          setPlacements((prev) => prev.map((p) => p.id === id ? {
            ...p,
            style: {
              ...p.style,
              width: `${w}px`,
              height: `${h}px`,
              aspectRatio: aspect,
              maintainAspectRatio: true,
            }
          } : p));
        } catch (e) {
          // ignore — keep default size
        }
      })();
    }
  }, [saveToUndo, studentData, canvasDims.width, canvasDims.height]);

  // ================= DRAG START =================
  const onStartDrag = (e, id, isGroupDrag = false) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    const item = placements.find((p) => p.id === id);
    if (!rect || !item) return;

    dragRef.current = {
      id: isGroupDrag && groupSelected.length > 0 ? groupSelected[0] : id,
      offsetX: e.clientX - rect.left - item.x,
      offsetY: e.clientY - rect.top - item.y,
    };

    if (!isGroupDrag) {
      setSelectedId(id);
      if (!e.ctrlKey && !e.metaKey) {
        setGroupSelected([id]);
      } else {
        setGroupSelected(prev =>
          prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
      }
    }
  };

  const onStartTransform = (e, id, handle) => {
    e.stopPropagation();
    e.preventDefault();
    const item = placements.find((p) => p.id === id);
    const rect = document.getElementById(id)?.getBoundingClientRect();
    if (!item || !rect) return;

    transformRef.current = {
      active: true,
      id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startClientAngle: Math.atan2(e.clientY - (rect.top + rect.height / 2), e.clientX - (rect.left + rect.width / 2)),
      startRotation: item.style.rotation || 0,
      startWidth: parsePx(item.style.width),
      startHeight: parsePx(item.style.height),
      startLeft: item.x,
      startTop: item.y,
    };

    saveToUndo();
    setSelectedId(id);
  };

  // ================= REMOVE =================
  const onRemove = (id) => {
    saveToUndo();
    setPlacements((prev) => prev.filter((p) => p.id !== id));
    if (selectedId === id) setSelectedId(null);
    setGroupSelected(prev => prev.filter(i => i !== id));
  };

  const onRemoveSelected = () => {
    if (groupSelected.length > 0) {
      saveToUndo();
      setPlacements((prev) => prev.filter(p => !groupSelected.includes(p.id)));
      setSelectedId(null);
      setGroupSelected([]);
    } else if (selectedId) {
      onRemove(selectedId);
    }
  };

  // ================= COPY/PASTE =================
  const onCopySelected = () => {
    if (selectedId) {
      const selected = placements.find(p => p.id === selectedId);
      if (selected) setCopiedItem(selected);
    } else if (groupSelected.length > 0) {
      const selected = placements.filter(p => groupSelected.includes(p.id));
      setCopiedItem(selected);
    }
  };

  const onPasteItem = () => {
    if (!copiedItem) return;
    saveToUndo();
    
    if (Array.isArray(copiedItem)) {
      const newItems = copiedItem.map(item => ({
        ...item,
        id: uniqueId(),
        x: item.x + 20,
        y: item.y + 20,
      }));
      setPlacements(prev => [...prev, ...newItems]);
      setGroupSelected(newItems.map(i => i.id));
    } else {
      const newItem = {
        ...copiedItem,
        id: uniqueId(),
        x: copiedItem.x + 20,
        y: copiedItem.y + 20,
      };
      setPlacements(prev => [...prev, newItem]);
      setSelectedId(newItem.id);
    }
  };

  // ================= ALIGNMENT =================
  const alignItems = (alignment) => {
    if (groupSelected.length < 2) return;
    
    const selectedItems = placements.filter(p => groupSelected.includes(p.id));
    
    let newX, newY;
    switch(alignment) {
      case 'left':
        const minX = Math.min(...selectedItems.map(i => i.x));
        newX = minX;
        break;
      case 'right':
        const maxX = Math.max(...selectedItems.map(i => i.x));
        newX = maxX;
        break;
      case 'center-h':
        const centerX = selectedItems.reduce((sum, i) => sum + i.x + (i.style?.width || 100)/2, 0) / selectedItems.length;
        newX = centerX - 50;
        break;
      case 'top':
        const minY = Math.min(...selectedItems.map(i => i.y));
        newY = minY;
        break;
      case 'bottom':
        const maxY = Math.max(...selectedItems.map(i => i.y));
        newY = maxY;
        break;
      case 'center-v':
        const centerY = selectedItems.reduce((sum, i) => sum + i.y + 24, 0) / selectedItems.length;
        newY = centerY - 12;
        break;
    }
    
    saveToUndo();
    setPlacements(prev =>
      prev.map(p => {
        if (groupSelected.includes(p.id)) {
          if (newX !== undefined) return { ...p, x: newX };
          if (newY !== undefined) return { ...p, y: newY };
        }
        return p;
      })
    );
  };

  // ================= LAYER MANAGEMENT =================
  const bringToFront = () => {
    if (!selectedId && groupSelected.length === 0) return;
    const ids = groupSelected.length > 0 ? groupSelected : [selectedId];
    setPlacements(prev => {
      const items = prev.filter(p => ids.includes(p.id));
      const others = prev.filter(p => !ids.includes(p.id));
      return [...others, ...items];
    });
  };

  const sendToBack = () => {
    if (!selectedId && groupSelected.length === 0) return;
    const ids = groupSelected.length > 0 ? groupSelected : [selectedId];
    setPlacements(prev => {
      const items = prev.filter(p => ids.includes(p.id));
      const others = prev.filter(p => !ids.includes(p.id));
      return [...items, ...others];
    });
  };

  // ================= IMAGE UPLOAD =================
  const onUpload = (file) => {
    if (!file) return;
    setImageSrc((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  // ================= STYLE UPDATE =================
  // Function name: updateSelectedStyle
  const formatPx = (value) => `${value}px`;

  const updateSelectedStyle = (field, value) => {
    const ids = groupSelected.length > 0 ? groupSelected : [selectedId];
    if (!ids.length) return;
    
    saveToUndo();
    setPlacements((prev) =>
      prev.map((p) => {
        if (!ids.includes(p.id)) return p;

        const nextStyle = { ...p.style, [field]: value };

        if ((field === "width" || field === "height") && p.style?.maintainAspectRatio) {
          const ratio =
            parseFloat(p.style.aspectRatio) ||
            (parsePx(p.style.width) && parsePx(p.style.height)
              ? parsePx(p.style.width) / parsePx(p.style.height)
              : 1);

          if (field === "width") {
            const width = parsePx(value);
            nextStyle.height = formatPx(Math.round(width / ratio));
            nextStyle.aspectRatio = ratio;
          } else {
            const height = parsePx(value);
            nextStyle.width = formatPx(Math.round(height * ratio));
            nextStyle.aspectRatio = ratio;
          }
        }

        if (field === "maintainAspectRatio" && value === true) {
          const width = parsePx(p.style.width);
          const height = parsePx(p.style.height);
          nextStyle.aspectRatio = height ? width / height : p.style.aspectRatio || 1;
        }

        return {
          ...p,
          style: nextStyle,
        };
      })
    );
  };

  const updateSelectedPosition = (field, value) => {
    if (!selectedId) return;
    saveToUndo();
    setPlacements((prev) =>
      prev.map((p) =>
        p.id === selectedId ? { ...p, [field]: value } : p
      )
    );
  };

  // ================= EXPORT =================
  // Function name: exportJson
  // Copies the current template configuration as JSON to the clipboard.
  // This is useful for saving template data or transferring it to another editor.
  const exportJson = () => {
    const data = {
      frontImage: frontImageSrc,
      frontPlacements,
      backImage: backImageSrc,
      backPlacements,
    };
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    alert("Copied to clipboard");
  };

  // Function name: exportAsImage
  // Exports the current card template preview as a PNG image.
  // The exported image uses the original template image dimensions and scales
  // placeholder positions to match the real image size.
  const exportAsImage = async () => {
    if (!containerRef.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const sourceWidth = canvasDims.width;
    const sourceHeight = canvasDims.height;
    let canvasWidth = sourceWidth;
    let canvasHeight = sourceHeight;
    let scaleX = 1;
    let scaleY = 1;

    const loadImage = (src) => new Promise((resolve, reject) => {
      const img = new Image();
      // Set crossOrigin only for cross-origin absolute URLs. For same-origin, do not set it so cookies/auth are sent.
      try {
        if (typeof src === 'string' && src.startsWith('http')) {
          const u = new URL(src);
          if (u.origin !== window.location.origin) {
            img.crossOrigin = 'anonymous';
          }
        }
      } catch (e) {
        // ignore
      }

      img.onload = () => resolve(img);
      img.onerror = async () => {
        // If the image failed to load, try converting absolute same-origin URLs to relative paths
        try {
          if (typeof src === 'string' && src.startsWith('http')) {
            const urlObj = new URL(src);
            // If same origin, try loading using relative path (pathname + search + hash)
            if (urlObj.origin === window.location.origin) {
              const relative = urlObj.pathname + (urlObj.search || '') + (urlObj.hash || '');
              img.onerror = null;
              // remove crossOrigin for same-origin relative retry
              try { delete img.crossOrigin; } catch (e) {}
              img.src = relative;
              return;
            }
          }
        } catch (e) {
          // ignore and fallback to reject
        }
        reject(new Error('Failed to load image: ' + src));
      };
      // Handle data: and blob: URLs directly
      if (typeof src === 'string' && (src.startsWith('data:') || src.startsWith('blob:'))) {
        img.src = src;
      } else if (typeof src === 'string' && src.startsWith('http')) {
        // Try to use the absolute URL first
        img.src = src;
      } else {
        img.src = src;
      }
    });

    const getContainDimensions = (img, width, height) => {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const containerRatio = width / height;

      if (imgRatio > containerRatio) {
        const drawWidth = width;
        const drawHeight = width / imgRatio;
        return {
          drawWidth,
          drawHeight,
          offsetX: 0,
          offsetY: (height - drawHeight) / 2,
        };
      }

      const drawHeight = height;
      const drawWidth = height * imgRatio;
      return {
        drawWidth,
        drawHeight,
        offsetX: (width - drawWidth) / 2,
        offsetY: 0,
      };
    };

    if (imageSrc) {
      try {
        const img = await loadImage(imageSrc);
        canvasWidth = img.naturalWidth || sourceWidth;
        canvasHeight = img.naturalHeight || sourceHeight;
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        scaleX = canvasWidth / sourceWidth;
        scaleY = canvasHeight / sourceHeight;
        ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      } catch (err) {
        canvas.width = sourceWidth;
        canvas.height = sourceHeight;
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    } else {
      canvas.width = sourceWidth;
      canvas.height = sourceHeight;
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const imagePlaceholderCache = {};
    const getPlaceholderImage = async (key) => {
      const url = getPlaceholderImageUrl(key, studentData);
      if (!url) return null;
      if (imagePlaceholderCache[url]) return imagePlaceholderCache[url];
      try {
        const img = await loadImage(url);
        imagePlaceholderCache[url] = img;
        return img;
      } catch {
        return null;
      }
    };

    const drawRoundedRect = (ctx, x, y, width, height, radius) => {
      const r = Math.min(radius, width / 2, height / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.arcTo(x + width, y, x + width, y + r, r);
      ctx.lineTo(x + width, y + height - r);
      ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
      ctx.lineTo(x + r, y + height);
      ctx.arcTo(x, y + height, x, y + height - r, r);
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
      ctx.closePath();
    };

    const parsePadding = (value) => {
      const parts = String(value || '').trim().split(/\s+/).map((v) => Number(String(v).replace('px', '')) || 0);
      if (parts.length === 1) {
        return { top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] };
      }
      if (parts.length === 2) {
        return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] };
      }
      if (parts.length === 3) {
        return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] };
      }
      return { top: parts[0] || 0, right: parts[1] || 0, bottom: parts[2] || 0, left: parts[3] || 0 };
    };

    const drawPlacement = async (p) => {
      const x = p.x * scaleX;
      const y = p.y * scaleY;
      const width = p.style?.width ? parseInt(p.style.width) * scaleX : null;
      const height = p.style?.height ? parseInt(p.style.height) * scaleY : null;
      const rotation = (p.style?.rotation || 0) * (Math.PI / 180);
      const fontSize = ((p.style?.fontSize || DEFAULT_STYLE.fontSize) * (scaleX + scaleY) / 2);
      const fillColor = p.style?.color || '#000000';
      const bgColor = p.style?.backgroundColor;
      const borderWidth = p.style?.borderWidth ? parseInt(p.style.borderWidth) * ((scaleX + scaleY) / 2) : 0;
      const borderRadius = p.style?.borderRadius ? parseInt(p.style.borderRadius) * ((scaleX + scaleY) / 2) : 0;
      const paddingValues = parsePadding(p.style?.padding);
      const paddingLeft = paddingValues.left * ((scaleX + scaleY) / 2);
      const paddingRight = paddingValues.right * ((scaleX + scaleY) / 2);
      const paddingTop = paddingValues.top * ((scaleX + scaleY) / 2);
      const paddingBottom = paddingValues.bottom * ((scaleX + scaleY) / 2);
      const fontStyle = p.style?.fontStyle || DEFAULT_STYLE.fontStyle;
      const fontWeight = p.style?.fontWeight || DEFAULT_STYLE.fontWeight;
      const fontFamily = p.style?.fontFamily || DEFAULT_STYLE.fontFamily;

      // For text placeholders without explicit dimensions, calculate based on text
      let containerWidth = width;
      let containerHeight = height;

      ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.textBaseline = 'top';

      const imgUrl = IMAGE_PLACEHOLDERS.has(p.key) ? getPlaceholderImageUrl(p.key, studentData) : null;

      if (!containerWidth || !containerHeight) {
        if (imgUrl) {
          // For images without explicit dimensions, use 120px default (scaled)
          containerWidth = containerWidth || 120 * scaleX;
          containerHeight = containerHeight || 120 * scaleY;
        } else {
          // For text without explicit dimensions, measure text and render only the placeholder data
          const textContent = getPlaceholderValue(p.key, studentData) || `{${p.key}}`;
          const textMetrics = ctx.measureText(textContent);
          const textHeight = fontSize * 1.25;
          containerWidth = containerWidth || (textMetrics.width + borderWidth * 2 + paddingLeft + paddingRight);
          containerHeight = containerHeight || (textHeight + borderWidth * 2 + paddingTop + paddingBottom);
        }
      }

      // Draw with boxSizing: border-box logic (border is included in dimensions)
      const drawX = x;
      const drawY = y;
      const drawWidth = containerWidth;
      const drawHeight = containerHeight;
      const innerX = drawX + borderWidth / 2;
      const innerY = drawY + borderWidth / 2;
      const innerWidth = drawWidth - borderWidth;
      const innerHeight = drawHeight - borderWidth;
      const contentX = drawX + borderWidth + paddingLeft;
      const contentY = drawY + borderWidth + paddingTop;
      const contentWidth = drawWidth - borderWidth * 2 - paddingLeft - paddingRight;
      const contentHeight = drawHeight - borderWidth * 2 - paddingTop - paddingBottom;

      ctx.save();
      ctx.globalAlpha = p.style?.opacity ?? 1;

      if (rotation) {
        ctx.translate(drawX + drawWidth / 2, drawY + drawHeight / 2);
        ctx.rotate(rotation);
        ctx.translate(-(drawX + drawWidth / 2), -(drawY + drawHeight / 2));
      }

      // Draw background (inside border, accounting for border-box)
      if (bgColor && bgColor !== 'transparent') {
        ctx.fillStyle = bgColor;
        if (borderRadius > 0) {
          drawRoundedRect(ctx, innerX, innerY, innerWidth, innerHeight, borderRadius);
          ctx.fill();
        } else {
          ctx.fillRect(innerX, innerY, innerWidth, innerHeight);
        }
      }

      // Draw image or text content
      if (imgUrl) {
        const img = await getPlaceholderImage(p.key);
        if (img) {
          const contentWidth = drawWidth - borderWidth;
          const contentHeight = drawHeight - borderWidth;
          const contentX = drawX + borderWidth / 2;
          const contentY = drawY + borderWidth / 2;

          const fitMode = p.style?.objectFit || 'cover';
          let srcX = 0, srcY = 0, srcW = img.naturalWidth, srcH = img.naturalHeight;

          const srcRatio = img.naturalWidth / img.naturalHeight;
          const dstRatio = contentWidth / contentHeight;

          if (fitMode === 'cover') {
            if (srcRatio > dstRatio) {
              srcH = img.naturalHeight;
              srcW = img.naturalHeight * dstRatio;
              srcX = (img.naturalWidth - srcW) / 2;
            } else {
              srcW = img.naturalWidth;
              srcH = img.naturalWidth / dstRatio;
              srcY = (img.naturalHeight - srcH) / 2;
            }
          } else {
            if (srcRatio > dstRatio) {
              srcW = img.naturalWidth;
              srcH = img.naturalWidth / dstRatio;
              srcY = (img.naturalHeight - srcH) / 2;
            } else {
              srcH = img.naturalHeight;
              srcW = img.naturalHeight * dstRatio;
              srcX = (img.naturalWidth - srcW) / 2;
            }
          }

          if (borderRadius > 0) {
            ctx.save();
            drawRoundedRect(ctx, contentX, contentY, contentWidth, contentHeight, borderRadius);
            ctx.clip();
            ctx.drawImage(img, srcX, srcY, srcW, srcH, contentX, contentY, contentWidth, contentHeight);
            ctx.restore();
          } else {
            ctx.drawImage(img, srcX, srcY, srcW, srcH, contentX, contentY, contentWidth, contentHeight);
          }
        } else {
          // No image available for this placeholder — draw a simple placeholder box with sample icon/text
          const phX = drawX + borderWidth / 2;
          const phY = drawY + borderWidth / 2;
          const phW = drawWidth - borderWidth;
          const phH = drawHeight - borderWidth;

          ctx.save();
          // background for placeholder
          ctx.fillStyle = '#f3f4f6';
          if (borderRadius > 0) {
            drawRoundedRect(ctx, phX, phY, phW, phH, borderRadius);
            ctx.fill();
          } else {
            ctx.fillRect(phX, phY, phW, phH);
          }

          // draw sample icon/text centered
          const sample = PLACEHOLDER_SAMPLES[p.key] || '';
          ctx.fillStyle = '#6b7280';
          const iconFontSize = Math.max(12, Math.floor(Math.min(phW, phH) * 0.4));
          ctx.font = `bold ${iconFontSize}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sample, phX + phW / 2, phY + phH / 2);
          ctx.restore();
        }
      } else {
        // Draw text centered (always centered in the placeholder)
        ctx.fillStyle = fillColor;
        ctx.font = `${p.style?.fontWeight || 'normal'} ${fontSize}px ${p.style?.fontFamily || 'Arial'}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const textContent = getPlaceholderValue(p.key, studentData) || `{${p.key}}`;
        const textX = contentX + contentWidth / 2;
        const textY = contentY + contentHeight / 2;

        ctx.fillText(textContent, textX, textY);
      }

      // Draw border
      if (borderWidth > 0) {
        ctx.strokeStyle = p.style?.borderColor || '#000000';
        ctx.lineWidth = borderWidth;

        if (borderRadius > 0) {
          drawRoundedRect(ctx, drawX, drawY, drawWidth, drawHeight, borderRadius);
          ctx.stroke();
        } else {
          ctx.strokeRect(drawX, drawY, drawWidth, drawHeight);
        }
      }

      ctx.restore();
    };

    for (const p of placements) {
      await drawPlacement(p);
    }

    const link = document.createElement('a');
    link.download = 'template-preview.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  // ================= RENDER =================
  if (!isOpen) return null;

  const selected = placements.find((p) => p.id === selectedId);
  const isMultipleSelected = groupSelected.length > 1;

  const maxZoom = availableSize.width && availableSize.height && canvasDims.width && canvasDims.height
    ? Math.min(availableSize.width / canvasDims.width, availableSize.height / canvasDims.height, 3)
    : 3;
  const displayZoom = Math.min(zoomLevel, Math.max(0.5, maxZoom));

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Template Editor" size="xl" fullScreen={true}>
        <div className="relative p-6 h-full flex flex-col">
        {/* HEADER */}
        <div className="flex justify-between mb-4 flex-shrink-0">
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold">
              ID Template Designer — {activeSide === "front" ? "Front" : "Back"}
            </h2>
            {studentData && (
              <div className="flex flex-col gap-2 mt-1">
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-slate-700 font-medium">
                    {studentData.fullname || [studentData.first_name, studentData.middle_name, studentData.last_name].filter(Boolean).join(' ')}
                  </span>
                  {studentData.course && (
                    <>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-600">{studentData.course}</span>
                    </>
                  )}
                  {studentData.department && (
                    <>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-600">{studentData.department}</span>
                    </>
                  )}
                  {studentData.id_number && (
                    <>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-500 text-xs">ID: {studentData.id_number}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  {templateName && (
                    <span>Template: <span className="font-medium text-slate-700">{templateName}</span></span>
                  )}
                  {currentDefaultSourceStudentId && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span>Default: <span className="font-medium text-slate-700">{currentDefaultSourceStudentId}</span></span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={undo} disabled={undoStack.length === 0} className="px-3 py-3 border rounded text-sm disabled:opacity-50">
              ↶ Undo
            </button>
            <button onClick={redo} disabled={redoStack.length === 0} className="px-3 py-3 border rounded text-sm disabled:opacity-50">
              ↷ Redo
            </button>

            <button onClick={onCopySelected} className="px-3 py-3 border rounded text-sm">
              Copy
            </button>
            <button onClick={onPasteItem} className="px-3 py-3 border rounded text-sm">
              Paste
            </button>

            <button onClick={exportAsImage} className="px-3 py-3 bg-purple-600 text-white rounded text-sm">
              Download
            </button>
            <button onClick={() => setIsPrintPreviewOpen(true)} className="px-3 py-3 bg-purple-600 text-white rounded text-sm">
              Print
            </button>

            <button
              onClick={async () => {
                if (!templateId) {
                  alert('Cannot set defaults: missing template context.');
                  return;
                }
                if (!studentData?.id_number) {
                  alert('Cannot set defaults: missing student information.');
                  return;
                }

                const frontSourceDims = frontImageNaturalDims.width && frontImageNaturalDims.height ? frontImageNaturalDims : frontCanvasDims;
                const backSourceDims = backImageNaturalDims.width && backImageNaturalDims.height ? backImageNaturalDims : backCanvasDims;
                const frontDefaults = frontPlacements.map((item) => toSourcePlacement(item, frontSourceDims, frontCanvasDims));
                const backDefaults = backPlacements.map((item) => toSourcePlacement(item, backSourceDims, backCanvasDims));

                setIsSettingDefault(true);
                try {
                  const response = await fetch(`/api/templates/${templateId}/set-default-placements`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Accept: 'application/json',
                    },
                    body: JSON.stringify({
                      student_id_number: studentData.id_number,
                      front_placements: frontDefaults,
                      back_placements: backDefaults,
                    }),
                  });
                  const result = await response.json();
                  if (!response.ok || !result.success) {
                    throw new Error(result.message || 'Unable to set default positions');
                  }

                  const updatedDefaultSourceStudentId = result.data?.default_source_student_id || studentData.id_number || null;
                  setCurrentDefaultSourceStudentId(updatedDefaultSourceStudentId);
                  onDefaultSourceStudentIdChange(updatedDefaultSourceStudentId);

                  alert('Default positions and font settings updated from this template.');
                } catch (error) {
                  console.error('Set default positions failed:', error);
                  alert('Failed to set default positions.');
                } finally {
                  setIsSettingDefault(false);
                }
              }}
              className={`px-3 py-3 rounded text-sm text-white ${isSettingDefault ? 'bg-slate-500 cursor-not-allowed opacity-80' : 'bg-blue-600 hover:bg-blue-700'}`}
              disabled={isSettingDefault || isSaving}
            >
              Set as Default
            </button>

            <button
              onClick={async () => {
                const idNumber = studentData?.id_number || null;
                const frontSourceDims = frontImageNaturalDims.width && frontImageNaturalDims.height ? frontImageNaturalDims : frontCanvasDims;
                const backSourceDims = backImageNaturalDims.width && backImageNaturalDims.height ? backImageNaturalDims : backCanvasDims;
                const payload = {
                  student_id_number: idNumber,
                  template_id: templateId,
                  frontPlacements: frontPlacements.map((item) => toSourcePlacement(item, frontSourceDims, frontCanvasDims))
                    .map((item) => ({
                      ...item,
                      student_id_number: idNumber,
                    })),
                  backPlacements: backPlacements.map((item) => toSourcePlacement(item, backSourceDims, backCanvasDims))
                    .map((item) => ({
                      ...item,
                      student_id_number: idNumber,
                    })),
                };

                setIsSaving(true);
                try {
                  await Promise.resolve(onSave(payload));
                } finally {
                  setIsSaving(false);
                }
              }}
              className={`px-3 py-3 rounded text-sm text-white ${isSaving ? 'bg-slate-500 cursor-not-allowed opacity-80' : 'bg-green-600 hover:bg-green-700'}`}
              disabled={isSaving}
            >
              Save
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden">

          {/* CANVAS */}
          <div className="md:col-span-2 flex flex-col overflow-hidden">
            <div className="mb-2 flex flex-wrap justify-between gap-2 items-center">
              <div className="flex gap-2 items-center">
                <button onClick={() => setZoomLevel(z => Math.max(0.5, z - 0.1))} className="px-2 py-1 border rounded">-</button>
                <span>{Math.round(zoomLevel * 100)}%</span>
                <button onClick={() => setZoomLevel(z => Math.min(3, z + 0.1))} className="px-2 py-1 border rounded">+</button>
                <button onClick={() => setZoomLevel(1)} className="px-2 py-1 border rounded">Reset</button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm">Use Default</label>
                  <input type="checkbox" checked={useDefault} onChange={(e) => setUseDefault(e.target.checked)} />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm">Snap Grid</label>
                  <input type="checkbox" checked={snapToGrid} onChange={(e) => setSnapToGrid(e.target.checked)} />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm">Show Grid</label>
                  <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { key: "front", label: "Front Side" },
                    { key: "back", label: "Back Side" },
                  ].map((side) => (
                    <button
                      key={side.key}
                      onClick={() => {
                        setActiveSide(side.key);
                        setSelectedId(null);
                        setGroupSelected([]);
                      }}
                      className={`px-3 py-2 border rounded text-sm ${activeSide === side.key ? "bg-slate-900 text-white" : "bg-white text-slate-700"}`}
                    >
                      {side.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div ref={wrapperRef} className="relative flex-1 min-h-[500px] border bg-gray-50 rounded overflow-hidden flex items-center justify-center">
              <div
                ref={containerRef}
                className="relative"
                style={{
                  width: `${canvasDims.width}px`,
                  height: `${canvasDims.height}px`,
                  transform: `scale(${displayZoom})`,
                  transformOrigin: 'top left',
                }}
              >
                {showGrid && (
                  <div className="absolute inset-0 pointer-events-none" style={{
                    backgroundImage: `linear-gradient(to right, #ccc 1px, transparent 1px),
                                      linear-gradient(to bottom, #ccc 1px, transparent 1px)`,
                    backgroundSize: `${gridSize}px ${gridSize}px`,
                  }} />
                )}

              {imageSrc ? (
                <img src={imageSrc} className="w-full h-full object-contain" alt="template" />
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}

              {placements.map((p, index) => (
                <div
                  key={p.id}
                  id={p.id}
                  onMouseDown={(e) => onStartDrag(e, p.id, groupSelected.includes(p.id))}
                  style={{
                    left: p.x,
                    top: p.y,
                    width: p.style?.width || (IMAGE_PLACEHOLDERS.has(p.key) ? '120px' : undefined),
                    height: p.style?.height || (IMAGE_PLACEHOLDERS.has(p.key) ? '120px' : undefined),
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: IMAGE_PLACEHOLDERS.has(p.key) ? 'hidden' : 'visible',
                    fontSize: p.style?.fontSize,
                    fontFamily: p.style?.fontFamily,
                    fontWeight: p.style?.fontWeight,
                    fontStyle: p.style?.fontStyle,
                    color: p.style?.color,
                    backgroundColor: IMAGE_PLACEHOLDERS.has(p.key) ? 'transparent' : p.style?.backgroundColor,
                    padding: IMAGE_PLACEHOLDERS.has(p.key) ? '0px' : p.style?.padding,
                    borderRadius: p.style?.borderRadius,
                    border: IMAGE_PLACEHOLDERS.has(p.key)
                      ? '0px solid transparent'
                      : `${p.style?.borderWidth || '0px'} ${p.style?.borderStyle || 'solid'} ${p.style?.borderColor || '#000000'}`,
                    opacity: p.style?.opacity,
                    transform: `rotate(${p.style?.rotation || 0}deg)`,
                    textAlign: p.style?.textAlign,
                    objectFit: p.style?.objectFit || 'contain',
                    boxSizing: 'border-box',
                    zIndex: index,
                    cursor: 'move',
                  }}
                  className={`absolute shadow-sm transition-shadow ${
                    (selectedId === p.id || groupSelected.includes(p.id)) ? "ring-2 ring-blue-400" : ""
                  }`}
                >
                  {IMAGE_PLACEHOLDERS.has(p.key) ? (
                    getPlaceholderImageUrl(p.key, studentData) ? (
                      <img
                        src={getPlaceholderImageUrl(p.key, studentData)}
                        alt={p.key.toLowerCase()}
                        className="w-full h-full"
                        style={{
                          objectFit: p.style?.objectFit || 'cover',
                          width: '100%',
                          height: '100%',
                          borderRadius: p.style?.borderRadius,
                          border: `${p.style?.borderWidth || '0px'} ${p.style?.borderStyle || 'solid'} ${p.style?.borderColor || '#000000'}`,
                          opacity: p.style?.opacity,
                          boxSizing: 'border-box',
                        }}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{
                          borderRadius: p.style?.borderRadius,
                          border: `${p.style?.borderWidth || '0px'} ${p.style?.borderStyle || 'solid'} ${p.style?.borderColor || '#000000'}`,
                          backgroundColor: p.style?.backgroundColor,
                          padding: p.style?.padding,
                        }}
                      >
                        <strong>{getPlaceholderValue(p.key, studentData) || `{${p.key}}`}</strong>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <strong>{getPlaceholderValue(p.key, studentData) || `{${p.key}}`}</strong>
                    </div>
                  )}
                  {selectedId === p.id && IMAGE_PLACEHOLDERS.has(p.key) && (
                    <div className="absolute inset-0 pointer-events-none">
                      {['nw', 'ne', 'sw', 'se'].map((handle) => {
                        const positionClasses =
                          handle === 'nw'
                            ? 'top-0 left-0 -translate-x-1/2 -translate-y-1/2'
                            : handle === 'ne'
                            ? 'top-0 right-0 translate-x-1/2 -translate-y-1/2'
                            : handle === 'sw'
                            ? 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2'
                            : 'bottom-0 right-0 translate-x-1/2 translate-y-1/2';
                        const cursor = handle === 'nw' || handle === 'se' ? 'nwse-resize' : 'nesw-resize';

                        return (
                          <div
                            key={handle}
                            onMouseDown={(e) => onStartTransform(e, p.id, handle)}
                            className={`pointer-events-auto absolute ${positionClasses} w-3 h-3 bg-white border border-slate-800 rounded-sm`}
                            style={{ cursor }}
                          />
                        );
                      })}

                      <div
                        onMouseDown={(e) => onStartTransform(e, p.id, 'rotate')}
                        className="pointer-events-auto absolute -top-4 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-500 border border-white shadow"
                        style={{ cursor: 'grab' }}
                      />
                    </div>
                  )}
                  {!groupSelected.includes(p.id) && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onRemove(p.id); }}
                      className="pointer-events-auto absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full bg-white text-red-500 border border-slate-300 shadow-sm"
                      style={{ zIndex: 20 }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

          {/* SIDEBAR */}
          <div className="border rounded p-3 space-y-4 max-h-[600px] overflow-y-auto">

            {/* ADD PLACEHOLDER */}
            <div>
              <h3 className="font-medium mb-2">Placeholders</h3>

              <div className="flex gap-2 mb-2">
                <select
                  className="w-full border rounded px-2 py-1"
                  value={selectedPlaceholder}
                  onChange={(e) => setSelectedPlaceholder(e.target.value)}
                >
                  {PLACEHOLDERS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => {
                    const ph = PLACEHOLDERS.find((p) => p.key === selectedPlaceholder);
                    if (ph) onAddPlaceholder(ph.key, ph.label);
                  }}
                  className="px-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  +
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onRemoveSelected}
                  className="w-full px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                >
                  Delete Selected {groupSelected.length > 0 ? `(${groupSelected.length})` : ''}
                </button>
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to clear all placeholders?')) {
                      saveToUndo();
                      setPlacements([]);
                      setSelectedId(null);
                      setGroupSelected([]);
                    }
                  }}
                  className="w-full px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* SELECTION INFO */}
            {isMultipleSelected && (
              <div className="bg-blue-50 p-2 rounded text-sm">
                {groupSelected.length} items selected
              </div>
            )}

            {/* ALIGNMENT TOOLS */}
            {groupSelected.length >= 2 && (
              <div className="border-t pt-3">
                <h3 className="font-medium mb-2">Alignment</h3>
                <div className="grid grid-cols-3 gap-1">
                  <button onClick={() => alignItems('left')} className="px-2 py-1 border rounded text-xs">← Left</button>
                  <button onClick={() => alignItems('center-h')} className="px-2 py-1 border rounded text-xs">↔ Center H</button>
                  <button onClick={() => alignItems('right')} className="px-2 py-1 border rounded text-xs">Right →</button>
                  <button onClick={() => alignItems('top')} className="px-2 py-1 border rounded text-xs">↑ Top</button>
                  <button onClick={() => alignItems('center-v')} className="px-2 py-1 border rounded text-xs">↕ Center V</button>
                  <button onClick={() => alignItems('bottom')} className="px-2 py-1 border rounded text-xs">Bottom ↓</button>
                </div>
              </div>
            )}
            {/* POSITION & SIZE */}
            {selected && !isMultipleSelected && !IMAGE_PLACEHOLDERS.has(selected.key) && (
              <div className="border-t pt-3">
                <h3 className="font-medium mb-2">Position & Size</h3>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="X"
                      className="w-1/2 border rounded px-2 py-1 text-sm"
                      value={selected.x}
                      onChange={(e) => updateSelectedPosition("x", Number(e.target.value))}
                    />
                    <input
                      type="number"
                      placeholder="Y"
                      className="w-1/2 border rounded px-2 py-1 text-sm"
                      value={selected.y}
                      onChange={(e) => updateSelectedPosition("y", Number(e.target.value))}
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Width"
                      className="w-1/2 border rounded px-2 py-1 text-sm"
                      value={parseInt(selected.style?.width) || ''}
                      onChange={(e) => updateSelectedStyle("width", `${e.target.value}px`)}
                    />
                    <input
                      type="number"
                      placeholder="Rotation"
                      className="w-1/2 border rounded px-2 py-1 text-sm"
                      value={selected.style?.rotation || 0}
                      onChange={(e) => updateSelectedStyle("rotation", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            )}

            {selected && !isMultipleSelected && IMAGE_PLACEHOLDERS.has(selected.key) && (
              <div className="border-t pt-3">
                <h3 className="font-medium mb-2">Image Settings</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-medium text-slate-600">
                      X Position
                      <input
                        type="number"
                        className="w-full border rounded px-2 py-1 text-sm mt-1"
                        value={selected.x}
                        onChange={(e) => updateSelectedPosition("x", Number(e.target.value))}
                      />
                    </label>
                    <label className="block text-xs font-medium text-slate-600">
                      Y Position
                      <input
                        type="number"
                        className="w-full border rounded px-2 py-1 text-sm mt-1"
                        value={selected.y}
                        onChange={(e) => updateSelectedPosition("y", Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-medium text-slate-600">
                      Width
                      <input
                        type="number"
                        className="w-full border rounded px-2 py-1 text-sm mt-1"
                        value={parseInt(selected.style?.width) || 100}
                        onChange={(e) => updateSelectedStyle("width", `${e.target.value}px`)}
                      />
                    </label>
                    <label className="block text-xs font-medium text-slate-600">
                      Height
                      <input
                        type="number"
                        className="w-full border rounded px-2 py-1 text-sm mt-1"
                        value={parseInt(selected.style?.height) || 100}
                        onChange={(e) => updateSelectedStyle("height", `${e.target.value}px`)}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="maintainAspectRatio"
                      checked={selected.style?.maintainAspectRatio || false}
                      onChange={(e) => updateSelectedStyle("maintainAspectRatio", e.target.checked)}
                      className="h-4 w-4"
                    />
                    <label htmlFor="maintainAspectRatio" className="text-sm text-slate-700">
                      Maintain Aspect Ratio
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-medium text-slate-600">
                      Rotation
                      <input
                        type="number"
                        className="w-full border rounded px-2 py-1 text-sm mt-1"
                        value={selected.style?.rotation || 0}
                        onChange={(e) => updateSelectedStyle("rotation", Number(e.target.value))}
                      />
                    </label>
                    <label className="block text-xs font-medium text-slate-600">
                      Opacity
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        className="w-full mt-3"
                        value={selected.style?.opacity || 1}
                        onChange={(e) => updateSelectedStyle("opacity", parseFloat(e.target.value))}
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        {Math.round((selected.style?.opacity || 1) * 100)}%
                      </div>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-medium text-slate-600">
                      Border Width
                      <input
                        type="number"
                        className="w-full border rounded px-2 py-1 text-sm mt-1"
                        value={parseInt(selected.style?.borderWidth) || 0}
                        onChange={(e) => updateSelectedStyle("borderWidth", `${e.target.value}px`)}
                      />
                    </label>
                    <label className="block text-xs font-medium text-slate-600">
                      Border Color
                      <input
                        type="color"
                        className="w-full h-10 border rounded mt-1"
                        value={selected.style?.borderColor || DEFAULT_STYLE.borderColor}
                        onChange={(e) => updateSelectedStyle("borderColor", e.target.value)}
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-medium text-slate-600">
                    Border Radius
                    <input
                      type="number"
                      className="w-full border rounded px-2 py-1 text-sm mt-1"
                      value={parseInt(selected.style?.borderRadius) || 0}
                      onChange={(e) => updateSelectedStyle("borderRadius", `${e.target.value}px`)}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* STYLE SETTINGS */}
            <div className="border-t pt-3">
              <h3 className="font-medium mb-2">Style Settings</h3>

              {!selected && groupSelected.length === 0 ? (
                <p className="text-xs text-gray-400">Select item(s)</p>
              ) : (
                <div className="space-y-2">
                  {selected && IMAGE_PLACEHOLDERS.has(selected.key) ? (
                    <div className="text-sm text-gray-500">Image placeholder style is available in the Image Settings panel above.</div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Font Family</label>
                        <select
                          className="w-full border rounded px-2 py-1 text-sm"
                          value={selected?.style?.fontFamily || DEFAULT_STYLE.fontFamily}
                          onChange={(e) => updateSelectedStyle("fontFamily", e.target.value)}
                        >
                          <option>Arial</option>
                          <option>Times New Roman</option>
                          <option>Verdana</option>
                          <option>Georgia</option>
                          <option>Courier New</option>
                          <option>Impact</option>
                          <option>Comic Sans MS</option>
                          <option>Trebuchet MS</option>
                          <option>Palatino</option>
                          <option>Garamond</option>
                          <option>Tahoma</option>
                          <option>Lucida Console</option>
                          <option>Lucida Grande</option>
                          <option>Lucida Sans Unicode</option>
                          <option>Liberation Mono</option>
                          <option>Liberation Serif</option>
                          <option>Liberation Sans</option>
                          <option>DejaVu Sans</option>
                          <option>DejaVu Serif</option>
                          <option>DejaVu Sans Mono</option>
                          <option>Inconsolata</option>
                          <option>Consolas</option>
                          <option>Monaco</option>
                          <option>Courier</option>
                          <option>Helvetica</option>
                          <option>Helvetica Neue</option>
                          <option>Segoe UI</option>
                          <option>Segoe Print</option>
                          <option>Ubuntu</option>
                          <option>Ubuntu Mono</option>
                          <option>Droid Sans</option>
                          <option>Droid Serif</option>
                          <option>Droid Sans Mono</option>
                          <option>Bitstream Vera Sans</option>
                          <option>Bitstream Vera Serif</option>
                          <option>Bitstream Vera Sans Mono</option>
                          <option>Noto Sans</option>
                          <option>Noto Serif</option>
                          <option>Open Sans</option>
                          <option>Roboto</option>
                          <option>Lato</option>
                          <option>Raleway</option>
                          <option>Montserrat</option>
                          <option>Merriweather</option>
                          <option>Playfair Display</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Font Size</label>
                        <input
                          type="number"
                          className="w-full border rounded px-2 py-1 text-sm"
                          placeholder="Font Size"
                          value={selected?.style?.fontSize || DEFAULT_STYLE.fontSize}
                          onChange={(e) => updateSelectedStyle("fontSize", Number(e.target.value))}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Font Weight</label>
                        <select
                          className="w-full border rounded px-2 py-1 text-sm"
                          value={selected?.style?.fontWeight || DEFAULT_STYLE.fontWeight}
                          onChange={(e) => updateSelectedStyle("fontWeight", e.target.value)}
                        >
                          <option value="normal">Normal</option>
                          <option value="bold">Bold</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Text Alignment</label>
                        <select
                          className="w-full border rounded px-2 py-1 text-sm"
                          value={selected?.style?.textAlign || DEFAULT_STYLE.textAlign}
                          onChange={(e) => updateSelectedStyle("textAlign", e.target.value)}
                        >
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Font Style</label>
                        <select
                          className="w-full border rounded px-2 py-1 text-sm"
                          value={selected?.style?.fontStyle || DEFAULT_STYLE.fontStyle}
                          onChange={(e) => updateSelectedStyle("fontStyle", e.target.value)}
                        >
                          <option value="normal">Normal</option>
                          <option value="italic">Italic</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Text Color</label>
                        <input
                          type="color"
                          className="w-full h-10 border rounded"
                          value={selected?.style?.color || DEFAULT_STYLE.color}
                          onChange={(e) => updateSelectedStyle("color", e.target.value)}
                        />
                      </div>

                      <div className="border-t pt-3 mt-3">
                        <h4 className="font-medium text-xs mb-2">Border & Frame</h4>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block text-xs font-medium text-slate-600">
                            Border Width
                            <input
                              type="number"
                              className="w-full border rounded px-2 py-1 text-sm mt-1"
                              value={parseInt(selected?.style?.borderWidth) || 0}
                              onChange={(e) => updateSelectedStyle("borderWidth", `${e.target.value}px`)}
                            />
                          </label>
                          <label className="block text-xs font-medium text-slate-600">
                            Border Color
                            <input
                              type="color"
                              className="w-full h-10 border rounded mt-1"
                              value={selected?.style?.borderColor || DEFAULT_STYLE.borderColor}
                              onChange={(e) => updateSelectedStyle("borderColor", e.target.value)}
                            />
                          </label>
                        </div>

                        <label className="block text-xs font-medium text-slate-600 mt-2">
                          Border Radius
                          <input
                            type="number"
                            className="w-full border rounded px-2 py-1 text-sm mt-1"
                            value={parseInt(selected?.style?.borderRadius) || 0}
                            onChange={(e) => updateSelectedStyle("borderRadius", `${e.target.value}px`)}
                          />
                        </label>

                        <label className="block text-xs font-medium text-slate-600 mt-2">
                          Background Color
                          <input
                            type="color"
                            className="w-full h-10 border rounded mt-1"
                            value={selected?.style?.backgroundColor || DEFAULT_STYLE.backgroundColor}
                            onChange={(e) => updateSelectedStyle("backgroundColor", e.target.value)}
                          />
                        </label>

                        <label className="block text-xs font-medium text-slate-600 mt-2">
                          Padding
                          <input
                            type="number"
                            className="w-full border rounded px-2 py-1 text-sm mt-1"
                            value={parseInt(selected?.style?.padding) || 4}
                            onChange={(e) => updateSelectedStyle("padding", `${e.target.value}px`)}
                          />
                        </label>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </Modal>
    <PrintTemplate
      imageSrc={imageSrc}
      placements={placements}
      studentData={studentData}
      canvasDims={canvasDims}
      isOpen={isPrintPreviewOpen}
      onClose={() => setIsPrintPreviewOpen(false)}
    />
    {isSaving && (
      <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/30 pointer-events-none">
        <div className="pointer-events-auto">
          <LoadingSpinner overlay={false} size="lg" text="Saving template..." />
        </div>
      </div>
    )}
  </>
  );
}