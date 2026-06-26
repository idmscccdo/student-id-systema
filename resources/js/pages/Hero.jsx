import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Hero() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleGetStarted = () => {
        setLoading(true);
        setTimeout(() => {
            navigate("/login");
        }, 1500);
    };

    // Animation variants for container
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                duration: 0.6,
                staggerChildren: 0.15,
            },
        },
    };

    // Animation variants for items
    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, ease: "easeOut" },
        },
    };

    // Beat animation for button
    const beatVariants = {
        initial: { scale: 1 },
        animate: {
            scale: [1, 1.05, 1, 1.05, 1],
            transition: {
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
                ease: "easeInOut",
            },
        },
        hover: {
            scale: 1.1,
            transition: { duration: 0.2 },
        },
        tap: {
            scale: 0.95,
            transition: { duration: 0.1 },
        },
    };

    return (
        <section className="relative min-h-screen bg-slate-50 flex items-center justify-center">
            {loading && (
                <LoadingSpinner
                    overlay
                    size="lg"
                    text="Loading Login Page..."
                />
            )}

            <motion.div
                className="max-w-4xl mx-auto px-6 text-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.span
                    variants={itemVariants}
                    className="inline-block bg-yellow-100 text-slate-700 px-4 py-2 rounded-full text-sm font-medium"
                >
                    Student ID Management System
                </motion.span>

                <motion.h1
                    variants={itemVariants}
                    className="text-5xl md:text-6xl font-bold text-slate-900 mt-6 leading-tight"
                >
                    Capture Student Photos,
                    <br />
                    Signatures & Generate IDs
                </motion.h1>

                <motion.p
                    variants={itemVariants}
                    className="text-slate-600 text-lg mt-6 max-w-2xl mx-auto"
                >
                    A centralized platform for managing student information,
                    capturing signatures, storing records, and generating
                    professional ID cards.
                </motion.p>

                <motion.div
                    variants={itemVariants}
                    className="mt-8 flex justify-center gap-4"
                >
                    <motion.button
                        onClick={handleGetStarted}
                        variants={beatVariants}
                        initial="initial"
                        animate="animate"
                        whileHover="hover"
                        whileTap="tap"
                        className="bg-green-600 text-white px-6 py-3 rounded-lg transition hover:bg-green-700 cursor-pointer"
                    >
                        Get Started
                    </motion.button>
                </motion.div>
            </motion.div>
        </section>
    );
}