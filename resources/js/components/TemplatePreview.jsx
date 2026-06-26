import React, { useEffect, useState, useRef } from "react";
import Modal from "./Modal";

export default function TemplatePreview({
  isOpen = true,
  onClose = () => {},
  studentId,
  templateId,
  initialSide = "front",
}) {
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState(null);
  const [side, setSide] = useState(initialSide);
  const [inputStudentId, setInputStudentId] = useState(studentId || "");
  const [activeStudentId, setActiveStudentId] = useState(studentId || null);
  const [previewSize, setPreviewSize] = useState({ width: 360, height: 226 });
  const [imageScale, setImageScale] = useState({ x: 1, y: 1 });
  const containerRef = useRef(null);

  const parseDimension = (value) => {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
      const parsed = parseFloat(value);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  };

  useEffect(() => {
    if (!isOpen) return;

    setInputStudentId(studentId || "");
    setActiveStudentId(studentId || null);
    setPayload(null);
  }, [isOpen, studentId]);

  useEffect(() => {
    if (!payload?.template) {
      setPreviewSize({ width: 360, height: 226 });
      setImageScale({ x: 1, y: 1 });
      return;
    }

    const imageUrl = side === "front" ? payload.template.front_image_url : payload.template.back_image_url;
    if (!imageUrl) {
      setPreviewSize({ width: 360, height: 226 });
      setImageScale({ x: 1, y: 1 });
      return;
    }

    const img = new Image();
    img.onload = () => {
      const naturalWidth = img.naturalWidth || 360;
      const naturalHeight = img.naturalHeight || 226;
      const maxWidth = 360;
      const width = Math.min(maxWidth, naturalWidth);
      const height = Math.round((width / naturalWidth) * naturalHeight);
      setPreviewSize({ width, height });
      setImageScale({ x: width / naturalWidth, y: height / naturalHeight });
    };
    img.src = imageUrl;
  }, [payload, side]);

  useEffect(() => {
    if (!isOpen) return;
    if (!activeStudentId || !templateId) return;

    const fetchPreview = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/students/${activeStudentId}/id-card?template_id=${templateId}`, {
          headers: { Accept: "application/json" },
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setPayload(json.data);
        } else {
          setPayload({ error: json.message || "Failed to fetch preview" });
        }
      } catch (err) {
        setPayload({ error: err.message });
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  }, [isOpen, activeStudentId, templateId]);

  if (!isOpen) return null;

  const scaleValue = (value, scale) => {
    const raw = parseDimension(value);
    return `${Math.round(raw * scale)}px`;
  };

  const getItemScale = (item) => {
    const widthScale = item?.canvas_width
      ? previewSize.width / item.canvas_width
      : imageScale.x;
    const heightScale = item?.canvas_height
      ? previewSize.height / item.canvas_height
      : imageScale.y;

    return { widthScale, heightScale };
  };

  const renderItem = (item) => {
    const s = item.style || {};
    const { widthScale, heightScale } = getItemScale(item);
    const left = scaleValue(item.x ?? 0, widthScale);
    const top = scaleValue(item.y ?? 0, heightScale);
    const widthRaw = item.width ?? s.width ?? "auto";
    const heightRaw = item.height ?? s.height ?? "auto";

    const width = widthRaw === "auto" ? "auto" : scaleValue(widthRaw, widthScale);
    const height = heightRaw === "auto" ? "auto" : scaleValue(heightRaw, heightScale);
    const fontSize = `${Math.max(10, parseDimension(s.fontSize || 14) * Math.min(widthScale, heightScale))}px`;

    const style = {
      position: "absolute",
      left,
      top,
      width,
      height,
      color: s.color || "#000000",
      fontSize,
      fontFamily: s.fontFamily || "Arial",
      fontWeight: s.fontWeight || "normal",
      transform: `rotate(${s.rotation || 0}deg)`,
      zIndex: s.zIndex || item.z_index || 1,
      textAlign: s.textAlign || "left",
      backgroundColor: s.backgroundColor || "transparent",
      padding: s.padding || "0",
      borderRadius: s.borderRadius || 0,
      border: s.borderWidth ? `${s.borderWidth} ${s.borderStyle || "solid"} ${s.borderColor || "#000"}` : undefined,
      opacity: typeof s.opacity !== "undefined" ? s.opacity : 1,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: s.textAlign === "center" ? "center" : s.textAlign === "right" ? "flex-end" : "flex-start",
      overflow: "hidden",
      whiteSpace: "nowrap",
    };

    if (item.is_image) {
      const src = item.image_url || "/storage/placeholder-image.png";
      return (
        <img
          key={item.id}
          src={src}
          alt={item.label || item.key}
          style={{ ...style, objectFit: s.objectFit || "contain" }}
        />
      );
    }

    return (
      <div key={item.id} style={style}>
        <span>{item.value ?? `{${item.key}}`}</span>
      </div>
    );
  };

  const frontImage = payload?.template?.front_image_url;
  const backImage = payload?.template?.back_image_url;
  const items = side === "front" ? payload?.template?.front_items || [] : payload?.template?.back_items || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ID Card Preview" size="lg">
      <div className="p-4">
        <div className="mb-3 flex gap-2">
          <button onClick={() => setSide("front")} className={`px-3 py-1 border rounded ${side === "front" ? "bg-slate-900 text-white" : ""}`}>
            Front
          </button>
          <button onClick={() => setSide("back")} className={`px-3 py-1 border rounded ${side === "back" ? "bg-slate-900 text-white" : ""}`}>
            Back
          </button>
        </div>

        <div className="mb-3 flex items-center gap-2">
          <label className="text-sm">Student ID</label>
          <input
            type="text"
            value={inputStudentId}
            onChange={(e) => setInputStudentId(e.target.value)}
            className="border px-2 py-1 rounded w-24"
            placeholder="e.g. 16"
          />
          <button
            onClick={() => setActiveStudentId(inputStudentId)}
            className="px-3 py-1 bg-green-600 text-white rounded"
          >
            Load
          </button>
        </div>

        {loading && <div>Loading preview...</div>}
        {!loading && payload?.error && <div className="text-red-600">{payload.error}</div>}

        {!loading && payload && (
          <div className="w-full flex justify-center">
            <div
              ref={containerRef}
              className="relative bg-white"
              style={{ width: previewSize.width, height: previewSize.height, border: "1px solid #ddd" }}
            >
              <img
                src={side === "front" ? frontImage : backImage}
                alt="template"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />

              {items.map((it) => renderItem(it))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
