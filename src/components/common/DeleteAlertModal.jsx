import { DeleteOutlined, ExclamationCircleFilled, WarningOutlined } from "@ant-design/icons";
import { Button, Flex, Modal, Tag, Typography } from "antd";
import { DELETE_ALERT_THEME, resolveDeleteAlertConfig } from "../../constants/deleteAlertConfig";

const { Title, Text } = Typography;

const ANIMATION_STYLES = `
    @keyframes erp-delete-alert-pop {
        0% { transform: scale(0.85); opacity: 0.4; }
        70% { transform: scale(1.05); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
    }
    .erp-delete-alert-badge {
        animation: erp-delete-alert-pop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
`;

/**
 * Shared confirmation modal strictly for delete actions across the ERP.
 * Styled consistently via DELETE_ALERT_THEME and DELETE_ALERT_VARIANTS.
 */
const DeleteAlertModal = ({
    open = false,
    loading = false,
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
    details = [],
    width,
}) => {
    const config = resolveDeleteAlertConfig({
        variant,
        title,
        description,
        okText,
        cancelText,
        badgeText,
        badgeColor,
        warningNote,
        showBadge,
    });

    const hasCount = count !== undefined && count !== null;
    const hasDetailsList = Array.isArray(details) && details.length > 0;
    const hasSummaryCard = Boolean(entity || itemName || hasCount || hasDetailsList);
    const isHighRisk = config.variant === "permanent" || config.variant === "bulk";

    return (
        <Modal
            open={open}
            onCancel={() => {
                if (!loading && onCancel) {
                    onCancel();
                }
            }}
            footer={null}
            centered
            destroyOnHidden
            closable={!loading}
            mask={{ closable: !loading }}
            keyboard={!loading}
            width={width || DELETE_ALERT_THEME.modalWidth}
            styles={{
                body: { padding: "26px 22px 22px" },
                container: { borderRadius: DELETE_ALERT_THEME.borderRadius },
            }}
        >
            <style>{ANIMATION_STYLES}</style>

            <div style={{ textAlign: "center" }}>
                {/* Layered Delete Icon Badge */}
                <div
                    className="erp-delete-alert-badge"
                    style={{
                        position: "relative",
                        width: 74,
                        height: 74,
                        borderRadius: "50%",
                        backgroundColor: DELETE_ALERT_THEME.dangerHalo,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 16px",
                    }}
                >
                    <div
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: "50%",
                            backgroundColor: DELETE_ALERT_THEME.dangerBg,
                            border: `1.5px solid ${DELETE_ALERT_THEME.dangerBorder}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <DeleteOutlined
                            style={{
                                fontSize: 25,
                                color: DELETE_ALERT_THEME.dangerColor,
                            }}
                        />
                    </div>

                    {isHighRisk && (
                        <ExclamationCircleFilled
                            style={{
                                position: "absolute",
                                right: 4,
                                bottom: 4,
                                fontSize: 18,
                                color: DELETE_ALERT_THEME.dangerColor,
                                backgroundColor: "#fff",
                                borderRadius: "50%",
                            }}
                        />
                    )}
                </div>

                {/* Title & Description */}
                <Title level={4} style={{ margin: "0 0 8px", color: "#1f1f1f" }}>
                    {config.title}
                </Title>
                <Text
                    type="secondary"
                    style={{
                        fontSize: 13,
                        lineHeight: 1.55,
                        display: "block",
                        marginBottom: hasSummaryCard || config.warningNote ? 18 : 24,
                    }}
                >
                    {config.description}
                </Text>

                {/* Optional Item / Entity Summary Card */}
                {hasSummaryCard && (
                    <div
                        style={{
                            background: DELETE_ALERT_THEME.cardBg,
                            border: `1px solid ${DELETE_ALERT_THEME.cardBorder}`,
                            borderRadius: 10,
                            padding: "12px 16px",
                            textAlign: "left",
                            marginBottom: config.warningNote ? 14 : 22,
                        }}
                    >
                        {entity && (
                            <Flex justify="space-between" align="center" gap={12} style={{ marginBottom: 8 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    Target:
                                </Text>
                                <Text strong style={{ fontSize: 13 }}>
                                    {entity}
                                </Text>
                            </Flex>
                        )}

                        {itemName && (
                            <Flex justify="space-between" align="center" gap={12} style={{ marginBottom: 8 }}>
                                <Text type="secondary" style={{ fontSize: 12, flexShrink: 0 }}>
                                    Item:
                                </Text>
                                <Text
                                    strong
                                    ellipsis={{ tooltip: typeof itemName === "string" ? itemName : undefined }}
                                    style={{ fontSize: 13, color: "#1f1f1f", maxWidth: 240, textAlign: "right" }}
                                >
                                    {itemName}
                                </Text>
                            </Flex>
                        )}

                        {hasCount && (
                            <Flex justify="space-between" align="center" gap={12} style={{ marginBottom: 8 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    Selected:
                                </Text>
                                <Tag color="red" style={{ margin: 0, fontWeight: 600 }}>
                                    {count} {count === 1 ? "item" : "items"}
                                </Tag>
                            </Flex>
                        )}

                        {hasDetailsList &&
                            details.map((row, idx) => (
                                <Flex
                                    key={`${row.label}-${idx}`}
                                    justify="space-between"
                                    align="center"
                                    gap={12}
                                    style={{
                                        marginBottom: config.showBadge || idx < details.length - 1 ? 8 : 0,
                                    }}
                                >
                                    <Text type="secondary" style={{ fontSize: 12, flexShrink: 0 }}>
                                        {row.label}:
                                    </Text>
                                    {row.color ? (
                                        <Tag color={row.color} style={{ margin: 0 }}>
                                            {row.value}
                                        </Tag>
                                    ) : (
                                        <Text
                                            strong
                                            copyable={row.copyable}
                                            ellipsis={{ tooltip: typeof row.value === "string" ? row.value : undefined }}
                                            style={{ fontSize: 12, maxWidth: 230, textAlign: "right" }}
                                        >
                                            {row.value}
                                        </Text>
                                    )}
                                </Flex>
                            ))}

                        {config.showBadge && (
                            <Flex justify="space-between" align="center" gap={12}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    Action:
                                </Text>
                                <Tag color={config.badgeColor} style={{ margin: 0, fontWeight: 600 }}>
                                    {config.badgeText}
                                </Tag>
                            </Flex>
                        )}
                    </div>
                )}

                {/* Warning Note Banner for high-risk deletions */}
                {config.warningNote && (
                    <Flex
                        align="center"
                        justify="center"
                        gap={8}
                        style={{
                            background: DELETE_ALERT_THEME.warningBg,
                            border: `1px solid ${DELETE_ALERT_THEME.warningBorder}`,
                            borderRadius: 8,
                            padding: "8px 12px",
                            marginBottom: 22,
                            color: DELETE_ALERT_THEME.warningText,
                            fontSize: 12,
                            fontWeight: 500,
                        }}
                    >
                        <WarningOutlined style={{ fontSize: 14, flexShrink: 0 }} />
                        <span>{config.warningNote}</span>
                    </Flex>
                )}

                {/* Action Buttons */}
                <Flex gap={12} justify="center">
                    <Button
                        size="large"
                        style={{ flex: 1, borderRadius: DELETE_ALERT_THEME.buttonRadius }}
                        onClick={onCancel}
                        disabled={loading}
                    >
                        {config.cancelText}
                    </Button>
                    <Button
                        type="primary"
                        danger
                        size="large"
                        style={{ flex: 1, borderRadius: DELETE_ALERT_THEME.buttonRadius, fontWeight: 600 }}
                        icon={<DeleteOutlined />}
                        loading={loading}
                        onClick={onConfirm}
                    >
                        {config.okText}
                    </Button>
                </Flex>
            </div>
        </Modal>
    );
};

export default DeleteAlertModal;
