// components/Modal.jsx
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = "md",
    showCloseButton = true,
    closeOnOverlayClick = true,
    closeOnEscape = true,
    fullScreen = false,
}) {
    const sizes = {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl",
        xl: "max-w-4xl",
        full: "max-w-[90vw]",
    };

    useEffect(() => {
        const handleEsc = (e) => {
            if (closeOnEscape && e.key === "Escape" && isOpen) {
                onClose();
            }
        };
        
        window.addEventListener("keydown", handleEsc);
        
        if (isOpen) {
            document.body.style.overflow = "hidden";
        }
        
        return () => {
            window.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose, closeOnEscape]);

    const handleOverlayClick = (e) => {
        if (closeOnOverlayClick && e.target === e.currentTarget) {
            onClose();
        }
    };

    // Animation variants for overlay
    const overlayVariants = {
        hidden: { opacity: 0 },
        visible: { 
            opacity: 1,
            transition: { duration: 0.2 }
        },
        exit: { 
            opacity: 0,
            transition: { duration: 0.2 }
        }
    };

    // Animation variants for modal content
    const modalVariants = {
        hidden: { 
            opacity: 0,
            scale: 0.95,
            y: 30
        },
        visible: { 
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
                type: "spring",
                damping: 25,
                stiffness: 300,
                duration: 0.3
            }
        },
        exit: { 
            opacity: 0,
            scale: 0.95,
            y: 30,
            transition: {
                duration: 0.2
            }
        }
    };

    // Full screen modal variants
    const fullScreenVariants = {
        hidden: { 
            opacity: 0,
            scale: 0.98
        },
        visible: { 
            opacity: 1,
            scale: 1,
            transition: {
                type: "spring",
                damping: 20,
                stiffness: 250,
                duration: 0.3
            }
        },
        exit: { 
            opacity: 0,
            scale: 0.98,
            transition: {
                duration: 0.2
            }
        }
    };

    if (!isOpen) return null;

    // Full screen mode
    if (fullScreen) {
        return (
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        onClick={handleOverlayClick}
                        variants={overlayVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 pointer-events-auto"
                    >
                        <motion.div
                            onClick={(e) => e.stopPropagation()}
                            variants={fullScreenVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="w-full h-[calc(100vh-2rem)] max-w-[95vw] max-h-[95vh] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto relative z-50"
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white flex-shrink-0">
                                <motion.h2 
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="text-xl font-bold text-slate-800"
                                >
                                    {title}
                                </motion.h2>
                                {showCloseButton && (
                                    <motion.button 
                                        onClick={onClose} 
                                        whileHover={{ scale: 1.1, rotate: 90 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="p-2 rounded-lg hover:bg-slate-100 transition"
                                    >
                                        <FiX size={24} />
                                    </motion.button>
                                )}
                            </div>
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.15 }}
                                className="flex-1 px-6 py-4 overflow-hidden"
                            >
                                {children}
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        );
    }

    // Regular mode
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div 
                    onClick={handleOverlayClick}
                    variants={overlayVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                >
                    <motion.div
                        onClick={(e) => e.stopPropagation()}
                        variants={modalVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className={`${sizes[size]} w-full bg-white rounded-xl shadow-2xl overflow-hidden pointer-events-auto relative z-50`}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                            <motion.h2 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-xl font-bold text-slate-800"
                            >
                                {title}
                            </motion.h2>
                            {showCloseButton && (
                                <motion.button 
                                    onClick={onClose} 
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    className="p-1 rounded-lg hover:bg-slate-100 transition"
                                >
                                    <FiX size={20} />
                                </motion.button>
                            )}
                        </div>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.15 }}
                            className="px-6 py-4 max-h-[70vh] overflow-y-auto"
                        >
                            {children}
                        </motion.div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}