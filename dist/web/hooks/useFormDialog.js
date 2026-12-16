"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFormDialog = useFormDialog;
const react_1 = require("react");
function useFormDialog(dialogRef, isOpen, onDismiss, onEscapeCancel) {
    (0, react_1.useEffect)(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        if (isOpen) {
            if (!dialog.open) {
                dialog.showModal();
            }
            dialog.scrollTop = 0;
        }
        else if (dialog.open) {
            dialog.close();
        }
    }, [dialogRef, isOpen]);
    (0, react_1.useEffect)(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        }
        else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);
    (0, react_1.useEffect)(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        const handleCancel = (event) => {
            if (onEscapeCancel && onEscapeCancel()) {
                event.preventDefault();
            }
        };
        dialog.addEventListener("cancel", handleCancel);
        const handleClose = () => {
            if (isOpen)
                onDismiss(null);
        };
        dialog.addEventListener("close", handleClose);
        const handleBackdropClick = (event) => {
            if (event.target !== dialog)
                return;
            const rect = dialog.getBoundingClientRect();
            const isInside = rect.top <= event.clientY &&
                event.clientY <= rect.top + rect.height &&
                rect.left <= event.clientX &&
                event.clientX <= rect.left + rect.width;
            if (!isInside)
                onDismiss(null);
        };
        dialog.addEventListener("click", handleBackdropClick);
        const handleDialogScroll = () => {
            if (dialog.scrollTop !== 0) {
                dialog.scrollTop = 0;
            }
        };
        dialog.addEventListener("scroll", handleDialogScroll);
        return () => {
            dialog.removeEventListener("cancel", handleCancel);
            dialog.removeEventListener("close", handleClose);
            dialog.removeEventListener("click", handleBackdropClick);
            dialog.removeEventListener("scroll", handleDialogScroll);
        };
    }, [dialogRef, isOpen, onDismiss, onEscapeCancel]);
}
//# sourceMappingURL=useFormDialog.js.map