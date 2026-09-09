"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = UploadInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const context_1 = require("../context");
function formatFileSize(bytes) {
    if (!bytes || isNaN(bytes))
        return "";
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) {
        return `${mb.toFixed(2)} MB`;
    }
    const kb = bytes / 1024;
    return `${Math.round(kb)} KB`;
}
function isImageFile(file) {
    if (file.type && file.type.startsWith("image/"))
        return true;
    if (file.name && /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name))
        return true;
    return false;
}
function UploadInput({ field, value, onChange, }) {
    const { theme, translations, fileUploadHandler } = (0, context_1.useTypeformNative)();
    const [isPicking, setIsPicking] = (0, react_1.useState)(false);
    const [previewFile, setPreviewFile] = (0, react_1.useState)(null);
    const uploadedFiles = Array.isArray(value) ? value : [];
    const maxFiles = field.validation?.maxFiles;
    const isAtLimit = maxFiles !== undefined && uploadedFiles.length >= maxFiles;
    const handleRemoveFile = (index) => {
        onChange(uploadedFiles.filter((_, i) => i !== index));
    };
    const handlePick = async () => {
        if (isAtLimit || isPicking)
            return;
        setIsPicking(true);
        try {
            if (fileUploadHandler) {
                const picked = await fileUploadHandler(field);
                if (Array.isArray(picked) && picked.length > 0) {
                    const remaining = maxFiles !== undefined
                        ? maxFiles - uploadedFiles.length
                        : picked.length;
                    const newEntries = picked.slice(0, Math.max(0, remaining));
                    onChange([...uploadedFiles, ...newEntries]);
                }
                return;
            }
            // Dynamically detect react-native-document-picker if available in host runtime
            let DocumentPicker = null;
            try {
                DocumentPicker = require("react-native-document-picker");
            }
            catch { }
            if (DocumentPicker && typeof DocumentPicker.pick === "function") {
                const results = await DocumentPicker.pick({
                    allowMultiSelection: maxFiles !== undefined ? maxFiles > 1 : true,
                    type: [DocumentPicker.types?.allFiles || "*/*"],
                });
                if (Array.isArray(results) && results.length > 0) {
                    const remaining = maxFiles !== undefined
                        ? maxFiles - uploadedFiles.length
                        : results.length;
                    const newEntries = results
                        .slice(0, Math.max(0, remaining))
                        .map((res) => ({
                        name: res.name || "Document",
                        size: res.size || 0,
                        type: res.type || "application/octet-stream",
                        uri: res.uri,
                    }));
                    onChange([...uploadedFiles, ...newEntries]);
                }
                return;
            }
            const unavailableMsg = translations?.filePickerUnavailable ||
                "File picker is not configured for this application.";
            react_native_1.Alert.alert("", unavailableMsg);
        }
        catch (err) {
            const isCancel = err?.code === "DOCUMENT_PICKER_CANCELED" ||
                err?.message?.includes?.("canceled") ||
                err?.message?.includes?.("cancelled");
            if (!isCancel && err?.message) {
                react_native_1.Alert.alert("Error", err.message);
            }
        }
        finally {
            setIsPicking(false);
        }
    };
    const addMoreFilesLabel = translations?.addMoreFiles || "Add more files";
    const tapToUploadLabel = translations?.tapToUpload ||
        translations?.uploadFiles ||
        "Tap to upload files";
    const maxFilesReachedLabel = translations?.maxFilesReached || "Maximum {max} files reached";
    const anyFileTypeLabel = translations?.anyFileType || "Any file type supported";
    const maxFileSizeTemplate = translations?.maxFileSize || "Max {size}MB";
    const filesCountTemplate = translations?.filesCount || "{current} of {max} files";
    const closeLabel = translations?.close || "✕";
    const subtitleParts = [];
    if (field.validation?.maxFileSize) {
        subtitleParts.push(maxFileSizeTemplate.replace("{size}", String(field.validation.maxFileSize)));
    }
    if (maxFiles !== undefined) {
        subtitleParts.push(filesCountTemplate
            .replace("{current}", String(uploadedFiles.length))
            .replace("{max}", String(maxFiles)));
    }
    const subtitleText = subtitleParts.length > 0 ? subtitleParts.join(" · ") : anyFileTypeLabel;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [uploadedFiles.length > 0 && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.filesList, children: uploadedFiles.map((file, index) => {
                    const isImg = isImageFile(file);
                    const imageUri = file.uri || file.url || file.base64;
                    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                            styles.fileCard,
                            {
                                backgroundColor: theme.cardBackground,
                                borderColor: theme.border,
                            },
                        ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { activeOpacity: 0.7, onPress: () => isImg && setPreviewFile(file), style: styles.fileInfo, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                            styles.thumbnail,
                                            { backgroundColor: `${theme.primary}15` },
                                        ], children: isImg && imageUri ? ((0, jsx_runtime_1.jsx)(react_native_1.Image, { source: { uri: imageUri }, style: styles.thumbnailImage })) : ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.fileIcon, children: "\uD83D\uDCC4" })) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fileMeta, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.fileName, { color: theme.text }], children: file.name }), file.size > 0 && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.fileSize,
                                                    { color: theme.textSecondary },
                                                ], children: formatFileSize(file.size) }))] })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { activeOpacity: 0.6, onPress: () => handleRemoveFile(index), style: [
                                    styles.removeButton,
                                    { backgroundColor: `${theme.text}10` },
                                ], hitSlop: { top: 8, bottom: 8, left: 8, right: 8 }, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                        styles.removeButtonText,
                                        { color: theme.textSecondary },
                                    ], children: "\u2715" }) })] }, `${file.name}-${index}`));
                }) })), !isAtLimit && ((0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { activeOpacity: 0.7, onPress: handlePick, disabled: isPicking, style: [
                    styles.dropzone,
                    {
                        borderColor: theme.border,
                        backgroundColor: `${theme.primary}08`,
                    },
                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.iconCircle,
                            { backgroundColor: `${theme.primary}18` },
                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.uploadIcon, children: "\uD83D\uDCE4" }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.mainLabel, { color: theme.text }], children: uploadedFiles.length > 0 ? addMoreFilesLabel : tapToUploadLabel }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subtitleLabel, { color: theme.textSecondary }], children: subtitleText })] })), isAtLimit && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.limitText, { color: theme.textSecondary }], children: maxFilesReachedLabel.replace("{max}", String(maxFiles)) })), previewFile && ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: Boolean(previewFile), transparent: true, animationType: "fade", onRequestClose: () => setPreviewFile(null), children: (0, jsx_runtime_1.jsx)(react_native_1.SafeAreaView, { style: styles.modalOverlay, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                            styles.modalContent,
                            { backgroundColor: theme.background },
                        ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.modalHeader, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.modalTitle, { color: theme.text }], children: previewFile.name }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: () => setPreviewFile(null), style: [
                                            styles.modalCloseButton,
                                            { backgroundColor: `${theme.text}15` },
                                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.modalCloseText,
                                                { color: theme.text },
                                            ], children: closeLabel }) })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.modalImageContainer, children: isImageFile(previewFile) &&
                                    (previewFile.uri || previewFile.url || previewFile.base64) ? ((0, jsx_runtime_1.jsx)(react_native_1.Image, { source: {
                                        uri: previewFile.uri ||
                                            previewFile.url ||
                                            previewFile.base64,
                                    }, style: styles.modalImage, resizeMode: "contain" })) : ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.modalDocFallback, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.modalDocIcon, children: "\uD83D\uDCC4" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.modalDocName, { color: theme.text }], children: previewFile.name }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.fileSize,
                                                { color: theme.textSecondary, marginTop: 4 },
                                            ], children: formatFileSize(previewFile.size) })] })) })] }) }) }))] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: "100%",
        maxWidth: 340,
        alignItems: "center",
        marginVertical: 12,
    },
    filesList: {
        width: "100%",
        marginBottom: 10,
    },
    fileCard: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 10,
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 8,
    },
    fileInfo: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
    },
    thumbnail: {
        width: 42,
        height: 42,
        borderRadius: 10,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
    },
    thumbnailImage: {
        width: "100%",
        height: "100%",
    },
    fileIcon: {
        fontSize: 20,
    },
    fileMeta: {
        flex: 1,
        marginLeft: 10,
        marginRight: 6,
    },
    fileName: {
        fontSize: 13,
        fontWeight: "600",
    },
    fileSize: {
        fontSize: 11,
        marginTop: 2,
    },
    removeButton: {
        width: 26,
        height: 26,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center",
    },
    removeButtonText: {
        fontSize: 11,
        fontWeight: "700",
    },
    dropzone: {
        width: "100%",
        paddingVertical: 24,
        paddingHorizontal: 16,
        borderRadius: 18,
        borderWidth: 1.5,
        borderStyle: "dashed",
        alignItems: "center",
        justifyContent: "center",
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
    },
    uploadIcon: {
        fontSize: 20,
    },
    mainLabel: {
        fontSize: 14,
        fontWeight: "600",
        textAlign: "center",
    },
    subtitleLabel: {
        fontSize: 11,
        marginTop: 4,
        textAlign: "center",
    },
    limitText: {
        fontSize: 12,
        textAlign: "center",
        marginTop: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.8)",
        justifyContent: "center",
        alignItems: "center",
        padding: 16,
    },
    modalContent: {
        width: "100%",
        maxHeight: "85%",
        borderRadius: 20,
        overflow: "hidden",
        padding: 16,
    },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    modalTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: "600",
        marginRight: 10,
    },
    modalCloseButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    modalCloseText: {
        fontSize: 14,
        fontWeight: "700",
    },
    modalImageContainer: {
        width: "100%",
        height: 360,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.05)",
        borderRadius: 14,
        overflow: "hidden",
    },
    modalImage: {
        width: "100%",
        height: "100%",
    },
    modalDocFallback: {
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
    },
    modalDocIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    modalDocName: {
        fontSize: 14,
        fontWeight: "600",
        textAlign: "center",
    },
});
//# sourceMappingURL=UploadInput.js.map