import { DeleteOutlined } from "@ant-design/icons";
import { Button, Tooltip } from "antd";
import useDeleteAlert from "../../hooks/useDeleteAlert";

/**
 * Declarative delete trigger wrapper — drop-in replacement for AntD <Popconfirm>
 * on delete actions across tables, cards, and toolbars.
 */
const DeleteAlert = ({
    children,
    onConfirm,
    onCancel,
    variant = "default",
    title,
    description,
    okText,
    cancelText,
    badgeText,
    badgeColor,
    warningNote,
    showBadge = true,
    entity,
    itemName,
    count,
    details,
    width,
    disabled = false,
    block = false,
    tooltip,
    ...triggerProps
}) => {
    const { confirmDelete } = useDeleteAlert();

    const isBlock = Boolean(block || children?.props?.block);

    const handleTriggerClick = (e) => {
        triggerProps.onClick?.(e);
        if (disabled) return;
        e?.stopPropagation?.();

        confirmDelete({
            variant,
            title,
            description,
            okText,
            cancelText,
            badgeText,
            badgeColor,
            warningNote,
            showBadge,
            entity,
            itemName,
            count,
            details,
            width,
            onConfirm,
            onCancel,
        });
    };

    const defaultButton = (
        <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            disabled={disabled}
        />
    );

    const content = children ?? (
        tooltip ? <Tooltip title={tooltip}>{defaultButton}</Tooltip> : defaultButton
    );

    return (
        <span
            {...triggerProps}
            onClick={handleTriggerClick}
            style={{
                display: isBlock ? "flex" : "inline-flex",
                width: isBlock ? "100%" : undefined,
                ...triggerProps.style,
            }}
        >
            {content}
        </span>
    );
};

export default DeleteAlert;
