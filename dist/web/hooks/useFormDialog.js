"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFormDialog = useFormDialog;
const react_1 = require("react");
function useFormDialog(dialogRef, activeModule, setActiveModule) {
    (0, react_1.useEffect)(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        if (activeModule) {
            dialog.showModal();
            dialog.scrollTop = 0;
        }
        else {
            dialog.close();
        }
    }, [activeModule]);
    (0, react_1.useEffect)(() => {
        if (activeModule) {
            document.body.style.overflow = "hidden";
        }
        else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [activeModule]);
    (0, react_1.useEffect)(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        const handleClose = () => {
            if (activeModule)
                setActiveModule(null);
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
                setActiveModule(null);
        };
        dialog.addEventListener("click", handleBackdropClick);
        const handleDialogScroll = () => {
            if (dialog.scrollTop !== 0) {
                dialog.scrollTop = 0;
            }
        };
        dialog.addEventListener("scroll", handleDialogScroll);
        return () => {
            dialog.removeEventListener("close", handleClose);
            dialog.removeEventListener("click", handleBackdropClick);
            dialog.removeEventListener("scroll", handleDialogScroll);
        };
    }, [activeModule]);
}
//# sourceMappingURL=useFormDialog.js.map