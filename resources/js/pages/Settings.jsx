import { FiSettings } from "react-icons/fi";

export default function Settings() {
    return (
        <div className="p-6 min-h-[calc(100vh-3rem)] flex items-center justify-center">
            <div className="max-w-md text-center bg-white rounded-2xl p-10 shadow-lg border border-emerald-100">
                {/* Rolling Gear Icon */}
                <div className="mb-6">
                    <div className="relative inline-block">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-20 h-20 bg-emerald-50 rounded-full animate-pulse"></div>
                        </div>
                        <div className="relative animate-spin-slow">
                            <FiSettings className="text-emerald-600" size={50} />
                        </div>
                    </div>
                </div>

                <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                    Settings Under Construction
                </h1>

                <div className="w-12 h-0.5 bg-emerald-500 mx-auto mb-4"></div>

                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                    We're currently building and optimizing the settings panel to give you more control.
                </p>

                <div className="inline-block bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full mb-4">
                    🌱 Expected Launch: Q2 2026
                </div>

                <div className="mt-4 pt-2">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Development Progress</span>
                        <span>65%</span>
                    </div>
                    <div className="w-full bg-emerald-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-emerald-500 h-1.5 rounded-full animate-progress"></div>
                    </div>
                </div>

                <p className="text-xs text-slate-400 mt-6">
                    Thank you for your patience
                </p>
            </div>

            <style>{`
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                
                @keyframes progress {
                    from { width: 0%; }
                    to { width: 65%; }
                }
                
                .animate-spin-slow {
                    animation: spin-slow 3s linear infinite;
                }
                
                .animate-progress {
                    animation: progress 2s ease-out forwards;
                }
            `}</style>
        </div>
    );
}