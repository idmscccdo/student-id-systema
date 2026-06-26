// pages/EditStudent.jsx
import { useState, useEffect } from "react";
import Modal from "../components/Modal";

export default function EditStudent({ isOpen, onClose, onSave, student }) {
    const [formData, setFormData] = useState({
        id_number: '',
        first_name: '',
        middle_name: '',
        last_name: '',
        birth_date: '',
        home_address: '',
        contact_number: '',
        email_address: '',
        emergency_contact_name: '',
        emergency_contact_number: '',
        emergency_contact_address: '',
        course: '',
        department: ''
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const departments = [
        'College of Education',
        'College of Arts & Sciences',
        'College of Business and Management'
    ];

    // Populate form when student data is provided
    useEffect(() => {
        if (student) {
            setFormData({
                id_number: student.id_number || student.studentId || '',
                first_name: student.first_name || '',
                middle_name: student.middle_name || '',
                last_name: student.last_name || '',
                birth_date: student.birth_date || '',
                home_address: student.home_address || '',
                contact_number: student.contact_number || '',
                email_address: student.email_address || '',
                emergency_contact_name: student.emergency_contact_name || '',
                emergency_contact_number: student.emergency_contact_number || '',
                emergency_contact_address: student.emergency_contact_address || '',
                course: student.course || '',
                department: student.department || student.year_level || ''
            });
        }
    }, [student]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.id_number) newErrors.id_number = 'Student ID is required';
        if (!formData.first_name) newErrors.first_name = 'First name is required';
        if (!formData.last_name) newErrors.last_name = 'Last name is required';
        if (!formData.birth_date) newErrors.birth_date = 'Birth date is required';
        if (!formData.home_address) newErrors.home_address = 'Home address is required';
        if (!formData.contact_number) newErrors.contact_number = 'Contact number is required';
        if (!formData.email_address) newErrors.email_address = 'Email address is required';
        if (!formData.department) newErrors.department = 'Department is required';
        if (!formData.emergency_contact_name) newErrors.emergency_contact_name = 'Emergency contact name is required';
        if (!formData.emergency_contact_number) newErrors.emergency_contact_number = 'Emergency contact number is required';
        
        if (formData.email_address && !/\S+@\S+\.\S+/.test(formData.email_address)) {
            newErrors.email_address = 'Please enter a valid email address';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        setIsSubmitting(true);
        
        try {
            const response = await fetch(`/api/students/${student?.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                if (onSave) onSave(result.data);
                onClose();
                resetForm();
            } else {
                alert(result.message || 'Failed to update student');
            }
        } catch (error) {
            console.error('Error updating student:', error);
            alert('Network error. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            id_number: '',
            first_name: '',
            middle_name: '',
            last_name: '',
            birth_date: '',
            home_address: '',
            contact_number: '',
            email_address: '',
            emergency_contact_name: '',
            emergency_contact_number: '',
            emergency_contact_address: '',
            course: '',
            department: ''
        });
        setErrors({});
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Edit Student"
            size="xl"
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* CONTAINER 1: PERSONAL INFORMATION */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                        <h3 className="text-slate-700 font-semibold">
                            PERSONAL INFORMATION
                        </h3>
                    </div>
                    <div className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Student ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="id_number"
                                    value={formData.id_number}
                                    onChange={handleChange}
                                    placeholder="e.g., 2024-001"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.id_number ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.id_number && (
                                    <p className="mt-1 text-xs text-red-500">{errors.id_number}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    First Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    placeholder="First name"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.first_name ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.first_name && (
                                    <p className="mt-1 text-xs text-red-500">{errors.first_name}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Middle Name
                                </label>
                                <input
                                    type="text"
                                    name="middle_name"
                                    value={formData.middle_name}
                                    onChange={handleChange}
                                    placeholder="Middle name (optional)"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Last Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    placeholder="Last name"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.last_name ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.last_name && (
                                    <p className="mt-1 text-xs text-red-500">{errors.last_name}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Birth Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="birth_date"
                                    value={formData.birth_date}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.birth_date ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.birth_date && (
                                    <p className="mt-1 text-xs text-red-500">{errors.birth_date}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Course
                                </label>
                                <input
                                    type="text"
                                    name="course"
                                    value={formData.course}
                                    onChange={handleChange}
                                    placeholder="e.g., BS Information Technology"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Department <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        errors.department ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                                {errors.department && (
                                    <p className="mt-1 text-xs text-red-500">{errors.department}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* CONTAINER 2: CONTACT INFORMATION */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                        <h3 className="text-slate-700 font-semibold">
                            CONTACT INFORMATION
                        </h3>
                    </div>
                    <div className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Home Address <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    name="home_address"
                                    value={formData.home_address}
                                    onChange={handleChange}
                                    placeholder="Complete home address"
                                    rows="2"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                                        errors.home_address ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.home_address && (
                                    <p className="mt-1 text-xs text-red-500">{errors.home_address}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Contact Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    name="contact_number"
                                    value={formData.contact_number}
                                    onChange={handleChange}
                                    placeholder="e.g., 09123456789"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                                        errors.contact_number ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.contact_number && (
                                    <p className="mt-1 text-xs text-red-500">{errors.contact_number}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    name="email_address"
                                    value={formData.email_address}
                                    onChange={handleChange}
                                    placeholder="student@example.com"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                                        errors.email_address ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.email_address && (
                                    <p className="mt-1 text-xs text-red-500">{errors.email_address}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* CONTAINER 3: EMERGENCY CONTACT */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                        <h3 className="text-slate-700 font-semibold">
                            EMERGENCY CONTACT
                        </h3>
                    </div>
                    <div className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Contact Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="emergency_contact_name"
                                    value={formData.emergency_contact_name}
                                    onChange={handleChange}
                                    placeholder="Full name of emergency contact"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${
                                        errors.emergency_contact_name ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.emergency_contact_name && (
                                    <p className="mt-1 text-xs text-red-500">{errors.emergency_contact_name}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Contact Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    name="emergency_contact_number"
                                    value={formData.emergency_contact_number}
                                    onChange={handleChange}
                                    placeholder="e.g., 09123456789"
                                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${
                                        errors.emergency_contact_number ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                />
                                {errors.emergency_contact_number && (
                                    <p className="mt-1 text-xs text-red-500">{errors.emergency_contact_number}</p>
                                )}
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Contact Address
                                </label>
                                <textarea
                                    name="emergency_contact_address"
                                    value={formData.emergency_contact_address}
                                    onChange={handleChange}
                                    placeholder="Address of emergency contact"
                                    rows="2"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* BUTTONS */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                    >
                        {isSubmitting ? 'Updating...' : 'Update Student'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}