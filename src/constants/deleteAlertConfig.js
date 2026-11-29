/**
 * Centralized theme tokens and variant presets for delete confirmation alerts.
 * Update this file to adjust the appearance or copy of delete alerts app-wide.
 */
export const DELETE_ALERT_THEME = {
    modalWidth: 440,
    borderRadius: 14,
    dangerColor: "#ff4d4f",
    dangerBg: "#fff1f0",
    dangerBorder: "#ffccc7",
    dangerHalo: "rgba(255, 77, 79, 0.08)",
    warningBg: "#fff2f0",
    warningBorder: "#ffccc7",
    warningText: "#cf1322",
    cardBg: "#fafafa",
    cardBorder: "#f0f0f0",
    buttonRadius: 8,
};

export const DELETE_ALERT_VARIANTS = {
    default: {
        title: "Confirm Delete?",
        description: "Are you sure you want to delete this item? Please confirm before proceeding.",
        okText: "Yes, Delete",
        cancelText: "No, Cancel",
        badgeText: "Delete Action",
        badgeColor: "error",
        warningNote: null,
    },
    trash: {
        title: "Move to Trash?",
        description: "Are you sure you want to move this item to trash? You can restore it later from the trash list.",
        okText: "Yes, Move to Trash",
        cancelText: "No, Cancel",
        badgeText: "Move to Trash",
        badgeColor: "warning",
        warningNote: null,
    },
    permanent: {
        title: "Delete Permanently?",
        description: "Are you sure you want to permanently delete this record? This action cannot be undone.",
        okText: "Yes, Delete Permanently",
        cancelText: "No, Cancel",
        badgeText: "Permanent Delete",
        badgeColor: "error",
        warningNote: "Once deleted, this record cannot be recovered.",
    },
    bulk: {
        title: "Delete Selected Items?",
        description: "Are you sure you want to delete all selected items? Please review your selection before confirming.",
        okText: "Yes, Delete All",
        cancelText: "No, Cancel",
        badgeText: "Bulk Delete",
        badgeColor: "error",
        warningNote: "Multiple records will be affected by this delete action.",
    },
};

export const resolveDeleteAlertConfig = (options = {}) => {
    const {
        variant = "default",
        title,
        description,
        okText,
        cancelText,
        badgeText,
        badgeColor,
        warningNote,
        showBadge = true,
        ...rest
    } = options;

    const preset = DELETE_ALERT_VARIANTS[variant] || DELETE_ALERT_VARIANTS.default;

    return {
        ...rest,
        variant,
        title: title ?? preset.title,
        description: description ?? preset.description,
        okText: okText ?? preset.okText,
        cancelText: cancelText ?? preset.cancelText,
        badgeText: badgeText ?? preset.badgeText,
        badgeColor: badgeColor ?? preset.badgeColor,
        warningNote: warningNote !== undefined ? warningNote : preset.warningNote,
        showBadge,
    };
};
