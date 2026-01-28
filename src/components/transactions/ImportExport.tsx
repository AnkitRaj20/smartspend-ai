import { useState } from 'react';
import { createPortal } from 'react-dom';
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

    const handleDownloadSample = () => {
        // Sample data matching the import format
        const sampleData = [
            ['date', 'amount', 'description', 'category', 'account'],
            ['2024-01-15', '1500', 'Grocery Shopping', 'Food & Dining', 'Main Account'],
            ['2024-01-16', '250', 'Gas Refill', 'Transportation', 'Main Account'],
            ['2024-01-17', '3500', 'Monthly Subscription', 'Subscription', 'Credit Card'],
            ['2024-01-18', '450', 'Restaurant Dinner', 'Food & Dining', 'Main Account'],
            ['2024-01-19', '1200', 'Movie Tickets & Snacks', 'Entertainment', 'Credit Card'],
            ['2024-01-20', '5000', 'Online Shopping', 'Shopping', 'Main Account'],
        ];

        // Convert to CSV
        const csv = sampleData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        
        // Create blob and download
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'sample_expenses.csv');
        document.body.appendChild(link);
        link.click();
        link.remove();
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
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm bg-success text-success-foreground rounded-lg hover:bg-success/90 transition-colors whitespace-nowrap"
                >
                    <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Export</span>
                </button>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
                >
                    <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Import</span>
                </button>
            </div>

            {/* Import Modal - Portal */}
            {showModal && createPortal(
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" onClick={(e) => {
                    if (e.target === e.currentTarget) handleClose();
                }}>
                    <div className="bg-card rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card">
                            <h2 className="text-lg font-bold text-foreground">Import Expenses</h2>
                            <button onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-secondary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-4 space-y-4">
                                {/* Instructions */}
                                <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                                    <h3 className="font-semibold text-foreground mb-1 text-sm">CSV Format</h3>
                                    <p className="text-xs text-muted-foreground mb-2">Required columns:</p>
                                    <ul className="text-xs text-muted-foreground list-disc list-inside space-y-0.5 mb-3">
                                        <li><strong>date</strong> (YYYY-MM-DD)</li>
                                        <li><strong>amount</strong> (number)</li>
                                        <li><strong>description</strong></li>
                                        <li><strong>category</strong></li>
                                        <li><strong>account</strong> (optional)</li>
                                    </ul>
                                    <button
                                        onClick={handleDownloadSample}
                                        className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90 transition-colors inline-flex items-center gap-1"
                                    >
                                        <Download className="w-3 h-3" />
                                        Download Sample
                                    </button>
                                </div>

                                {/* File Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">Select CSV File</label>
                                    <div className="space-y-2">
                                        <label className="cursor-pointer block">
                                            <div className="flex items-center gap-2 px-3 py-2 border-2 border-dashed border-border rounded-lg hover:border-primary transition-colors bg-secondary/50">
                                                <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                                <span className="text-sm text-muted-foreground truncate">
                                                    {selectedFile ? selectedFile.name : 'Choose a file'}
                                                </span>
                                            </div>
                                            <input type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
                                        </label>
                                        <button
                                            onClick={handleImport}
                                            disabled={!selectedFile || uploading}
                                            className="w-full px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            {uploading ? 'Importing...' : 'Import'}
                                        </button>
                                    </div>
                                </div>

                                {/* Result */}
                                {result && (
                                    <div className={`p-3 rounded-lg ${result.success ? 'bg-success/10 border border-success/20' : 'bg-destructive/10 border border-destructive/20'}`}>
                                        <div className="flex items-start gap-2">
                                            {result.success ? (
                                                <CheckCircle className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                                            ) : (
                                                <AlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <h4 className={`font-semibold mb-1 text-sm ${result.success ? 'text-success' : 'text-destructive'}`}>
                                                    {result.message}
                                                </h4>
                                                {result.imported !== undefined && (
                                                    <p className="text-xs text-muted-foreground">Imported: {result.imported}</p>
                                                )}
                                                {result.failed !== undefined && result.failed > 0 && (
                                                    <p className="text-xs text-destructive">Failed: {result.failed}</p>
                                                )}
                                                {result.errors && result.errors.length > 0 && (
                                                    <div className="mt-2">
                                                        <p className="text-xs font-medium text-foreground mb-1">Errors:</p>
                                                        <ul className="text-xs text-muted-foreground space-y-0.5 max-h-20 overflow-y-auto">
                                                            {result.errors.slice(0, 5).map((error: any, index: number) => (
                                                                <li key={index} className="break-words">
                                                                    {typeof error === 'string' ? error : `Row ${error.row}: ${error.error}`}
                                                                </li>
                                                            ))}
                                                            {result.errors.length > 5 && <li className="font-medium">+{result.errors.length - 5} more</li>}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}
