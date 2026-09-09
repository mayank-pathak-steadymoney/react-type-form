import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  SafeAreaView,
  Alert,
} from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { useTypeformNative, UploadedFile } from "../context";

export interface NativeUploadInputProps {
  field: FieldConfig;
  value: any;
  onChange: (value: any) => void;
  lang: Locale;
}

function formatFileSize(bytes: number): string {
  if (!bytes || isNaN(bytes)) return "";
  const mb = bytes / (1024 * 1024);
  if (mb >= 0.1) {
    return `${mb.toFixed(2)} MB`;
  }
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

function isImageFile(file: UploadedFile): boolean {
  if (file.type && file.type.startsWith("image/")) return true;
  if (file.name && /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name)) return true;
  return false;
}

export default function UploadInput({
  field,
  value,
  onChange,
}: NativeUploadInputProps) {
  const { theme, translations, fileUploadHandler } = useTypeformNative();
  const [isPicking, setIsPicking] = useState(false);
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);

  const uploadedFiles: UploadedFile[] = Array.isArray(value) ? value : [];
  const maxFiles = field.validation?.maxFiles;
  const isAtLimit = maxFiles !== undefined && uploadedFiles.length >= maxFiles;

  const handleRemoveFile = (index: number) => {
    onChange(uploadedFiles.filter((_, i) => i !== index));
  };

  const handlePick = async () => {
    if (isAtLimit || isPicking) return;
    setIsPicking(true);

    try {
      if (fileUploadHandler) {
        const picked = await fileUploadHandler(field);
        if (Array.isArray(picked) && picked.length > 0) {
          const remaining =
            maxFiles !== undefined
              ? maxFiles - uploadedFiles.length
              : picked.length;
          const newEntries = picked.slice(0, Math.max(0, remaining));
          onChange([...uploadedFiles, ...newEntries]);
        }
        return;
      }

      // Dynamically detect react-native-document-picker if available in host runtime
      let DocumentPicker: any = null;
      try {
        DocumentPicker = require("react-native-document-picker");
      } catch {}

      if (DocumentPicker && typeof DocumentPicker.pick === "function") {
        const results = await DocumentPicker.pick({
          allowMultiSelection: maxFiles !== undefined ? maxFiles > 1 : true,
          type: [DocumentPicker.types?.allFiles || "*/*"],
        });
        if (Array.isArray(results) && results.length > 0) {
          const remaining =
            maxFiles !== undefined
              ? maxFiles - uploadedFiles.length
              : results.length;
          const newEntries: UploadedFile[] = results
            .slice(0, Math.max(0, remaining))
            .map((res: any) => ({
              name: res.name || "Document",
              size: res.size || 0,
              type: res.type || "application/octet-stream",
              uri: res.uri,
            }));
          onChange([...uploadedFiles, ...newEntries]);
        }
        return;
      }

      const unavailableMsg =
        translations?.filePickerUnavailable ||
        "File picker is not configured for this application.";
      Alert.alert("", unavailableMsg);
    } catch (err: any) {
      const isCancel =
        err?.code === "DOCUMENT_PICKER_CANCELED" ||
        err?.message?.includes?.("canceled") ||
        err?.message?.includes?.("cancelled");
      if (!isCancel && err?.message) {
        Alert.alert("Error", err.message);
      }
    } finally {
      setIsPicking(false);
    }
  };

  const addMoreFilesLabel = translations?.addMoreFiles || "Add more files";
  const tapToUploadLabel =
    translations?.tapToUpload ||
    translations?.uploadFiles ||
    "Tap to upload files";
  const maxFilesReachedLabel =
    translations?.maxFilesReached || "Maximum {max} files reached";
  const anyFileTypeLabel =
    translations?.anyFileType || "Any file type supported";
  const maxFileSizeTemplate = translations?.maxFileSize || "Max {size}MB";
  const filesCountTemplate =
    translations?.filesCount || "{current} of {max} files";
  const closeLabel = translations?.close || "✕";

  const subtitleParts: string[] = [];
  if (field.validation?.maxFileSize) {
    subtitleParts.push(
      maxFileSizeTemplate.replace("{size}", String(field.validation.maxFileSize))
    );
  }
  if (maxFiles !== undefined) {
    subtitleParts.push(
      filesCountTemplate
        .replace("{current}", String(uploadedFiles.length))
        .replace("{max}", String(maxFiles))
    );
  }
  const subtitleText =
    subtitleParts.length > 0 ? subtitleParts.join(" · ") : anyFileTypeLabel;

  return (
    <View style={styles.container}>
      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <View style={styles.filesList}>
          {uploadedFiles.map((file, index) => {
            const isImg = isImageFile(file);
            const imageUri = file.uri || file.url || file.base64;

            return (
              <View
                key={`${file.name}-${index}`}
                style={[
                  styles.fileCard,
                  {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.border,
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => isImg && setPreviewFile(file)}
                  style={styles.fileInfo}
                >
                  <View
                    style={[
                      styles.thumbnail,
                      { backgroundColor: `${theme.primary}15` },
                    ]}
                  >
                    {isImg && imageUri ? (
                      <Image
                        source={{ uri: imageUri }}
                        style={styles.thumbnailImage}
                      />
                    ) : (
                      <Text style={styles.fileIcon}>📄</Text>
                    )}
                  </View>
                  <View style={styles.fileMeta}>
                    <Text
                      numberOfLines={1}
                      style={[styles.fileName, { color: theme.text }]}
                    >
                      {file.name}
                    </Text>
                    {file.size > 0 && (
                      <Text
                        style={[
                          styles.fileSize,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {formatFileSize(file.size)}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.6}
                  onPress={() => handleRemoveFile(index)}
                  style={[
                    styles.removeButton,
                    { backgroundColor: `${theme.text}10` },
                  ]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text
                    style={[
                      styles.removeButtonText,
                      { color: theme.textSecondary },
                    ]}
                  >
                    ✕
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      {/* Upload Dropzone / Trigger */}
      {!isAtLimit && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handlePick}
          disabled={isPicking}
          style={[
            styles.dropzone,
            {
              borderColor: theme.border,
              backgroundColor: `${theme.primary}08`,
            },
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: `${theme.primary}18` },
            ]}
          >
            <Text style={styles.uploadIcon}>📤</Text>
          </View>
          <Text style={[styles.mainLabel, { color: theme.text }]}>
            {uploadedFiles.length > 0 ? addMoreFilesLabel : tapToUploadLabel}
          </Text>
          <Text style={[styles.subtitleLabel, { color: theme.textSecondary }]}>
            {subtitleText}
          </Text>
        </TouchableOpacity>
      )}

      {/* Limit Reached Notice */}
      {isAtLimit && (
        <Text style={[styles.limitText, { color: theme.textSecondary }]}>
          {maxFilesReachedLabel.replace("{max}", String(maxFiles))}
        </Text>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <Modal
          visible={Boolean(previewFile)}
          transparent
          animationType="fade"
          onRequestClose={() => setPreviewFile(null)}
        >
          <SafeAreaView style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: theme.background },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text
                  numberOfLines={1}
                  style={[styles.modalTitle, { color: theme.text }]}
                >
                  {previewFile.name}
                </Text>
                <TouchableOpacity
                  onPress={() => setPreviewFile(null)}
                  style={[
                    styles.modalCloseButton,
                    { backgroundColor: `${theme.text}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.modalCloseText,
                      { color: theme.text },
                    ]}
                  >
                    {closeLabel}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalImageContainer}>
                {isImageFile(previewFile) &&
                (previewFile.uri || previewFile.url || previewFile.base64) ? (
                  <Image
                    source={{
                      uri:
                        previewFile.uri ||
                        previewFile.url ||
                        previewFile.base64,
                    }}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.modalDocFallback}>
                    <Text style={styles.modalDocIcon}>📄</Text>
                    <Text style={[styles.modalDocName, { color: theme.text }]}>
                      {previewFile.name}
                    </Text>
                    <Text
                      style={[
                        styles.fileSize,
                        { color: theme.textSecondary, marginTop: 4 },
                      ]}
                    >
                      {formatFileSize(previewFile.size)}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
