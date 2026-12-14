import InputError from '@/Components/InputError';
import {
    Camera,
    FileText,
    Paperclip,
    RefreshCw,
    Trash2,
    Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface UploadProgress {
    percentage?: number | null;
}

interface ReceiptAttachmentFieldProps {
    file: File | null;
    error?: string;
    progress?: UploadProgress | null;
    onFileChange: (file: File | null) => void;
}

function formatFileSize(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ReceiptAttachmentField({
    file,
    error,
    progress,
    onFileChange,
}: ReceiptAttachmentFieldProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const isImage = Boolean(file && file.type.startsWith('image/'));

    useEffect(() => {
        if (!file || !file.type.startsWith('image/')) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [file]);

    const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null;
        if (selected) {
            onFileChange(selected);
        }
        // Reset input value so selecting the same file again after removal works
        e.target.value = '';
    };

    const handleRemove = () => {
        onFileChange(null);
    };

    return (
        <section
            aria-label="Receipt attachment"
            className={`bg-[#FFFFFF] border rounded-2xl p-5 sm:p-6 shadow-sm space-y-3 ${
                error ? 'border-[#DF0A14]/60' : 'border-[#D1D1D1]'
            }`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm sm:text-base font-bold text-[#161616] flex items-center gap-2">
                        <Paperclip aria-hidden="true" className="w-4 h-4 text-[#161616]" />
                        <span>Receipt / Invoice Attachment</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#666666] font-semibold border border-[#D1D1D1]">
                            Optional
                        </span>
                    </h2>
                    <p className="text-xs text-[#666666] mt-0.5">
                        Accepted formats: JPG, PNG, or PDF (max 10 MB).
                    </p>
                </div>
            </div>

            {/* Hidden File Inputs (Standard + Mobile Camera) */}
            <input
                ref={fileInputRef}
                id="receipt-file-input"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleSelect}
                className="sr-only"
                aria-label="Choose receipt file"
            />
            <input
                ref={cameraInputRef}
                id="receipt-camera-input"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleSelect}
                className="sr-only"
                aria-label="Take receipt photo"
            />

            {!file ? (
                <div className="rounded-xl border border-dashed border-[#D1D1D1] bg-[#FAFAFA] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[#666666]">
                        Attach a photo of a store receipt or upload a supplier PDF invoice.
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => cameraInputRef.current?.click()}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-xs font-bold text-[#161616] transition sm:hidden"
                        >
                            <Camera aria-hidden="true" className="w-4 h-4 text-[#DF0A14]" />
                            <span>Take Photo</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-xs font-bold text-[#161616] transition shadow-xs"
                        >
                            <Upload aria-hidden="true" className="w-4 h-4 text-[#161616]" />
                            <span>Choose File / Receipt</span>
                        </button>
                    </div>
                </div>
            ) : (
                <div className="rounded-xl border border-[#D1D1D1] bg-[#F8F9FA] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                        {isImage && previewUrl ? (
                            <img
                                src={previewUrl}
                                alt={`Receipt preview: ${file.name}`}
                                className="w-14 h-14 rounded-lg object-cover border border-[#D1D1D1] bg-[#FFFFFF] shrink-0"
                            />
                        ) : (
                            <div className="w-14 h-14 rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] flex items-center justify-center shrink-0">
                                <FileText
                                    aria-hidden="true"
                                    className="w-6 h-6 text-[#DF0A14]"
                                />
                            </div>
                        )}
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-[#161616] truncate">
                                {file.name}
                            </p>
                            <p className="text-xs text-[#666666] mt-0.5">
                                {formatFileSize(file.size)} ·{' '}
                                {isImage ? 'Image preview ready' : 'Document attached'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] flex-1 sm:flex-initial px-3 py-1.5 rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F0F0F0] text-xs font-bold text-[#161616] transition"
                        >
                            <RefreshCw aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Replace</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] flex-1 sm:flex-initial px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-[#DF0A14] transition"
                        >
                            <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Remove</span>
                        </button>
                    </div>
                </div>
            )}

            {progress && typeof progress.percentage === 'number' && (
                <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-[#555555]">
                        <span>Uploading receipt...</span>
                        <span>{progress.percentage}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E5E5E5] overflow-hidden">
                        <div
                            className="h-full bg-[#DF0A14] transition-all duration-150"
                            style={{ width: `${progress.percentage}%` }}
                        />
                    </div>
                </div>
            )}

            <InputError message={error} />
        </section>
    );
}
