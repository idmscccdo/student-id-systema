import { useEffect, useMemo, useState } from "react";
import { FiPlus, FiEye, FiEdit, FiTrash2, FiSearch, FiImage, FiCheck, FiStar, FiPower } from "react-icons/fi";
import AddTemplate from "./AddTemplate";
import EditTemplate from "./EditTemplate";
import Pagination from "../components/Pagination";

const initialTemplates = [];
const statuses = ["", "Active", "Inactive"];
const ITEMS_PER_PAGE = 10;

export default function Templates() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");
    const [templates, setTemplates] = useState(initialTemplates);
    const [showModal, setShowModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [isProcessing, setIsProcessing] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        name: "",
        description: "",
        status: "Active",
        front_image: null,
        front_file_name: "",
        back_image: null,
        back_file_name: "",
        width: "85.6mm",
        height: "54mm",
        orientation: "landscape",
        is_default: false,
    });

    const handleFilterChange = (setter, value) => {
        setter(value);
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedStatus("");
        setCurrentPage(1);
    };

    const filteredTemplates = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        return templates.filter((template) => {
            const matchesSearch = 
                template.name.toLowerCase().includes(query) ||
                (template.status || "").toLowerCase().includes(query);
            
            const matchesStatus = 
                !selectedStatus || 
                template.status === selectedStatus;
            
            return matchesSearch && matchesStatus;
        });
    }, [searchTerm, templates, selectedStatus]);

    const totalPages = Math.ceil(filteredTemplates.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredTemplates.length);
    const currentTemplates = filteredTemplates.slice(startIndex, endIndex);

    const fetchTemplates = async () => {
        try {
            const res = await fetch('/api/templates', { headers: { Accept: 'application/json' } });
            const json = await res.json();
            if (res.ok && json.success) {
                const mapped = json.data.map((t) => ({
                    id: t.id,
                    name: t.name,
                    description: t.description,
                    status: t.status || 'Active',
                    is_active: t.is_active || t.status === 'Active',
                    front_image_url: t.front_image_url,
                    back_image_url: t.back_image_url,
                    placements: t.front_placeholders || [],
                    back_placements: t.back_placeholders || [],
                    created: t.created_at,
                    is_default: !!t.is_default,
                    width: t.width,
                    height: t.height,
                    orientation: t.orientation,
                }));
                setTemplates(mapped);
                setSelectedTemplate(mapped[0] || null);
            }
        } catch (err) {
            console.error('Failed to fetch templates', err);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const openCreateModal = () => {
        setIsEditing(false);
        setFormData({
            id: null,
            name: "",
            description: "",
            status: "Active",
            front_image: null,
            front_image_url: "",
            front_file_name: "",
            back_image: null,
            back_image_url: "",
            back_file_name: "",
            width: "85.6mm",
            height: "54mm",
            orientation: "landscape",
            is_default: false,
        });
        setShowModal(true);
    };

    const openEditModal = (template) => {
        setIsEditing(true);
        setFormData({
            id: template.id,
            name: template.name || "",
            description: template.description || "",
            status: template.status || 'Active',
            front_image: null,
            front_image_url: template.front_image_url || "",
            front_file_name: template.front_image_url ? template.front_image_url.split('/').pop() : '',
            back_image: null,
            back_image_url: template.back_image_url || "",
            back_file_name: template.back_image_url ? template.back_image_url.split('/').pop() : '',
            width: template.width || '85.6mm',
            height: template.height || '54mm',
            orientation: template.orientation || 'landscape',
            is_default: !!template.is_default,
        });
        setShowModal(true);
    };

    const closeModal = () => setShowModal(false);

    const deleteTemplate = async (templateId) => {
        const confirmed = window.confirm('Delete this template? This cannot be undone.');
        if (!confirmed) return;

        try {
            const res = await fetch(`/api/templates/${templateId}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                },
            });
            const json = await res.json();
            if (res.ok && json.success) {
                setTemplates(prevTemplates => prevTemplates.filter(t => t.id !== templateId));
                if (selectedTemplate?.id === templateId) setSelectedTemplate(null);
                const newTotalPages = Math.ceil((filteredTemplates.length - 1) / ITEMS_PER_PAGE);
                if (currentPage > newTotalPages && newTotalPages > 0) {
                    setCurrentPage(newTotalPages);
                }
            } else {
                alert(json.message || 'Failed to delete template');
            }
        } catch (err) {
            console.error('Delete failed', err);
            alert('Failed to delete template');
        }
    };

    // Toggle status function - updates database and UI
    const toggleStatus = async (template) => {
        const newStatus = template.status === "Active" ? "Inactive" : "Active";
        const action = newStatus === "Active" ? "activate" : "deactivate";
        const actionText = newStatus === "Active" ? "activate" : "deactivate";
        
        const confirmed = window.confirm(`Are you sure you want to ${actionText} this template?`);
        if (!confirmed) return;

        setIsProcessing(true);

        try {
            const res = await fetch(`/api/templates/${template.id}/${action}`, {
                method: 'PATCH',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
                }
            });
            
            const json = await res.json();
            
            if (res.ok && json.success) {
                // Update only the status in the local state
                setTemplates(prevTemplates => 
                    prevTemplates.map(t => 
                        t.id === template.id 
                            ? { 
                                ...t, 
                                status: newStatus,
                                is_active: newStatus === 'Active'
                              } 
                            : t
                    )
                );
                alert(`✅ Template ${actionText}d successfully!`);
            } else {
                alert(json.message || `Failed to ${actionText} template`);
            }
        } catch (err) {
            console.error('Status update failed', err);
            alert(`Failed to ${actionText} template`);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileChange = (field, file) => {
        if (!file) return;
        if (field === 'front_image') {
            setFormData((prev) => ({ ...prev, front_image: file, front_file_name: file.name }));
        } else if (field === 'back_image') {
            setFormData((prev) => ({ ...prev, back_image: file, back_file_name: file.name }));
        }
    };

    const saveTemplate = async (e) => {
        e.preventDefault();
        
        if (!formData.name || !formData.name.trim()) {
            alert('Template name is required');
            return;
        }

        if (!formData.front_image && !formData.front_image_url) {
            alert('Front image is required');
            return;
        }

        try {
            const payload = new FormData();
            
            payload.append('name', formData.name);
            payload.append('status', formData.status);
            
            if (formData.description) payload.append('description', formData.description);
            if (formData.width) payload.append('width', formData.width);
            if (formData.height) payload.append('height', formData.height);
            if (formData.orientation) payload.append('orientation', formData.orientation);
            payload.append('is_default', formData.is_default ? '1' : '0');
            
            if (formData.front_image) {
                payload.append('front_image', formData.front_image);
            }
            
            if (formData.back_image) {
                payload.append('back_image', formData.back_image);
            }

            let url = '/api/templates';
            if (isEditing && formData.id) {
                url = `/api/templates/${formData.id}`;
                payload.append('_method', 'PUT');
            }

            const res = await fetch(url, { 
                method: 'POST', 
                body: payload 
            });
            
            const json = await res.json();
            
            if (!res.ok || !json.success) {
                alert(json.message || 'Failed to save template');
                return;
            }

            if (!isEditing) {
                const newTemplate = {
                    id: json.data.id,
                    name: json.data.name,
                    description: json.data.description || '',
                    status: json.data.status || 'Active',
                    is_active: json.data.status === 'Active',
                    front_image_url: json.data.front_image_url,
                    back_image_url: json.data.back_image_url,
                    placements: json.data.front_placeholders || [],
                    back_placements: json.data.back_placeholders || [],
                    created: json.data.created_at,
                    is_default: !!json.data.is_default,
                    width: json.data.width,
                    height: json.data.height,
                    orientation: json.data.orientation,
                };
                setTemplates(prevTemplates => [newTemplate, ...prevTemplates]);
            } else {
                setTemplates(prevTemplates => 
                    prevTemplates.map(t => 
                        t.id === json.data.id 
                            ? {
                                ...t,
                                name: json.data.name,
                                description: json.data.description || '',
                                status: json.data.status || 'Active',
                                is_active: json.data.status === 'Active',
                                front_image_url: json.data.front_image_url,
                                back_image_url: json.data.back_image_url,
                                placements: json.data.front_placeholders || [],
                                back_placements: json.data.back_placeholders || [],
                                is_default: !!json.data.is_default,
                                width: json.data.width,
                                height: json.data.height,
                                orientation: json.data.orientation,
                            }
                            : t
                    )
                );
            }
            
            setShowModal(false);
            alert('Template saved successfully!');
            
        } catch (err) {
            console.error('Error saving template', err);
            alert('Error saving template: ' + err.message);
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="p-6">
            {/* Header with Add Template button on the right */}
            <div className="flex justify-end items-center mb-6">
                <button
                    onClick={openCreateModal}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm hover:shadow-md transition-all"
                >
                    <FiPlus size={18} />
                    Add Template
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search by Template Name or Status..."
                                value={searchTerm}
                                onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>
                    <div className="w-full md:w-48">
                        <select
                            value={selectedStatus}
                            onChange={(e) => handleFilterChange(setSelectedStatus, e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                        >
                            <option value="">All Status</option>
                            {statuses.filter(s => s).map((status) => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    {(searchTerm || selectedStatus) && (
                        <button onClick={clearFilters} className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-4">
                {currentTemplates.length === 0 ? (
                    <div className="bg-white border rounded-lg p-12 text-center text-slate-500">
                        <p>No templates found.</p>
                        {(searchTerm || selectedStatus) && (
                            <button
                                onClick={clearFilters}
                                className="mt-2 text-green-600 hover:text-green-700 text-sm"
                            >
                                Clear all filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {currentTemplates.map((template) => (
                                <div
                                    key={template.id}
                                    className="group relative bg-white rounded-xl border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-emerald-300 cursor-pointer"
                                >
                                    {/* Hover Border Effect */}
                                    <div className="absolute inset-0 border-2 border-emerald-400 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
                                    
                                    {/* Default Badge */}
                                    {template.is_default && (
                                        <div className="absolute top-3 left-3 z-10">
                                            <div className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-xs font-medium">
                                                <FiStar size={12} />
                                                <span>Default</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="relative bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
                                        <div className="text-center">
                                            {template.front_image_url ? (
                                                <img 
                                                    src={template.front_image_url} 
                                                    alt={template.name}
                                                    className="w-24 h-24 object-contain mx-auto rounded-lg"
                                                />
                                            ) : (
                                                <FiImage className="mx-auto text-slate-400 group-hover:text-emerald-600 transition-colors duration-300" size={48} />
                                            )}
                                            <p className="text-xs text-slate-500 mt-2">Template Preview</p>
                                        </div>

                                        {/* Status Badge - Only this changes */}
                                        <div className="absolute top-2 right-2">
                                            <span
                                                className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
                                                    template.status === "Active"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {template.status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-3">
                                        <div className="flex justify-between items-start gap-2">
                                            <h3 className="font-semibold text-slate-800 text-sm truncate flex-1 group-hover:text-emerald-600 transition-colors duration-300">
                                                {template.name}
                                            </h3>
                                            <span className="text-xs text-slate-400 whitespace-nowrap">
                                                {template.created
                                                    ? new Date(template.created).toLocaleDateString()
                                                    : "N/A"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-1.5 mt-3">
                                            <button
                                                onClick={() => openEditModal(template)}
                                                className="p-1.5 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 transition-all duration-200 group/btn cursor-pointer"
                                                title="Edit"
                                            >
                                                <FiEdit size={14} className="mx-auto transition-transform group-hover/btn:scale-110" />
                                            </button>

                                            <button
                                                onClick={() => toggleStatus(template)}
                                                disabled={isProcessing || template.is_default}
                                                className={`p-1.5 rounded-lg border transition-all duration-200 group/btn cursor-pointer ${
                                                    template.status === "Active"
                                                        ? "border-green-200 hover:border-green-400 hover:bg-green-50 text-green-600 hover:text-green-700"
                                                        : "border-red-200 hover:border-red-400 hover:bg-red-50 text-red-500 hover:text-red-600"
                                                } ${(isProcessing || template.is_default) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                title={template.is_default ? "Cannot deactivate default template" : (template.status === "Active" ? "Deactivate" : "Activate")}
                                            >
                                                <FiPower size={14} className="mx-auto transition-transform group-hover/btn:scale-110" />
                                            </button>

                                            <button
                                                onClick={() => deleteTemplate(template.id)}
                                                disabled={template.is_default}
                                                className={`p-1.5 rounded-lg border border-slate-200 hover:border-red-400 hover:bg-red-50 text-red-500 transition-all duration-200 group/btn cursor-pointer ${
                                                    template.is_default ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                                title={template.is_default ? "Cannot delete default template" : "Delete"}
                                            >
                                                <FiTrash2 size={14} className="mx-auto transition-transform group-hover/btn:scale-110" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {totalPages > 0 && (
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                                totalItems={filteredTemplates.length}
                                itemsPerPage={ITEMS_PER_PAGE}
                                itemName="templates"
                            />
                        )}
                    </>
                )}
            </div>

            <AddTemplate
                isOpen={!isEditing && showModal}
                onClose={closeModal}
                onSubmit={saveTemplate}
                isEditing={false}
                formData={formData}
                onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
                onFileChange={handleFileChange}
            />

            <EditTemplate
                isOpen={isEditing && showModal}
                onClose={closeModal}
                onSubmit={saveTemplate}
                isEditing={true}
                formData={formData}
                onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
                onFileChange={handleFileChange}
            />
        </div>
    );
}