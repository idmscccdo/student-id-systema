import { useState, useEffect } from "react";
import { FiCamera, FiPenTool, FiBarChart2 } from "react-icons/fi";
import Modal from "../components/Modal";
import LoadingSpinner from "../components/LoadingSpinner";
import SignaturePad from "./SignaturePad";
import Barcode from "./Barcode";
import Camera from "./Camera";

export default function ViewStudent({ isOpen, onClose, student, loading, onGenerate }) {
    const [capturedImage, setCapturedImage] = useState(null);
    const [capturedSignature, setCapturedSignature] = useState(null);
    const [capturedBarcode, setCapturedBarcode] = useState(null);
    
    // Signature Pad Modal State
    const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
    
    // Barcode Modal State
    const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
    
    // Camera Modal State
    const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);

    // Helper function to format date as "Month Day, Year"
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        
        try {
            // Extract only the date part (YYYY-MM-DD) if it includes time
            const datePart = dateString.split('T')[0];
            const [year, month, day] = datePart.split('-');
            
            // Month names array
            const monthNames = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];
            
            // Format as "Month Day, Year"
            const monthName = monthNames[parseInt(month) - 1];
            const dayNum = parseInt(day);
            const yearNum = parseInt(year);
            
            return `${monthName} ${dayNum}, ${yearNum}`;
        } catch (error) {
            console.error('Error formatting date:', error);
            return dateString;
        }
    };

    // Fetch existing media when modal opens
    useEffect(() => {
        const fetchMedia = async () => {
            if (!isOpen || !student) {
                setCapturedImage(null);
                setCapturedSignature(null);
                setCapturedBarcode(null);
                return;
            }

            try {
                const res = await fetch(`/api/students/${student.id}/media`, { headers: { Accept: 'application/json' } });
                if (!res.ok) return;
                const data = await res.json();
                if (!data.success) return;

                const media = data.data;
                console.log('Fetched student media:', media);
                setCapturedImage(media.active_photo?.url || null);
                setCapturedSignature(media.active_signature?.url || null);
                setCapturedBarcode(media.active_barcode?.url || null);
            } catch (err) {
                console.error('Failed to fetch media for student', err);
                setCapturedImage(null);
                setCapturedSignature(null);
                setCapturedBarcode(null);
            }
        };

        fetchMedia();
    }, [isOpen, student]);

    // Open camera modal
    const openCamera = () => {
        setIsCameraModalOpen(true);
    };

    // Save photo from camera
    const savePhoto = (photoDataURL) => {
        console.log('savePhoto called with:', photoDataURL);
        let url = photoDataURL?.url || photoDataURL;
        setCapturedImage(url);
        alert("Photo saved to student record!");
    };

    // Open signature pad modal
    const openSignaturePad = () => {
        setIsSignatureModalOpen(true);
    };

    // Save signature from pad
    const saveSignature = (signatureDataURL) => {
        console.log('saveSignature called with:', signatureDataURL);
        const url = signatureDataURL?.url || signatureDataURL;
        setCapturedSignature(url);
        alert("Signature saved!");
    };

    // Open barcode modal
    const openBarcodePad = () => {
        setIsBarcodeModalOpen(true);
    };

    // Save barcode
    const saveBarcode = (barcodeDataURL) => {
        console.log('saveBarcode called with:', barcodeDataURL);
        setCapturedBarcode(barcodeDataURL);
        alert("Barcode saved to student record!");
    };

    if (loading) {
        return (
            <Modal isOpen={isOpen} onClose={onClose} size="xl" title={
                <div className="relative inline-flex items-center">
                    <span>Student Details</span>
                    <button
                        onClick={() => {
                            if (onGenerate) {
                                onGenerate(student.id);
                            } else {
                                window.open(`/api/students/${student.id}/id-card`, '_blank');
                            }
                        }}
                        className="ml-3 px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 transition"
                    >
                        Generate ID
                    </button>
                </div>
            }>
                <div className="flex justify-center items-center py-12">
                    <LoadingSpinner size="lg" text="Loading student details..." />
                </div>
            </Modal>
        );
    }

    if (!student) {
        return (
            <Modal isOpen={isOpen} onClose={onClose} title="Student Details" size="xl">
                <div className="text-center py-12 text-slate-500">
                    No student data available
                </div>
            </Modal>
        );
    }

    return (
        <>
            <Modal isOpen={isOpen} onClose={onClose} title="Student Details" size="xl">
                {/* STUDENT DETAILS SECTION */}
                <div className="space-y-5">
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
                                    <label className="block text-sm font-medium text-slate-500">
                                        Student ID
                                    </label>
                                    <p className="mt-1 text-slate-800 font-medium">
                                        {student.studentId}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Full Name
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.fullname}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        First Name
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.first_name}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Middle Name
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.middle_name || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Last Name
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.last_name}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Birth Date
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {formatDate(student.birth_date)}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Course
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.course}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Department
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.department}
                                    </p>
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
                                    <label className="block text-sm font-medium text-slate-500">
                                        Home Address
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.home_address}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Contact Number
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.contact_number}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Email Address
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.email_address}
                                    </p>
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
                                    <label className="block text-sm font-medium text-slate-500">
                                        Contact Name
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.emergency_contact_name}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500">
                                        Contact Number
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.emergency_contact_number}
                                    </p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-500">
                                        Contact Address
                                    </label>
                                    <p className="mt-1 text-slate-800">
                                        {student.emergency_contact_address || 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* HORIZONTAL LAYOUT FOR PHOTO, SIGNATURE, BARCODE */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {/* CONTAINER 4: STUDENT PHOTO */}
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition">
                            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                                <h3 className="text-slate-700 font-semibold flex items-center gap-2 justify-center">
                                    <FiCamera size={16} />
                                    STUDENT PHOTO
                                </h3>
                            </div>
                            <div className="p-4">
                                <div className="bg-slate-50 rounded-lg aspect-square flex flex-col items-center justify-center border-2 border-dashed border-slate-300">
                                    {capturedImage ? (
                                        <img 
                                            src={capturedImage} 
                                            alt="Captured" 
                                            className="w-full h-full object-cover rounded-lg"
                                            onError={(e) => { console.error('Image load error (photo):', e.target.src); e.target.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="text-center">
                                            <FiCamera size={48} className="text-slate-400 mb-3" />
                                            <p className="text-slate-400 text-sm">No photo</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="px-4 pb-4">
                                <button
                                    onClick={openCamera}
                                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                                >
                                    Take Photo
                                </button>
                            </div>
                        </div>

                        {/* CONTAINER 5: SIGNATURE */}
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition">
                            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                                <h3 className="text-slate-700 font-semibold flex items-center gap-2 justify-center">
                                    <FiPenTool size={16} />
                                    SIGNATURE
                                </h3>
                            </div>
                            <div className="p-4">
                                <div className="bg-slate-50 rounded-lg aspect-square flex flex-col items-center justify-center border-2 border-dashed border-slate-300">
                                    {capturedSignature ? (
                                        <img 
                                            src={capturedSignature} 
                                            alt="Signature" 
                                            className="max-h-full object-contain p-2"
                                            onError={(e) => { console.error('Image load error (signature):', e.target.src); e.target.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="text-center">
                                            <FiPenTool size={48} className="text-slate-400 mb-3" />
                                            <p className="text-slate-400 text-sm">No signature</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="px-4 pb-4">
                                <button
                                    onClick={openSignaturePad}
                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                                >
                                    Add Signature
                                </button>
                            </div>
                        </div>

                        {/* CONTAINER 6: BARCODE */}
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition">
                            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                                <h3 className="text-slate-700 font-semibold flex items-center gap-2 justify-center">
                                    <FiBarChart2 size={16} />
                                    BARCODE
                                </h3>
                            </div>
                            <div className="p-4">
                                <div className="bg-slate-50 rounded-lg aspect-square flex flex-col items-center justify-center border-2 border-dashed border-slate-300">
                                    {capturedBarcode ? (
                                        <img 
                                            src={capturedBarcode} 
                                            alt="Barcode" 
                                            className="max-w-full max-h-full object-contain p-2"
                                            onError={(e) => { console.error('Image load error (barcode):', e.target.src); e.target.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="text-center">
                                            <FiBarChart2 size={48} className="text-slate-400 mb-3" />
                                            <p className="text-slate-400 text-sm">No barcode</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="px-4 pb-4">
                                <button
                                    onClick={openBarcodePad}
                                    className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium"
                                >
                                    Generate
                                </button>
                            </div>

                            
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Camera Modal */}
            <Camera
                isOpen={isCameraModalOpen}
                onClose={() => setIsCameraModalOpen(false)}
                onSave={savePhoto}
                existingPhoto={capturedImage}
                studentName={student.fullname}
                studentDBId={student.id}
            />

            {/* Signature Pad Modal */}
            <SignaturePad
                isOpen={isSignatureModalOpen}
                onClose={() => setIsSignatureModalOpen(false)}
                onSave={saveSignature}
                existingSignature={capturedSignature}
                studentDBId={student.id}
            />

            {/* Barcode Modal */}
            <Barcode
                isOpen={isBarcodeModalOpen}
                onClose={() => setIsBarcodeModalOpen(false)}
                onSave={saveBarcode}
                studentId={student.studentId}
                studentDBId={student.id}
                existingBarcode={capturedBarcode}
            />
        </>
    );
}