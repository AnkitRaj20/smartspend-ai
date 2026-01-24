import { useState } from 'react';
import { Upload, Download, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface ImportExportProps {
    onSuccess: () => void;
}

export default function ImportExport({ onSuccess }: ImportExportProps) {
    const [showModal, setShowModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleExportCSV = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/export/expenses/csv`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: 'blob'
                }
            );

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to export data');
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setResult(null);
        }
    };

    const handleImport = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setResult(null);

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            const token = localStorage.getItem('accessToken');
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/import/expenses`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            setResult(response.data);
            if (response.data.imported > 0) {
                onSuccess();
            }
        } catch (error: any) {
            setResult({
                success: false,
                message: error.response?.data?.message || 'Failed to import data',
                errors: error.response?.data?.errors || []
            });
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        setShowModal(false);
        setSelectedFile(null);
        setResult(null);
    };

    return (
        <>
            {/* Action Buttons */}
            <div className="flex gap-2">
                <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                    <Download className="w-4 h-4" />
                    Export CSV
                </button>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Upload className="w-4 h-4" />
                    Import CSV
                </button>
            </div>

            {/* Import Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col overflow-hidden">
                        {/* Header - Fixed */}
                        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Import Expenses</h2>
                            <button
                                onClick={handleClose}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="w-5 h-5 sm:w-6 sm:h-6" />
                            </button>
                        </div>

                        {/* Content - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                            {/* Instructions */}
                            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 text-sm sm:text-base">CSV Format Instructions</h3>
                                <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 mb-2">
                                    Your CSV file should have the following columns:
                                </p>
                                <ul className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 list-disc list-inside space-y-0.5 sm:space-y-1">
                                    <li><strong>date</strong> (YYYY-MM-DD format)</li>
                                    <li><strong>amount</strong> (numeric value)</li>
                                    <li><strong>description</strong> (text)</li>
                                    <li><strong>category</strong> (category name, will be created if not found)</li>
                                    <li><strong>account</strong> (optional, account name)</li>
                                </ul>
                            </div>

                            {/* File Upload */}
                            <div className="mb-4 sm:mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Select CSV File
                                </label>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                                    <label className="flex-1 cursor-pointer">
                                        <div className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors bg-gray-50 dark:bg-gray-800/50">
                                            <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                                            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                                                {selectedFile ? selectedFile.name : 'Choose a file'}
                                            </span>
                                        </div>
                                        <input
                                            type="file"
                                            accept=".csv"
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                    </label>
                                    <button
                                        onClick={handleImport}
                                        disabled={!selectedFile || uploading}
                                        className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-indigo-600 text-white text-sm sm:text-base font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {uploading ? 'Importing...' : 'Import'}
                                    </button>
                                </div>
                            </div>

                            {/* Result */}
                            {result && (
                                <div className={`p-3 sm:p-4 rounded-lg ${result.success ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                                    <div className="flex items-start gap-2 sm:gap-3">
                                        {result.success ? (
                                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                                        ) : (
                                            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <h4 className={`font-semibold mb-1 text-sm sm:text-base ${result.success ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'}`}>
                                                {result.message}
                                            </h4>
                                            {result.imported !== undefined && (
                                                <p className="text-xs sm:text-sm text-green-800 dark:text-green-200">
                                                    Successfully imported: {result.imported} expenses
                                                </p>
                                            )}
                                            {result.failed !== undefined && result.failed > 0 && (
                                                <p className="text-xs sm:text-sm text-red-800 dark:text-red-200">
                                                    Failed: {result.failed} rows
                                                </p>
                                            )}
                                            {result.errors && result.errors.length > 0 && (
                                                <div className="mt-2 sm:mt-3">
                                                    <p className="text-xs sm:text-sm font-medium text-red-900 dark:text-red-100 mb-1">Errors:</p>
                                                    <ul className="text-xs text-red-800 dark:text-red-200 space-y-0.5 sm:space-y-1 max-h-32 sm:max-h-40 overflow-y-auto pr-2">
                                                        {result.errors.slice(0, 10).map((error: any, index: number) => (
                                                            <li key={index} className="break-words">
                                                                {typeof error === 'string'
                                                                    ? error
                                                                    : `Row ${error.row}: ${error.error}`}
                                                            </li>
                                                        ))}
                                                        {result.errors.length > 10 && (
                                                            <li className="font-medium">... and {result.errors.length - 10} more</li>
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
