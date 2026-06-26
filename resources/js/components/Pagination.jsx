// components/Pagination.jsx
export default function Pagination({ 
    currentPage, 
    totalPages, 
    onPageChange,
    totalItems,
    itemsPerPage,
    itemName = "items" // Add this prop to customize the item name
}) {
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        
        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            }
        }
        
        return pages;
    };

    const startItem = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    return (
        <div className="flex items-center justify-between gap-4 mt-6">
            {/* Showing info - positioned on the left */}
            <div className="text-sm text-slate-500">
                Showing {startItem} to {endItem} of {totalItems} {itemName}
            </div>

            {/* Pagination buttons - positioned on the right */}
            <div className="flex items-center gap-2">
                {/* Previous Button */}
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`
                        px-3 py-2 rounded-lg text-sm font-medium transition
                        ${currentPage === 1 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                        }
                    `}
                >
                    Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                    {getPageNumbers().map((page, index) => (
                        page === '...' ? (
                            <span key={index} className="px-3 py-2 text-slate-500">
                                ...
                            </span>
                        ) : (
                            <button
                                key={index}
                                onClick={() => onPageChange(page)}
                                className={`
                                    px-3 py-2 rounded-lg text-sm font-medium transition
                                    ${currentPage === page
                                        ? 'bg-green-600 text-white'
                                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                                    }
                                `}
                            >
                                {page}
                            </button>
                        )
                    ))}
                </div>

                {/* Next Button */}
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`
                        px-3 py-2 rounded-lg text-sm font-medium transition
                        ${currentPage === totalPages 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                        }
                    `}
                >
                    Next
                </button>
            </div>
        </div>
    );
}