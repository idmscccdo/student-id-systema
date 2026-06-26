import { useEffect, useState } from "react";
import Modal from "../components/Modal";

export default function AddTemplate({
    isOpen,
    onClose,
    onSubmit,
    isEditing,
    formData,
    onChange,
    onFileChange,
}) {
    const [previewFront, setPreviewFront] = useState("");
    const [previewBack, setPreviewBack] = useState("");
    const [selectedSize, setSelectedSize] = useState("cr80");

    const sizeOptions = [
        { value: "cr80", label: "CR80 — 85.6mm × 54mm", width: "85.6mm", height: "54mm" },
        { value: "cr79", label: "CR79 — 86mm × 54mm", width: "86mm", height: "54mm" },
        { value: "custom", label: "Custom", width: "", height: "" },
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (typeof onSubmit === "function") {
            onSubmit(e);
        }
    };

    useEffect(() => {
        // initialize selectedSize from incoming formData when editing
        const match = sizeOptions.find((s) => s.width === formData.width && s.height === formData.height);
        if (match) setSelectedSize(match.value);
        else if (formData.width && formData.height) setSelectedSize("custom");
        else setSelectedSize("cr80");

        let objectUrl;
        if (formData.front_image instanceof File) {
            objectUrl = URL.createObjectURL(formData.front_image);
            setPreviewFront(objectUrl);
        } else if (formData.front_image_url) {
            setPreviewFront(formData.front_image_url);
        } else {
            setPreviewFront("");
        }

        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [formData.front_image, formData.front_image_url]);

    useEffect(() => {
        let objectUrl;
        if (formData.back_image instanceof File) {
            objectUrl = URL.createObjectURL(formData.back_image);
            setPreviewBack(objectUrl);
        } else if (formData.back_image_url) {
            setPreviewBack(formData.back_image_url);
        } else {
            setPreviewBack("");
        }

        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [formData.back_image, formData.back_image_url]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditing ? "Edit Template" : "Create Template"}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    value={formData.name}
                    onChange={(e) => onChange("name", e.target.value)}
                    placeholder="Template Name"
                    className="w-full border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />

                <textarea
                    value={formData.description || ""}
                    onChange={(e) => onChange("description", e.target.value)}
                    placeholder="Description (optional)"
                    className="w-full border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={3}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-slate-600 mb-2">Front Image (required)</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => onFileChange("front_image", e.target.files[0])}
                            className="w-full border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                        {formData.front_file_name && (
                            <p className="mt-2 text-sm text-slate-500">Selected: {formData.front_file_name}</p>
                        )}
                        {previewFront ? (
                            <img
                                src={previewFront}
                                alt="Front template preview"
                                className="mt-3 w-full h-48 object-contain rounded-lg border border-slate-200"
                            />
                        ) : null}
                    </div>

                    <div>
                        <label className="block text-sm text-slate-600 mb-2">Back Image (optional)</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => onFileChange("back_image", e.target.files[0])}
                            className="w-full border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                        {formData.back_file_name && (
                            <p className="mt-2 text-sm text-slate-500">Selected: {formData.back_file_name}</p>
                        )}
                        {previewBack ? (
                            <img
                                src={previewBack}
                                alt="Back template preview"
                                className="mt-3 w-full h-48 object-contain rounded-lg border border-slate-200"
                            />
                        ) : null}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-slate-600 mb-2">Card Size</label>
                        <select
                            value={selectedSize}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSelectedSize(val);
                                const opt = sizeOptions.find((s) => s.value === val);
                                if (opt) {
                                    onChange("width", opt.width);
                                    onChange("height", opt.height);
                                }
                            }}
                            className="w-full border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            {sizeOptions.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm text-slate-600 mb-2">Orientation</label>
                        <select
                            value={formData.orientation || "landscape"}
                            onChange={(e) => onChange("orientation", e.target.value)}
                            className="w-full border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            <option value="landscape">Landscape</option>
                            <option value="portrait">Portrait</option>
                        </select>
                    </div>
                </div>


                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border rounded-lg hover:bg-slate-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                        disabled={!formData.name || !formData.name.trim()}
                    >
                        {isEditing ? "Save Changes" : "Save Template"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
