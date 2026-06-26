// pages/Students.jsx
import { useState, useEffect } from "react";
import { FiSearch, FiEye, FiEdit, FiUser, FiCreditCard } from "react-icons/fi";
import Pagination from "../components/Pagination";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import AddStudent from "./AddStudent";
import EditStudent from "./EditStudent";
import ViewStudent from "./ViewStudent";
import SelectTemplates from "./SelectTemplates";
import TemplateConfiguration from "./TemplateConfiguration";

export default function Students() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    
    // Add Student Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Edit Student Modal States
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedStudentForEdit, setSelectedStudentForEdit] = useState(null);

    // View Student Modal States
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedStudentForView, setSelectedStudentForView] = useState(null);

    // Template Selection States
    const [isTemplateSelectModalOpen, setIsTemplateSelectModalOpen] = useState(false);
    const [availableTemplates, setAvailableTemplates] = useState([]);
    const [templatesLoading, setTemplatesLoading] = useState(false);
    
    // Template Configuration State (student data for preview)
    const [selectedStudentData, setSelectedStudentData] = useState(null);
    const [isConfigurationModalOpen, setIsConfigurationModalOpen] = useState(false);
    const [selectedTemplateConfig, setSelectedTemplateConfig] = useState(null);

    // Fetch students from API
    useEffect(() => {
        fetchStudents();
    }, []);

    const getAvatarUrl = (student) => {
        // If student has a profile photo, use it
        if (student.profile_photo_url) {
            return student.profile_photo_url;
        }
        
        // Fallback to UI-Avatars with initials
        const name = student.first_name && student.last_name 
            ? `${student.first_name} ${student.last_name}`
            : "Student";
        const encodedName = encodeURIComponent(name);
        return `https://ui-avatars.com/api/?name=${encodedName}&background=10b981&color=fff&size=128`;
    };

    const fetchStudents = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/students', {
                headers: {
                    'Accept': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch students');
            }

            const result = await response.json();

            if (result.success) {
                setStudents(result.data.map((student) => {
                    const displayName = [
                        student.first_name,
                        student.middle_name ? (student.middle_name.charAt(0) + '.') : null,
                        student.last_name
                    ].filter(Boolean).join(' ');

                    return {
                        id: student.id,
                        studentId: student.id_number,
                        fullname: displayName,
                        course: student.course || 'N/A',
                        department: student.department || 'N/A',
                        email: student.email_address,
                        // Use profile photo if available, otherwise fallback to initials avatar
                        avatar: student.profile_photo_url || getAvatarUrl(student),
                        profile_photo_url: student.profile_photo_url || null,
                        first_name: student.first_name,
                        last_name: student.last_name,
                    };
                }));
            } else {
                setError('Failed to load students');
            }
        } catch (err) {
            console.error('Error fetching students:', err);
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Get unique courses for filter
    const courses = [...new Set(students.map(s => s.course).filter(Boolean))];
    const departments = [...new Set(students.map(s => s.department).filter(Boolean))];

    // Filter students
    const filteredStudents = students.filter(student => {
        const normalizedSearch = searchTerm.toLowerCase();
        const matchesSearch =
            normalizedSearch === "" ||
            student.studentId?.toLowerCase().includes(normalizedSearch) ||
            student.fullname?.toLowerCase().includes(normalizedSearch);

        const matchesCourse = selectedCourse === "" || student.course === selectedCourse;
        const matchesDepartment = selectedDepartment === "" || student.department === selectedDepartment;

        return matchesSearch && matchesCourse && matchesDepartment;
    });

    // Reverse the filtered students array so newest appears first
    const reversedFilteredStudents = [...filteredStudents].reverse();

    // Pagination
    const totalPages = Math.ceil(reversedFilteredStudents.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedStudents = reversedFilteredStudents.slice(startIndex, startIndex + itemsPerPage);

    const handleFilterChange = (setter, value) => {
        setter(value);
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedCourse("");
        setSelectedDepartment("");
        setCurrentPage(1);
    };

    // View Student Handler
    const handleViewStudent = async (studentId) => {
        try {
            const response = await fetch(`/api/students/${studentId}`, {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            
            if (result.success) {
                const student = result.data;
                const fullname = [student.first_name, student.middle_name, student.last_name]
                    .filter(Boolean)
                    .join(' ');
                
                setSelectedStudentForView({
                    id: student.id,
                    studentId: student.id_number,
                    fullname: fullname,
                    first_name: student.first_name,
                    middle_name: student.middle_name,
                    last_name: student.last_name,
                    birth_date: student.birth_date,
                    home_address: student.home_address,
                    course: student.course,
                    department: student.department,
                    email_address: student.email_address,
                    contact_number: student.contact_number,
                    emergency_contact_name: student.emergency_contact_name,
                    emergency_contact_number: student.emergency_contact_number,
                    emergency_contact_address: student.emergency_contact_address,
                    profile_photo_url: student.profile_photo_url,
                });
                setIsViewModalOpen(true);
            }
        } catch (error) {
            console.error('Error fetching student:', error);
        }
    };

    // Edit Student Handler
    const handleEditStudent = async (studentId) => {
        try {
            const response = await fetch(`/api/students/${studentId}`, {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            
            if (result.success) {
                setSelectedStudentForEdit(result.data);
                setIsEditModalOpen(true);
            }
        } catch (error) {
            console.error('Error fetching student:', error);
        }
    };

    // Fetch available templates
    const fetchTemplates = async () => {
        setTemplatesLoading(true);
        try {
            const response = await fetch('/api/templates', {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            if (result.success) {
                setAvailableTemplates(result.data);
            }
        } catch (error) {
            console.error('Error fetching templates:', error);
        } finally {
            setTemplatesLoading(false);
        }
    };

    // Handle Generate ID button click
    const handleGenerateID = async (studentId) => {
        console.log('Generate ID clicked for studentId=', studentId);
        // Fetch actual student details
        try {
            const response = await fetch(`/api/students/${studentId}`, {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            if (response.ok && result.success) {
                const student = result.data;
                const fullname = [student.first_name, student.middle_name, student.last_name]
                    .filter(Boolean)
                    .join(' ');
                let studentPhotoUrl = null;
                let studentSignatureUrl = null;
                let studentBarcodeUrl = null;

                try {
                    const mediaResponse = await fetch(`/api/students/${studentId}/media`, {
                        headers: { 'Accept': 'application/json' }
                    });
                    const mediaResult = await mediaResponse.json();
                    if (mediaResponse.ok && mediaResult.success) {
                        studentPhotoUrl = mediaResult.data.active_photo?.url || student.profile_photo_url || null;
                        studentSignatureUrl = mediaResult.data.active_signature?.url || null;
                        studentBarcodeUrl = mediaResult.data.active_barcode?.url || null;
                    }
                } catch (mediaError) {
                    console.warn('Could not fetch student media:', mediaError);
                }

                setSelectedStudentData({
                    fullname: fullname,
                    first_name: student.first_name,
                    middle_name: student.middle_name || '',
                    last_name: student.last_name,
                    id_number: student.id_number,
                    course: student.course || 'N/A',
                    department: student.department || 'N/A',
                    birth_date: student.birth_date ? new Date(student.birth_date).toLocaleDateString('en-US', {year: 'numeric', month: '2-digit', day: '2-digit'}) : 'N/A',
                    home_address: student.home_address || '',
                    contact_number: student.contact_number || '',
                    email_address: student.email_address || '',
                    emergency_contact_name: student.emergency_contact_name || '',
                    emergency_contact_number: student.emergency_contact_number || '',
                    emergency_contact_address: student.emergency_contact_address || '',
                    photo_url: studentPhotoUrl,
                    signature_url: studentSignatureUrl,
                    barcode_url: studentBarcodeUrl,
                    profile_photo_url: student.profile_photo_url,
                });
            }
        } catch (error) {
            console.error('Error fetching student details:', error);
            alert('Failed to fetch student details. See console for details.');
        }
        
        if (availableTemplates.length === 0) {
            await fetchTemplates();
        }
        setIsTemplateSelectModalOpen(true);
    };

    // Handle template selection from child component
    const handleSelectTemplate = async (templateId) => {
        console.log('Template selected:', templateId);
        try {
            const response = await fetch(`/api/templates/${templateId}`, {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            if (!response.ok) {
                console.warn('Template fetch failed with status', response.status, result);
                // fallback: try to find template in already-loaded `availableTemplates`
                const localTemplate = availableTemplates.find(t => t.id == templateId || String(t.id) === String(templateId));
                if (!localTemplate) {
                    console.error('Failed to load template and no local fallback found', response.status, result);
                    alert('Failed to load template: ' + (result.message || response.statusText));
                    return;
                }
                console.log('Using local template fallback for templateId=', templateId);
                // emulate API result
                var template = localTemplate;
            }
            else {
                if (!result.success) {
                    console.error('Template API returned unsuccessful', result);
                    alert('Failed to load template: ' + (result.message || 'Unknown error'));
                    return;
                }
                var template = result.data;
            }

            // try to fetch any per-student saved placements
            let saved = null;
            try {
                const sid = selectedStudentData?.id_number;
                if (sid) {
                    const savedRes = await fetch(`/api/student-templates/${encodeURIComponent(sid)}`, { headers: { 'Accept': 'application/json' } });
                    const savedJson = await savedRes.json();
                    if (savedRes.ok && savedJson.success) saved = savedJson.data;
                }
            } catch (err) {
                console.warn('Could not fetch saved student template', err);
            }

            setSelectedTemplateConfig({
                id: template.id,
                name: template.name,
                front_image_url: template.front_image_url,
                back_image_url: template.back_image_url,
                front_placeholders: saved?.front_placements || template.front_placeholders || [],
                back_placeholders: saved?.back_placements || template.back_placeholders || [],
                template_default_front: template.front_default_placements || [],
                template_default_back: template.back_default_placements || [],
                default_source_student_id: template.default_source_student_id || null,
                hasStudentSavedTemplate: Boolean(saved),
            });

            // close selection modal and open configuration
            setIsTemplateSelectModalOpen(false);
            setIsConfigurationModalOpen(true);
        } catch (error) {
            console.error('Error fetching template:', error);
        }
    };

    if (loading) {
        return (
            <div className="p-8">
                <LoadingSpinner overlay size="lg" text="Loading students..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                    <p className="text-red-600">{error}</p>
                    <button onClick={fetchStudents} className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 cursor-pointer">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex justify-end items-center mb-6">
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2 cursor-pointer"
                >
                    <FiUser size={18} />
                    Add New Student
                </button>
            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search by Student ID or Name..."
                                value={searchTerm}
                                onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>
                    <div className="w-full md:w-64">
                        <select
                            value={selectedCourse}
                            onChange={(e) => handleFilterChange(setSelectedCourse, e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white cursor-pointer"
                        >
                            <option value="">All Courses</option>
                            {courses.map((course) => (
                                <option key={course} value={course}>{course}</option>
                            ))}
                        </select>
                    </div>
                    <div className="w-full md:w-64">
                        <select
                            value={selectedDepartment}
                            onChange={(e) => handleFilterChange(setSelectedDepartment, e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white cursor-pointer"
                        >
                            <option value="">All Departments</option>
                            {departments.map((dept) => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>
                    {(searchTerm || selectedCourse || selectedDepartment) && (
                        <button onClick={clearFilters} className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
                            Clear Filters
                        </button>
                    )}
                </div>
                <div className="mt-3 text-sm text-slate-500">
                    Showing {filteredStudents.length} of {students.length} students
                </div>
            </div>

            {/* Students Table */}
            <div className="mt-6 bg-white border rounded-xl overflow-hidden">
                <table className="w-full">  
                    <thead className="bg-green-600">
                        <tr>
                            <th className="text-left p-4 w-16 text-white">#</th>
                            <th className="text-left p-4 text-white">ID Number</th>
                            <th className="text-left p-4 text-white">Student</th>
                            <th className="text-left p-4 text-white">Course & Year</th>
                            <th className="text-left p-4 text-white">Department</th>
                            <th className="text-center p-4 text-white">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedStudents.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="text-center py-12 text-slate-500">No students found</td>
                            </tr>
                        ) : (
                            paginatedStudents.map((student, index) => {
                                // Calculate the number starting from the last page
                                const globalIndex = (totalPages - currentPage) * itemsPerPage + (itemsPerPage - index);
                                return (
                                    <tr key={student.id} className="border-t hover:bg-slate-50">
                                        <td className="p-4 text-center font-medium text-slate-500">{globalIndex}</td>
                                        <td className="p-4 font-medium text-slate-800">{student.studentId}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <img 
                                                    src={student.avatar} 
                                                    alt={student.fullname} 
                                                    className="w-10 h-10 rounded-full object-cover border-2 border-green-100"
                                                    onError={(e) => {
                                                        // If image fails to load, fallback to initials avatar
                                                        const fallbackName = encodeURIComponent(
                                                            student.fullname || "Student"
                                                        );
                                                        e.target.src = `https://ui-avatars.com/api/?name=${fallbackName}&background=10b981&color=fff&size=128`;
                                                    }}
                                                />
                                                <div>
                                                    <p className="font-medium text-slate-800">{student.fullname}</p>
                                                    <p className="text-xs text-slate-500">{student.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-slate-700">{student.course}</td>
                                        <td className="p-4">
                                            <span className="text-green-600 font-semibold">{student.department}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => handleViewStudent(student.id)}
                                                    className="px-3 py-1 border rounded hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-colors cursor-pointer"
                                                    title="View Student"
                                                >
                                                    <FiEye size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleEditStudent(student.id)}
                                                    className="px-3 py-1 border rounded hover:bg-amber-50 hover:text-amber-600 hover:border-amber-300 transition-colors cursor-pointer"
                                                    title="Edit Student"
                                                >
                                                    <FiEdit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleGenerateID(student.id)}
                                                    className="px-3 py-1 border rounded hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-300 transition-colors cursor-pointer"
                                                    title="Generate ID"
                                                >
                                                    <FiCreditCard size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {filteredStudents.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    totalItems={filteredStudents.length}
                    itemsPerPage={itemsPerPage}
                />
            )}

            {/* Add Student Modal */}
            <AddStudent
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={(newStudent) => {
                    fetchStudents();
                    setIsAddModalOpen(false);
                }}
            />

            {/* Edit Student Modal */}
            <EditStudent
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedStudentForEdit(null);
                }}
                onSave={() => {
                    fetchStudents();
                    setIsEditModalOpen(false);
                    setSelectedStudentForEdit(null);
                }}
                student={selectedStudentForEdit}
            />

            {/* View Student Modal */}
            <ViewStudent
                isOpen={isViewModalOpen}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setSelectedStudentForView(null);
                }}
                student={selectedStudentForView}
                onGenerate={(id) => handleGenerateID(id)}
                loading={false}
            />

            {/* Template Configuration is handled inside SelectTemplates now */}

            {/* Template Configuration Modal */}
            <TemplateConfiguration
                isOpen={isConfigurationModalOpen}
                onClose={() => {
                    setIsConfigurationModalOpen(false);
                    setSelectedTemplateConfig(null);
                    setSelectedStudentData(null);
                }}
                onSave={async (configData) => {
                    try {
                        const res = await fetch('/api/student-templates', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                            body: JSON.stringify(configData),
                        });
                        const result = await res.json();
                        if (!res.ok || !result.success) throw new Error(result.message || 'Save failed');
                        alert('Template saved successfully');
                        // NOTE: intentionally do NOT close the modal here so the user can continue editing
                    } catch (err) {
                        console.error('Error saving template:', err);
                        alert('Failed to save template');
                    }
                }}
                onDefaultSourceStudentIdChange={(id) => {
                    setSelectedTemplateConfig((prev) => ({ ...prev, default_source_student_id: id }));
                }}
                initialImage={selectedTemplateConfig?.front_image_url}
                initialBackImage={selectedTemplateConfig?.back_image_url}
                initialPlacements={selectedTemplateConfig?.front_placeholders}
                initialBackPlacements={selectedTemplateConfig?.back_placeholders}
                templateId={selectedTemplateConfig?.id}
                templateName={selectedTemplateConfig?.name}
                defaultSourceStudentId={selectedTemplateConfig?.default_source_student_id}
                templateDefaultFront={selectedTemplateConfig?.template_default_front}
                templateDefaultBack={selectedTemplateConfig?.template_default_back}
                hasStudentSavedTemplate={selectedTemplateConfig?.hasStudentSavedTemplate}
                studentData={selectedStudentData}
            />

            {/* Template Selection Modal */}
            <Modal isOpen={isTemplateSelectModalOpen} onClose={() => setIsTemplateSelectModalOpen(false)} title="Select Template" size="lg">
                <SelectTemplates
                    availableTemplates={availableTemplates}
                    templatesLoading={templatesLoading}
                    onClose={() => setIsTemplateSelectModalOpen(false)}
                    onSelect={handleSelectTemplate}
                    studentData={selectedStudentData}
                />
            </Modal>
        </div>
    );
}