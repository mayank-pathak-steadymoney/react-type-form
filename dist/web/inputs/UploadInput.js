"use strict";
"use client";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = UploadInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const PdfThumbnail_1 = __importDefault(require("./PdfThumbnail"));
const context_1 = require("../context");
function UploadInput({ field, value, onChange, }) {
    const { t, fileUploadHandler } = (0, context_1.useTypeformWeb)();
    const fileInputRef = (0, react_1.useRef)(null);
    const [dragActive, setDragActive] = (0, react_1.useState)(false);
    const [previewFile, setPreviewFile] = (0, react_1.useState)(null);
    const [isCustomUploading, setIsCustomUploading] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (!previewFile)
            return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setPreviewFile(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown, true);
        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [previewFile]);
    const handleCustomUpload = async () => {
        if (!fileUploadHandler || isCustomUploading)
            return;
        const currentFiles = Array.isArray(value) ? value : [];
        const maxFiles = field.validation?.maxFiles;
        const remaining = maxFiles !== undefined ? maxFiles - currentFiles.length : Infinity;
        if (remaining <= 0)
            return;
        try {
            setIsCustomUploading(true);
            const selected = await fileUploadHandler(field);
            if (selected && selected.length > 0) {
                const toAdd = maxFiles !== undefined ? selected.slice(0, remaining) : selected;
                onChange([...currentFiles, ...toAdd]);
            }
        }
        finally {
            setIsCustomUploading(false);
        }
    };
    const handleFilesSelect = (files) => {
        const currentFiles = Array.isArray(value) ? value : [];
        const maxFiles = field.validation?.maxFiles;
        const remaining = maxFiles !== undefined ? maxFiles - currentFiles.length : files.length;
        const filesToProcess = Array.from(files).slice(0, Math.max(0, remaining));
        let processed = 0;
        const newEntries = [];
        filesToProcess.forEach((file) => {
            const reader = new FileReader();
            reader.onload = () => {
                newEntries.push({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    base64: reader.result,
                });
                processed++;
                if (processed === filesToProcess.length) {
                    onChange([...currentFiles, ...newEntries]);
                }
            };
            reader.onerror = () => {
                processed++;
                if (processed === filesToProcess.length && newEntries.length > 0) {
                    onChange([...currentFiles, ...newEntries]);
                }
            };
            reader.readAsDataURL(file);
        });
    };
    const handleRemoveFile = (index) => {
        const currentFiles = Array.isArray(value) ? value : [];
        onChange(currentFiles.filter((_, i) => i !== index));
    };
    const uploadedFiles = Array.isArray(value) ? value : [];
    const maxFiles = field.validation?.maxFiles;
    const isAtLimit = maxFiles !== undefined && uploadedFiles.length >= maxFiles;
    const addMoreFilesLabel = t.addMoreFiles;
    const dragAndDropLabel = t.dragAndDropFiles;
    const anyNumberOfFilesLabel = t.anyNumberOfFiles;
    const maxFilesReachedLabel = t.maxFilesReached;
    return ((0, jsx_runtime_1.jsxs)("div", { className: "w-full max-w-md mx-auto space-y-3", children: [uploadedFiles.length > 0 && ((0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: uploadedFiles.map((file, index) => {
                    const isImage = file.type?.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name);
                    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
                    const isPreviewable = isImage || isPdf;
                    return ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between p-3 bg-theme-primary/[0.03] border border-primary/30 rounded-2xl animate-slide-up-fade", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: !isPreviewable, onClick: () => isPreviewable && setPreviewFile(file), className: `flex items-center gap-3 text-left min-w-0 flex-1 ${isPreviewable ? "cursor-pointer hover:opacity-85" : "cursor-default"}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-primary/10 border border-primary/30 flex items-center justify-center text-primary-light relative select-none", children: isImage ? ((0, jsx_runtime_1.jsx)("img", { src: file.base64 || file.url, alt: file.name, className: "h-full w-full object-cover" })) : isPdf ? ((0, jsx_runtime_1.jsx)(PdfThumbnail_1.default, { file: file })) : ((0, jsx_runtime_1.jsx)("span", { className: "text-lg", children: "\uD83D\uDCC4" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "truncate", children: [(0, jsx_runtime_1.jsx)("p", { className: "font-sans text-sm text-theme-primary font-medium truncate", children: file.name }), file.size > 0 && ((0, jsx_runtime_1.jsxs)("p", { className: "font-sans text-xs text-theme-primary/40", children: [(file.size / (1024 * 1024)).toFixed(2), " MB"] }))] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": `Remove ${file.name}`, onClick: () => handleRemoveFile(index), className: "h-7 w-7 shrink-0 ml-2 rounded-full bg-theme-primary/5 border border-theme-primary/10 text-theme-primary/60 hover:text-theme-primary hover:bg-theme-primary/10 flex items-center justify-center transition-all text-xs", children: "\u2715" })] }, `${file.name}-${index}`));
                }) })), !isAtLimit && ((0, jsx_runtime_1.jsxs)("div", { role: "button", tabIndex: 0, onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (fileUploadHandler) {
                            void handleCustomUpload();
                        }
                        else {
                            fileInputRef.current?.click();
                        }
                    }
                }, onDragOver: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }, onDragEnter: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(true);
                }, onDragLeave: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(false);
                }, onDrop: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(false);
                    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        handleFilesSelect(e.dataTransfer.files);
                    }
                }, onClick: () => {
                    if (fileUploadHandler) {
                        void handleCustomUpload();
                    }
                    else {
                        fileInputRef.current?.click();
                    }
                }, className: `w-full p-8 border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-4 bg-theme-primary/[0.02] hover:bg-theme-primary/[0.04] ${dragActive
                    ? "border-primary bg-primary/5 shadow-[0_0_20px_rgba(var(--primary-rgb),0.15)]"
                    : "border-theme-primary/10 hover:border-theme-primary/20"}`, children: [(0, jsx_runtime_1.jsx)("input", { ref: fileInputRef, type: "file", multiple: true, accept: field.validation?.accept?.join(",") || undefined, onChange: (e) => {
                            if (e.target.files && e.target.files.length > 0) {
                                handleFilesSelect(e.target.files);
                                e.target.value = "";
                            }
                        }, className: "hidden" }), (0, jsx_runtime_1.jsx)("div", { className: "h-12 w-12 rounded-full bg-theme-primary/5 border border-theme-primary/10 flex items-center justify-center text-theme-primary/50 text-2xl", children: "\uD83D\uDCE4" }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("p", { className: "font-sans text-sm text-theme-primary font-medium", children: uploadedFiles.length > 0
                                    ? addMoreFilesLabel
                                    : dragAndDropLabel }), (0, jsx_runtime_1.jsx)("p", { className: "font-sans text-xs text-theme-primary/40 mt-1", children: [
                                    field.validation?.maxFileSize
                                        ? t.maxFileSize.replace("{size}", String(field.validation.maxFileSize))
                                        : null,
                                    maxFiles !== undefined
                                        ? t.filesCount
                                            .replace("{current}", String(uploadedFiles.length))
                                            .replace("{max}", String(maxFiles))
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .join(" · ") || anyNumberOfFilesLabel })] })] })), isAtLimit && ((0, jsx_runtime_1.jsx)("p", { className: "font-sans text-xs text-primary-light/60 text-center pt-1", children: maxFilesReachedLabel.replace("{max}", String(maxFiles)) })), previewFile && ((0, jsx_runtime_1.jsx)("div", { role: "dialog", "aria-modal": "true", "aria-label": previewFile.name, className: "fixed inset-0 z-50 flex items-center justify-center bg-landing/80 backdrop-blur-md p-4 animate-fade-in", onClick: () => setPreviewFile(null), children: (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-4xl bg-theme-primary/[0.02] border border-primary/20 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 animate-scale-up", onClick: (e) => e.stopPropagation(), children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-sans text-base font-semibold text-theme-primary truncate max-w-md", children: previewFile.name }), (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "Close preview", onClick: () => setPreviewFile(null), className: "h-9 w-9 rounded-full bg-theme-primary/5 border border-theme-primary/10 text-theme-primary/60 hover:text-theme-primary hover:bg-theme-primary/10 flex items-center justify-center transition-all text-sm", children: "\u2715" })] }), (0, jsx_runtime_1.jsx)("div", { className: "w-full flex items-center justify-center bg-black/20 rounded-2xl p-4 overflow-hidden min-h-[300px]", children: previewFile.type?.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif)$/i.test(previewFile.name) ? ((0, jsx_runtime_1.jsx)("img", { src: previewFile.base64 || previewFile.url, alt: previewFile.name, className: "max-w-full max-h-[60vh] object-contain rounded-xl" })) : (previewFile.type === "application/pdf" || /\.pdf$/i.test(previewFile.name)) &&
                                typeof (previewFile.base64 || previewFile.url) === "string" &&
                                /^(data:application\/pdf;|https?:|blob:|\/)/i.test(previewFile.base64 || previewFile.url) ? ((0, jsx_runtime_1.jsx)("iframe", { src: previewFile.base64 || previewFile.url, title: previewFile.name, className: "w-full h-[60vh] rounded-xl border-none bg-white" })) : ((0, jsx_runtime_1.jsx)("p", { className: "font-sans text-sm text-theme-primary/60", children: previewFile.name })) })] }) }))] }));
}
//# sourceMappingURL=UploadInput.js.map