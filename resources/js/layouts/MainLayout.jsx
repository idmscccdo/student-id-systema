import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";

import {
    FiHome,
    FiUsers,
    FiCamera,
    FiSettings,
    FiLogOut,
} from "react-icons/fi";

export default function MainLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const auth = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);
    const [navigatingTo, setNavigatingTo] = useState("");

    const menuItems = [
        {
            id: "dashboard",
            name: "DASHBOARD",
            path: "/dashboard",
            icon: <FiHome size={22} />,
        },
        {
            id: "students",
            name: "STUDENTS",
            path: "/dashboard/students",
            icon: <FiUsers size={22} />,
        },
        {
            id: "templates",
            name: "TEMPLATES",
            path: "/dashboard/templates",
            icon: <FiCamera size={22} />,
        },
        {
            id: "settings",
            name: "SETTINGS",
            path: "/dashboard/settings",
            icon: <FiSettings size={22} />,
        },
    ];

    // Get current page title based on pathname
    const getCurrentPageTitle = () => {
        const currentItem = menuItems.find(item => item.path === location.pathname);
        return currentItem ? currentItem.name : "DASHBOARD";
    };

    // Handle navigation with loading
    const handleNavigation = (path, pageName) => {
        if (location.pathname === path) return;
        
        setIsNavigating(true);
        setNavigatingTo(pageName);
        
        setTimeout(() => {
            navigate(path);
            setIsNavigating(false);
        }, 500);
    };

    // Handle logout with loading
    const handleLogout = () => {
        setIsLoggingOut(true);
        
        setTimeout(() => {
            auth.logout();
            localStorage.removeItem("token");
            localStorage.removeItem("rememberedEmail");
            localStorage.removeItem("rememberedPassword");
            localStorage.removeItem("rememberMe");
            
            navigate("/login", { replace: true });
            setIsLoggingOut(false);
        }, 800);
    };

    const currentPageName = getCurrentPageTitle();

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50">

            {/* Loading Spinner for Logout */}
            {isLoggingOut && (
                <LoadingSpinner
                    overlay
                    size="lg"
                    text="Logging out, please wait..."
                />
            )}

            {/* Loading Spinner for Navigation */}
            {isNavigating && (
                <LoadingSpinner
                    overlay
                    size="lg"
                    text={`Loading ${navigatingTo}...`}
                />
            )}

            {/* Sidebar - Fixed / Sticky */}
            <aside
                className={`
                   ${collapsed ? "w-24" : "w-60"}
                    bg-gradient-to-b from-green-700 to-green-800
                    text-white
                    flex
                    flex-col
                    transition-all
                    duration-300
                    shadow-lg
                    flex-shrink-0
                    h-full
                    overflow-y-auto
                `}
            >

                {/* Logo Area with Page Title - Only show when expanded */}
                {!collapsed && (
                    <div className="p-5 border-b border-green-500/50 flex-shrink-0">
                        <div className="flex items-center justify-between">
                            <div className="flex-1 text-center">
                                <h2 className="font-bold text-xl tracking-wider text-yellow-300">
                                    {currentPageName}
                                </h2>
                                <div className="w-12 h-0.5 bg-yellow-300/50 mx-auto mt-2"></div>
                            </div>
                            <button
                                onClick={() => setCollapsed(!collapsed)}
                                className="p-2 rounded-lg hover:bg-green-600/50 transition text-yellow-300 hover:text-yellow-200 flex-shrink-0 ml-2"
                            >
                                ☰
                            </button>
                        </div>
                    </div>
                )}

                {/* Show only collapse button when collapsed */}
                {collapsed && (
                    <div className="p-5 border-b border-green-500/50 flex-shrink-0">
                        <div className="flex justify-center">
                            <button
                                onClick={() => setCollapsed(!collapsed)}
                                className="p-2 rounded-lg hover:bg-green-600/50 transition text-yellow-300 hover:text-yellow-200"
                            >
                                ☰
                            </button>
                        </div>
                    </div>
                )}

                {/* Navigation - Scrollable if needed */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => {
                        const active = location.pathname === item.path;

                        return (
                            <button
                                key={item.id}
                                onClick={() => handleNavigation(item.path, item.name)}
                                className={`
                                    w-full flex items-center
                                    ${collapsed ? "justify-center" : "justify-start"}
                                    gap-3
                                    px-4
                                    py-3
                                    rounded-xl
                                    transition-all
                                    cursor-pointer
                                    text-left

                                    ${
                                        active
                                            ? "bg-yellow-300 text-green-800 font-bold shadow-lg"
                                            : "hover:bg-green-600/50 text-white/80 hover:text-white"
                                    }
                                `}
                                disabled={isNavigating || isLoggingOut}
                            >
                                <span className={`text-lg ${active ? "text-green-800" : "text-white"}`}>
                                    {item.icon}
                                </span>

                                {!collapsed && (
                                    <span className="font-medium tracking-wide">{item.name}</span>
                                )}

                            </button>
                        );
                    })}
                </nav>

                {/* User Section - Fixed at bottom - Centered */}
                <div className="p-4 border-t border-green-500/50 flex-shrink-0">
                    <div
                        className={`flex items-center ${
                            collapsed
                                ? "justify-center"
                                : "justify-center"
                        } gap-3`}
                    >
                        <div className="w-10 h-10 rounded-full bg-yellow-300 text-green-800 flex items-center justify-center font-bold text-lg">
                            A
                        </div>

                        {!collapsed && (
                            <div className="text-center">
                                <p className="font-bold text-yellow-300">
                                    Admin
                                </p>
                                <p className="text-xs text-green-200">
                                    Administrator
                                </p>
                            </div>
                        )}
                    </div>
                </div>

            </aside>

            {/* Main Area - Takes remaining space */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">

                {/* Header - Fixed / Sticky (Title Removed) */}
                <header className="bg-gradient-to-r from-green-50 to-slate-50 border-b border-green-200 px-8 py-5 shadow-sm flex-shrink-0">
                    <div className="flex items-center justify-end">
                        {/* Logout Button - Changed color */}
                        <button
                            onClick={handleLogout}
                            disabled={isLoggingOut || isNavigating}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            title="Logout"
                        >
                            <FiLogOut size={18} />
                            <span className="hidden md:inline font-medium">
                                {isLoggingOut ? "Logging out..." : "Logout"}
                            </span>
                        </button>
                    </div>
                </header>

                {/* Content - Scrollable area only */}
                <main className="flex-1 overflow-y-auto p-1">
                    <Outlet />
                </main>

            </div>  

        </div>
    );
}