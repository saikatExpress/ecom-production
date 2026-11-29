import { useCallback, useRef, useState } from "react";
import DeleteAlertModal from "../components/common/DeleteAlertModal";
import { DeleteAlertContext } from "./deleteAlertContextInstance";

const INITIAL_STATE = {
    open: false,
    loading: false,
    options: {},
};

/**
 * Global provider rendering a single consistent delete confirmation modal
 * for the entire application.
 */
export function DeleteAlertProvider({ children }) {
    const [alertState, setAlertState] = useState(INITIAL_STATE);
    const optionsRef = useRef({});
    const resolverRef = useRef(null);
    const busyRef = useRef(false);

    const resolvePending = useCallback((value) => {
        if (resolverRef.current) {
            const resolve = resolverRef.current;
            resolverRef.current = null;
            resolve(value);
        }
    }, []);

    const closeModal = useCallback((confirmed) => {
        busyRef.current = false;
        setAlertState(INITIAL_STATE);
        resolvePending(confirmed);
    }, [resolvePending]);

    const confirmDelete = useCallback((options = {}) => {
        resolvePending(false);

        optionsRef.current = options;
        busyRef.current = false;

        setAlertState({
            open: true,
            loading: false,
            options,
        });

        return new Promise((resolve) => {
            resolverRef.current = resolve;
        });
    }, [resolvePending]);

    const handleCancel = useCallback(() => {
        if (busyRef.current) return;
        const onCancel = optionsRef.current?.onCancel;
        closeModal(false);
        if (typeof onCancel === "function") {
            onCancel();
        }
    }, [closeModal]);

    const handleConfirm = useCallback(async () => {
        if (busyRef.current) return;
        const onConfirm = optionsRef.current?.onConfirm;

        if (typeof onConfirm !== "function") {
            closeModal(true);
            return;
        }

        busyRef.current = true;
        setAlertState((prev) => ({ ...prev, loading: true }));

        try {
            const result = await onConfirm();
            if (result === false) {
                busyRef.current = false;
                setAlertState((prev) => ({ ...prev, loading: false }));
                return;
            }
            closeModal(true);
        } catch (error) {
            console.error("Delete confirmation error:", error);
            busyRef.current = false;
            setAlertState((prev) => ({ ...prev, loading: false }));
        }
    }, [closeModal]);

    return (
        <DeleteAlertContext.Provider value={{ confirmDelete }}>
            {children}
            <DeleteAlertModal
                {...alertState.options}
                open={alertState.open}
                loading={alertState.loading}
                onConfirm={handleConfirm}
                onCancel={handleCancel}
            />
        </DeleteAlertContext.Provider>
    );
}

export default DeleteAlertProvider;
