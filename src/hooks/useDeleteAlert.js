import { useContext } from "react";
import { DeleteAlertContext } from "../context/deleteAlertContextInstance";

/**
 * Access the global delete confirmation alert (`confirmDelete`).
 * Supports both `onConfirm` callbacks and `await confirmDelete(...)`.
 */
export default function useDeleteAlert() {
    const context = useContext(DeleteAlertContext);
    if (!context) {
        throw new Error("useDeleteAlert must be used within <DeleteAlertProvider>");
    }
    return context;
}
