export default function Input({
    label,
    type = "text",
    placeholder,
    value,
    onChange,
    name,
}) {
    return (
        <div className="mb-4">
            {label && (
                <label className="block mb-2 text-sm font-medium text-slate-700">
                    {label}
                </label>
            )}

            <input
                type={type}
                name={name}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
                className="
                    w-full
                    px-4
                    py-4
                    border
                    border-slate-200
                    rounded-xl
                    bg-slate-50
                    focus:outline-none
                    focus:ring-2
                    focus:ring-blue-500
                    focus:border-blue-500
                    transition
                "
            />
        </div>
    );
}