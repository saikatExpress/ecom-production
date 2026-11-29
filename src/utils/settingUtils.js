/**
 * Normalize dynamic dropdown/select options from backend setting records
 * into Ant Design Select `{ label, value }` format.
 */
export const normalizeSettingOptions = (options, fallbackOptions = []) => {
    if (!Array.isArray(options) || options.length === 0) {
        return fallbackOptions;
    }

    return options
        .map((opt) => {
            if (opt && typeof opt === "object") {
                const label = String(opt.label ?? opt.value ?? "").trim();
                const value = opt.value ?? label;
                return label || value ? { label: label || String(value), value } : null;
            }
            const str = String(opt ?? "").trim();
            return str ? { label: str, value: str } : null;
        })
        .filter(Boolean);
};

export const isDropdownSettingType = (type) => type === "dropdown" || type === "select";
