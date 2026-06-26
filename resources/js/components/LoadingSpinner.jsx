export default function LoadingSpinner({ overlay = false, size = 'md', text = '' }) {
    const sizeClasses = {
        sm: 'w-8 h-8 border-2',
        md: 'w-10 h-10 border-4',
        lg: 'w-14 h-14 border-4',
    };

    const spinnerClasses = `animate-spin rounded-full border-slate-200 border-t-green-600 ${sizeClasses[size] || sizeClasses.md}`;

    const wrapperClasses = overlay
        ? 'fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'
        : 'inline-flex items-center justify-center';

    return (
        <div className={wrapperClasses}>
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-white/95 px-6 py-6 shadow-xl">
                <div className={spinnerClasses} role="status" aria-label="Loading"></div>
                {text && <span className="text-sm text-slate-700 text-center">{text}</span>}
            </div>
        </div>
    );
}
