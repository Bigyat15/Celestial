import React from "react";

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  currentItemsCount: number;
  itemName: string;
  onPageChange: (page: number) => void;
  loading?: boolean;
}

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  currentItemsCount,
  itemName,
  onPageChange,
  loading = false,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);

  if (totalItems === 0) return null;

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/30">
      <p className="text-sm text-gray-500">
        Showing{" "}
        <span className="font-semibold text-gray-900">
          {currentItemsCount}
        </span>{" "}
        of <span className="font-semibold text-gray-900">{totalItems}</span>{" "}
        {itemName}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1 || loading}
          className={`px-3 py-1.5 text-sm transition-colors ${
            currentPage === 1 || loading
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:bg-gray-100 rounded-lg"
          }`}
        >
          Previous
        </button>
        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              disabled={loading}
              className={`w-8 h-8 text-sm rounded-lg transition-colors font-medium ${
                currentPage === page
                  ? "bg-[#1a1a1a] text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ))}
        </div>
        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage >= totalPages || loading}
          className={`px-3 py-1.5 text-sm transition-colors ${
            currentPage >= totalPages || loading
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:bg-gray-100 rounded-lg"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
