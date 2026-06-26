// Components/Button.jsx
export default function Button({ children, type = "button", variant = "primary", fullWidth = false, disabled = false, onClick }) {
    const baseStyles = "px-6 py-3 rounded-lg transition";
    
    const variants = {
        primary: "bg-green-600 text-white hover:bg-green-700",
        secondary: "border border-slate-300 hover:bg-slate-100"
    };
    
    const widthStyle = fullWidth ? "w-full" : "";
    const disabledStyle = disabled ? "opacity-50 cursor-not-allowed" : "";
    
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyles} ${variants[variant]} ${widthStyle} ${disabledStyle}`}
        >
            {children}
        </button>
    );
}