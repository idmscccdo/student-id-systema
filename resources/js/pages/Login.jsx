// pages/Login.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../contexts/AuthContext";
import Input from "../components/Input";
import Button from "../components/Button";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Login() {
    const navigate = useNavigate();
    const auth = useAuth();
    
    useEffect(() => {
        if (auth.isAuthenticated) {
            navigate("/dashboard", { replace: true });
        }
    }, [auth.isAuthenticated, navigate]);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Load saved credentials if "Remember Me" was checked
    useEffect(() => {
        const savedEmail = localStorage.getItem("rememberedEmail");
        const savedPassword = localStorage.getItem("rememberedPassword");
        const remember = localStorage.getItem("rememberMe") === "true";
        
        if (remember && savedEmail) {
            setEmail(savedEmail);
            setPassword(savedPassword || "");
            setRememberMe(true);
        }
    }, []);

    // Get CSRF token first (required for Laravel)
    const getCsrfToken = async () => {
        await fetch('/sanctum/csrf-cookie', {
            method: 'GET',
            credentials: 'include',
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);
        
        try {
            await getCsrfToken();
            
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'include',
                body: JSON.stringify({ email, password }),
            });
            
            const data = await response.json();
            
            if (response.ok && data.success) {
                if (rememberMe) {
                    localStorage.setItem("rememberedEmail", email);
                    localStorage.setItem("rememberedPassword", password);
                    localStorage.setItem("rememberMe", "true");
                } else {
                    localStorage.removeItem("rememberedEmail");
                    localStorage.removeItem("rememberedPassword");
                    localStorage.removeItem("rememberMe");
                }
                
                auth.login(data.user);
                navigate("/dashboard");
            } else {
                setError(data.message || "Invalid credentials");
            }
        } catch (err) {
            console.error("Login error:", err);
            setError("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                duration: 0.5,
                staggerChildren: 0.1,
            },
        },
    };

    const leftSideVariants = {
        hidden: { opacity: 0, x: -50 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.6, ease: "easeOut" },
        },
    };

    const rightSideVariants = {
        hidden: { opacity: 0, x: 50 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.6, ease: "easeOut", delay: 0.2 },
        },
    };

    const formVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, ease: "easeOut", delay: 0.3 },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.4 },
        },
    };

    const buttonVariants = {
        hover: { scale: 1.02 },
        tap: { scale: 0.98 },
    };

    return (
        <div className="min-h-screen flex bg-white">
            {isLoading && (
                <LoadingSpinner
                    overlay
                    size="lg"
                    text="Logging in, please wait..."
                />
            )}

            {/* Left Side */}
            <motion.div
                variants={leftSideVariants}
                initial="hidden"
                animate="visible"
                className="hidden lg:flex flex-1 bg-white items-center justify-center p-16 border-r border-slate-200"
            >
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="max-w-lg"
                >
                    <motion.h1 variants={itemVariants} className="text-5xl font-bold leading-tight text-slate-800">
                        Student ID
                        <br />
                        Management System
                    </motion.h1>
                    <motion.p variants={itemVariants} className="mt-6 text-lg text-slate-600">
                        Capture student photos, collect signatures,
                        manage records, and generate professional
                        identification cards from one centralized
                        platform.
                    </motion.p>
                    <motion.div variants={itemVariants} className="mt-10 space-y-3 text-slate-700">
                        <div className="flex items-center gap-3">
                            <span className="text-green-600 font-bold">✓</span>
                            <span>Photo Capture</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-green-600 font-bold">✓</span>
                            <span>Signature Capture</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-green-600 font-bold">✓</span>
                            <span>ID Generation</span>
                        </div>
                    </motion.div>
                </motion.div>
            </motion.div>

            {/* Right Side Login */}
            <motion.div
                variants={rightSideVariants}
                initial="hidden"
                animate="visible"
                className="flex-1 flex items-center justify-center bg-white px-6"
            >
                <motion.div
                    variants={formVariants}
                    initial="hidden"
                    animate="visible"
                    className="w-full max-w-md"
                >
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-10">
                        <motion.div variants={itemVariants} className="text-center mb-8">
                            <h2 className="text-4xl font-bold text-slate-800">Welcome Back</h2>
                            <p className="mt-2 text-slate-500">Login to continue</p>
                        </motion.div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
                            >
                                <p className="text-sm text-red-600 text-center">{error}</p>
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <motion.div variants={itemVariants}>
                                <Input
                                    label="Email Address"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </motion.div>
                            
                            <motion.div variants={itemVariants}>
                                <Input
                                    label="Password"
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </motion.div>

                            <motion.div variants={itemVariants} className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="w-4 h-4 text-green-600 rounded border-slate-300 focus:ring-green-500"
                                    />
                                    <span className="text-sm text-slate-600">Remember Me</span>
                                </label>
                                
                                <a 
                                    href="/forgot-password" 
                                    className="text-sm text-green-600 hover:text-green-700 hover:underline"
                                >
                                    Forgot Password?
                                </a>
                            </motion.div>

                            <motion.div variants={itemVariants} className="pt-2">
                                <motion.div
                                    variants={buttonVariants}
                                    whileHover="hover"
                                    whileTap="tap"
                                >
                                    <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
                                        Login
                                    </Button>
                                </motion.div>
                            </motion.div>
                        </form>

                        <motion.div variants={itemVariants} className="mt-8 text-center">
                            <p className="text-sm text-slate-500">Student ID Management System</p>
                        </motion.div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}