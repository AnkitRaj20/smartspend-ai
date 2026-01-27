import { Trash2, Tag, X } from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';

interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
}

interface BulkActionBarProps {
    selectedIds: string[];
    categories: Category[];
    onClearSelection: () => void;
    onSuccess: () => void;
}

export default function BulkActionBar({
    selectedIds,
    categories,
    onClearSelection,
    onSuccess
}: BulkActionBarProps) {
    const [showCategorySelect, setShowCategorySelect] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleBulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} expense(s)?`)) {
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${import.meta.env.VITE_API_URL}/api/expenses/bulk-delete`,
                { ids: selectedIds },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            onSuccess();
            onClearSelection();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to delete expenses');
        } finally {
            setLoading(false);
        }
    };

    

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-50">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onClearSelection}
                        className="text-gray-400 hover:text-gray-600"
                        disabled={loading}
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <span className="text-sm font-medium text-gray-700">
                        {selectedIds.length} selected
                    </span>
                </div>

                <div className="flex items-center gap-3">
                   {/* Bulk Delete */}
                    <button
                        onClick={handleBulkDelete}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Trash2 className="w-4 h-4" />
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
