import React, { useState } from "react";
import { FiGrid, FiList, FiSearch, FiCheck, FiImage, FiLoader, FiChevronLeft, FiChevronRight, FiInfo } from "react-icons/fi";

export default function SelectTemplates({ 
    availableTemplates = [], 
    templatesLoading = false, 
    onClose = () => {}, 
    onSelect = () => {},
    defaultTemplateId = null // Add this prop to pass the default template ID
}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedId, setSelectedId] = useState(null);
    const [viewMode, setViewMode] = useState("grid"); // grid or list
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 3;

    // Filter only active templates
    const activeTemplates = availableTemplates.filter(template => template.status === 'Active');

    const filteredTemplates = activeTemplates.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (template.description && template.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // Calculate pagination
    const totalPages = Math.ceil(filteredTemplates.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedTemplates = filteredTemplates.slice(startIndex, endIndex);

    const handleSelect = (templateId) => {
        setSelectedId(templateId);
        setTimeout(() => {
            onSelect(templateId);
        }, 300);
    };

    const handleSearch = (query) => {
        setSearchQuery(query);
        setCurrentPage(1); // Reset to first page on search
    };

    if (templatesLoading) {
        return (
            <div className="p-8 text-center">
                <div className="inline-block">
                    <FiLoader className="animate-spin text-emerald-500 mx-auto mb-4" size={40} />
                    <p className="text-slate-500">Loading templates...</p>
                </div>
            </div>
        );
    }

    if (activeTemplates.length === 0) {
        return (
            <div className="p-8 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiImage className="text-slate-400" size={32} />
                </div>
                <p className="text-slate-500">No active templates available</p>
                <p className="text-sm text-slate-400 mt-1">Please activate a template first</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header with Search and View Toggle */}
            <div className="mb-6">
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
                    {/* Search Bar */}
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search active templates..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                    </div>

                    {/* View Toggle Buttons */}
                    <div className="flex gap-2 bg-slate-100 rounded-lg p-1 w-fit">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-2 rounded-md transition ${
                                viewMode === "grid" 
                                    ? "bg-white text-emerald-600 shadow-sm" 
                                    : "text-slate-500 hover:text-slate-700"
                            }`}
                        >
                            <FiGrid size={18} />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-md transition ${
                                viewMode === "list" 
                                    ? "bg-white text-emerald-600 shadow-sm" 
                                    : "text-slate-500 hover:text-slate-700"
                            }`}
                        >
                            <FiList size={18} />
                        </button>
                    </div>
                </div>

                {/* Results Count */}
                <div className="mt-3 text-xs text-slate-400">
                    Showing {paginatedTemplates.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, filteredTemplates.length)} of {filteredTemplates.length} active templates
                    {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
                </div>
            </div>

            {/* Templates Grid/List */}
            {filteredTemplates.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-slate-500">No active templates match your search</p>
                    <button
                        onClick={() => handleSearch("")}
                        className="mt-2 text-sm text-emerald-600 hover:text-emerald-700"
                    >
                        Clear search
                    </button>
                </div>
            ) : (
                <>
                    <div className={`
                        ${viewMode === "grid" 
                            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" 
                            : "space-y-3"
                        }
                    `}>
                        {paginatedTemplates.map((template) => {
                            // Check if this template is the default
                            const isDefault = template.is_default || template.id === defaultTemplateId;
                            
                            return (
                            <button
                                type="button"
                                key={template.id}
                                onClick={() => handleSelect(template.id)}
                                className={`
                                    relative group transition-all duration-300 cursor-pointer text-left
                                    ${viewMode === "grid" 
                                        ? "border rounded-xl p-4 bg-white hover:shadow-lg hover:scale-[1.02]" 
                                        : "border rounded-lg p-3 bg-white hover:shadow-md w-full flex items-center gap-4"
                                    }
                                    ${selectedId === template.id 
                                        ? "border-emerald-500 ring-2 ring-emerald-200 bg-emerald-50" 
                                        : isDefault 
                                            ? "border-amber-400 bg-amber-50 hover:border-amber-500" 
                                            : "border-black hover:border-emerald-300"
                                    }
                                `}
                            >
                                {/* Selected Checkmark */}
                                {selectedId === template.id && (
                                    <div className="absolute top-3 right-3">
                                        <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                                            <FiCheck className="text-white" size={14} />
                                        </div>
                                    </div>
                                )}

                                {/* Default Badge */}
                                {isDefault && (
                                    <div className="absolute top-3 left-3 z-10">
                                        <div className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-xs font-medium">
                                            <FiInfo size={12} />
                                            <span>Default</span>
                                        </div>
                                    </div>
                                )}

                                {/* Template Preview */}
                                <div className={`
                                    ${viewMode === "grid" 
                                        ? "mb-3" 
                                        : "w-24 flex-shrink-0"
                                    }
                                `}>
                                    <div className={`
                                        bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg flex items-center justify-center
                                        ${viewMode === "grid" 
                                            ? "h-36" 
                                            : "h-16 w-24"
                                        }
                                        ${isDefault ? "ring-2 ring-amber-300" : ""}
                                    `}>
                                        {template.front_image_url ? (
                                            <img 
                                                src={template.front_image_url} 
                                                alt={template.name}
                                                className="w-full h-full object-contain rounded-lg"
                                            />
                                        ) : (
                                            <FiImage className="text-emerald-400" size={viewMode === "grid" ? 32 : 24} />
                                        )}
                                    </div>
                                </div>

                                {/* Template Info */}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-slate-800 truncate">
                                        {template.name}
                                    </h3>

                                    {/* Template Metadata */}
                                    <div className="flex flex-wrap items-center gap-2 mt-2">
                                        {template.width && template.height && (
                                            <span className="text-xs text-slate-400">
                                                {template.width} × {template.height}
                                            </span>
                                        )}
                                        {isDefault && (
                                            <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                                                Default Setup
                                            </span>
                                        )}
                                        <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                                            Active
                                        </span>
                                    </div>

                                    {/* Default Details - Show the default template info */}
                                    {isDefault && (
                                        <div className="mt-2 text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-200">
                                            <p className="font-medium">Default Template Setup</p>
                                            <p className="text-amber-500 mt-0.5">
                                                ID: {template.id} • {template.name}
                                            </p>
                                            {template.description && (
                                                <p className="text-amber-400 text-xs mt-0.5 truncate">
                                                    {template.description}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Hover Effect Indicator */}
                                <div className={`
                                    absolute inset-0 border-2 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity
                                    ${selectedId === template.id ? "opacity-0" : ""}
                                    ${isDefault ? "border-amber-400" : "border-emerald-400"}
                                `} />
                            </button>
                            );
                        })}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="mt-6 flex items-center justify-center gap-2">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className={`
                                    p-2 rounded-lg transition
                                    ${currentPage === 1 
                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }
                                `}
                                title="Previous page"
                            >
                                <FiChevronLeft size={18} />
                            </button>

                            {/* Page Numbers */}
                            <div className="flex gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`
                                            w-8 h-8 rounded-lg text-sm font-medium transition
                                            ${currentPage === page 
                                                ? "bg-emerald-600 text-white" 
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                            }
                                        `}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className={`
                                    p-2 rounded-lg transition
                                    ${currentPage === totalPages 
                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }
                                `}
                                title="Next page"
                            >
                                <FiChevronRight size={18} />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex justify-end gap-3 pt-4 border-t">
                <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                    Cancel
                </button>
                <button
                    onClick={() => selectedId && onSelect(selectedId)}
                    disabled={!selectedId}
                    className={`
                        px-4 py-2 text-sm rounded-lg transition font-medium
                        ${selectedId 
                            ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }
                    `}
                >
                    Select Template
                </button>
            </div>
        </div>
    );
}   