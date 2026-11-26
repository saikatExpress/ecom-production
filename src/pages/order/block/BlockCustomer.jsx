import { ClearOutlined, EyeOutlined, FilterOutlined, GlobalOutlined, KeyOutlined, PhoneOutlined, ReloadOutlined, SearchOutlined, StopOutlined, UnlockOutlined } from "@ant-design/icons";
import { Badge, Breadcrumb, Button, Card, Descriptions, Flex, Input, Modal, notification, Select, Space, Table, Tag, Tooltip, Typography, message } from "antd";
import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";
import usePermissions from "../../../hooks/usePermissions";
import useTitle from "../../../hooks/useTitle";
import { getDatas, patchData } from "../../../services/request";

const { Title, Text } = Typography;

const BlockCustomer = () => {
    // Hook
    useTitle("Block Customer List");
    const { hasPermission } = usePermissions();

    // Data States
    const [blockUsers, setBlockUsers] = useState([]);
    const [loading, setLoading]       = useState(false);

    // Search & Filter States
    const [phoneSearchInput, setPhoneSearchInput] = useState("");
    const [filters, setFilters] = useState({
        phoneNumber: "",
        type: undefined,
        source: undefined,
        blockType: undefined,
        isActive: undefined,
    });

    // Pagination State
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 15,
        total: 0,
    });

    // Details Modal State
    const [selectedRecord, setSelectedRecord]         = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

    // Unblock Modal State
    const [unblockModalOpen, setUnblockModalOpen]     = useState(false);
    const [unblockRecord, setUnblockRecord]           = useState(null);
    const [unblocking, setUnblocking]                 = useState(false);

    // Fetch Block Users from API
    const fetchBlockUsers = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.current,
                paginate_size: pagination.pageSize,
            };

            if (filters.phoneNumber) {
                params.phone_number = filters.phoneNumber.trim();
            }
            if (filters.type) {
                params.type = filters.type;
            }
            if (filters.source) {
                params.source = filters.source;
            }
            if (filters.blockType) {
                params.block_type = filters.blockType;
            }
            if (filters.isActive !== undefined && filters.isActive !== null && filters.isActive !== "") {
                params.is_active = filters.isActive;
            }

            const res = await getDatas("/admin/block-user", params);

            if (res?.success) {
                const items = res?.data?.items || res?.data?.data || (Array.isArray(res?.data) ? res.data : []);
                setBlockUsers(items);

                const pag = res?.data?.pagination;
                if (pag) {
                    setPagination((prev) => ({
                        ...prev,
                        current: pag.current_page ?? prev.current,
                        pageSize: pag.per_page ?? prev.pageSize,
                        total: pag.total ?? 0,
                    }));
                } else if (res?.data?.total !== undefined) {
                    setPagination((prev) => ({
                        ...prev,
                        current: res.data.current_page ?? prev.current,
                        pageSize: res.data.per_page ?? prev.pageSize,
                        total: res.data.total ?? 0,
                    }));
                }
            } else {
                message.error(res?.message || "Failed to load block user list");
            }
        } catch (error) {
            console.error("Failed to fetch block users:", error);
            message.error(error?.response?.data?.message || "An error occurred while fetching block users");
        } finally {
            setLoading(false);
        }
    }, [pagination.current, pagination.pageSize, filters]);

    useEffect(() => {
        fetchBlockUsers();
    }, [fetchBlockUsers]);

    // Handle Phone Search Submit
    const handlePhoneSearch = (value) => {
        setFilters((prev) => ({ ...prev, phoneNumber: value }));
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    // Handle Individual Filter Change
    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    // Reset All Filters
    const handleResetFilters = () => {
        setPhoneSearchInput("");
        setFilters({
            phoneNumber: "",
            type: undefined,
            source: undefined,
            blockType: undefined,
            isActive: undefined,
        });
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    // Manual Refresh
    const handleRefresh = () => {
        fetchBlockUsers();
    };

    // Table Pagination Change
    const handleTableChange = (pag) => {
        setPagination((prev) => ({
            ...prev,
            current: pag.current,
            pageSize: pag.pageSize,
        }));
    };

    // Open Details Modal
    const handleViewDetails = (record) => {
        setSelectedRecord(record);
        setIsDetailsModalOpen(true);
    };

    // Open Unblock Modal
    const handleOpenUnblockModal = (record) => {
        setUnblockRecord(record);
        setUnblockModalOpen(true);
    };

    // Confirm Unblock
    const handleConfirmUnblock = async () => {
        if (!unblockRecord?.id) return;
        setUnblocking(true);
        try {
            const res = await patchData(`/admin/block-user/${unblockRecord.id}/unblock`);
            if (res?.success) {
                const cleanMsg = (res?.message || "Customer unblocked successfully.").replace(/^'|'$/g, "");
                notification.success({
                    message: "Customer Unblocked",
                    description: cleanMsg,
                    placement: "topRight",
                    duration: 4,
                });
                setUnblockModalOpen(false);
                setUnblockRecord(null);
                fetchBlockUsers();
            } else {
                const errorMsg = (res?.message || "Failed to unblock customer.").replace(/^'|'$/g, "");
                notification.error({
                    message: "Unblock Failed",
                    description: errorMsg,
                    placement: "topRight",
                    duration: 5,
                });
            }
        } catch (error) {
            console.error("Failed to unblock customer:", error);
            const errorMsg = (error?.response?.data?.message || "An error occurred while unblocking customer.").replace(/^'|'$/g, "");
            notification.error({
                message: "Unblock Failed",
                description: errorMsg,
                placement: "topRight",
                duration: 5,
            });
        } finally {
            setUnblocking(false);
        }
    };

    const hasActiveFilters = Boolean(
        filters.phoneNumber ||
        filters.type ||
        filters.source ||
        filters.blockType ||
        filters.isActive !== undefined
    );

    // Columns Configuration
    const columns = 
    [
        {
            title: "SL",
            key: "sl",
            width: 65,
            align: "center",
            render: (_, __, index) => (pagination.current - 1) * pagination.pageSize + index + 1,
        },
        {
            title: "Blocked Target",
            key: "value",
            render: (_, record) => {
                let icon = <StopOutlined style={{ color: "#ff4d4f" }} />;
                let typeColor = "default";
                let typeLabel = record.type;
                if (record.type === "phone") {
                    icon = <PhoneOutlined style={{ color: "#1677ff" }} />;
                    typeColor = "blue";
                    typeLabel = "Phone";
                } else if (record.type === "ip") {
                    icon = <GlobalOutlined style={{ color: "#722ed1" }} />;
                    typeColor = "purple";
                    typeLabel = "IP Address";
                } else if (record.type === "user_token") {
                    icon = <KeyOutlined style={{ color: "#13c2c2" }} />;
                    typeColor = "cyan";
                    typeLabel = "User Token";
                }

                return (
                    <Space direction="vertical" size={2}>
                        <Space size={6}>
                            {icon}
                            <Text strong copyable={{ text: record.value }} style={{ fontSize: 13 }}>
                                {record.value}
                            </Text>
                        </Space>
                        <Tag color={typeColor} style={{ width: "fit-content", textTransform: "capitalize", fontSize: 11 }}>
                            {typeLabel}
                        </Tag>
                    </Space>
                );
            },
        },
        {
            title: "Reason",
            dataIndex: "reason",
            key: "reason",
            render: (reason) => {
                if (!reason) return <Text type="secondary">—</Text>;
                const formatted = reason.replace(/_/g, " ");
                return (
                    <Tag color="orange" style={{ textTransform: "capitalize", fontSize: 12, padding: "2px 8px" }}>
                        {formatted}
                    </Tag>
                );
            },
        },
        {
            title: "Block Type",
            dataIndex: "block_type",
            key: "block_type",
            align: "center",
            width: 120,
            render: (type) => (
                type === "permanent" ? (
                    <Tag color="error" style={{ textTransform: "capitalize", fontWeight: 600 }}>
                        Permanent
                    </Tag>
                ) : (
                    <Tag color="warning" style={{ textTransform: "capitalize", fontWeight: 600 }}>
                        Temporary
                    </Tag>
                )
            ),
        },
        {
            title: "Source",
            dataIndex: "source",
            key: "source",
            align: "center",
            width: 100,
            render: (source) => (
                source === "system" ? (
                    <Tag color="geekblue" style={{ textTransform: "capitalize" }}>
                        System
                    </Tag>
                ) : (
                    <Tag color="gold" style={{ textTransform: "capitalize" }}>
                        Admin
                    </Tag>
                )
            ),
        },
        {
            title: "Expires At",
            dataIndex: "expires_at",
            key: "expires_at",
            render: (date, record) => {
                if (record.block_type === "permanent" || !date) {
                    return <Tag color="default">Never (Permanent)</Tag>;
                }
                const isExpired = dayjs().isAfter(dayjs(date));
                return (
                    <Space direction="vertical" size={0}>
                        <Text style={{ fontSize: 12, color: isExpired ? "#ff4d4f" : "inherit" }}>
                            {dayjs(date).format("DD MMM YYYY, hh:mm A")}
                        </Text>
                        {isExpired && (
                            <Tag color="default" style={{ fontSize: 10, lineHeight: "14px", padding: "0 4px", width: "fit-content" }}>
                                Expired
                            </Tag>
                        )}
                    </Space>
                );
            },
        },
        {
            title: "Status",
            dataIndex: "is_active",
            key: "is_active",
            align: "center",
            width: 110,
            render: (isActive) => (
                isActive ? (
                    <Badge status="error" text={<Text strong style={{ color: "#cf1322" }}>Active</Text>} />
                ) : (
                    <Badge status="default" text={<Text type="secondary">Inactive</Text>} />
                )
            ),
        },
        {
            title: "Blocked At",
            dataIndex: "created_at",
            key: "created_at",
            render: (date) => (
                date ? (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                        {dayjs(date).format("DD MMM YYYY, hh:mm A")}
                    </Text>
                ) : "—"
            ),
        },
        {
            title: "Action",
            key: "action",
            align: "center",
            width: 100,
            render: (_, record) => (
                <Space size={2}>
                    <Tooltip title="View Details">
                        <Button
                            type="text"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetails(record)}
                            style={{ color: "#1677ff" }}
                        />
                    </Tooltip>
                    {Boolean(record.is_active) && (
                        <Tooltip title="Unblock Customer">
                            <Button
                                type="text"
                                size="small"
                                icon={<UnlockOutlined />}
                                onClick={() => handleOpenUnblockModal(record)}
                                style={{ color: "#52c41a" }}
                            />
                        </Tooltip>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <>
            <Breadcrumb
                items={[
                    { title: "Dashboard" },
                    { title: "Fake Order Solutions" },
                    { title: "Block Customers" },
                ]}
                style={{ marginBottom: 16 }}
            />

            <Card
                title={
                    <Flex justify="space-between" align="center" wrap="wrap" gap="small">
                        <Space align="center" size="small">
                            <Title level={4} style={{ margin: 0 }}>
                                Block Customer List
                            </Title>
                            <Tag color="error" style={{ borderRadius: 10 }}>
                                {pagination.total} Blocked
                            </Tag>
                        </Space>
                        <Space>
                            <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={loading}>
                                Refresh
                            </Button>
                        </Space>
                    </Flex>
                }
            >
                {/* Search & Filters Toolbar */}
                <Card
                    type="inner"
                    title={
                        <Space>
                            <FilterOutlined />
                            <span>Filters & Search</span>
                        </Space>
                    }
                    style={{ marginBottom: 16, backgroundColor: "#fafafa" }}
                    styles={{ body: { padding: "16px" } }}
                >
                    <Flex wrap="wrap" gap="small" align="center">
                        {/* Search by Phone Number */}
                        <Input.Search
                            placeholder="Search by phone number..."
                            allowClear
                            enterButton={<SearchOutlined />}
                            style={{ minWidth: 220, maxWidth: 300 }}
                            value={phoneSearchInput}
                            onChange={(e) => setPhoneSearchInput(e.target.value)}
                            onSearch={handlePhoneSearch}
                        />

                        {/* Entity Type Filter */}
                        <Select
                            placeholder="Type"
                            allowClear
                            style={{ width: 140 }}
                            value={filters.type}
                            onChange={(val) => handleFilterChange("type", val)}
                            options={[
                                { value: "phone", label: "Phone" },
                                { value: "ip", label: "IP Address" },
                                { value: "user_token", label: "User Token" },
                            ]}
                        />

                        {/* Source Filter */}
                        <Select
                            placeholder="Source"
                            allowClear
                            style={{ width: 130 }}
                            value={filters.source}
                            onChange={(val) => handleFilterChange("source", val)}
                            options={[
                                { value: "system", label: "System" },
                                { value: "admin", label: "Admin" },
                            ]}
                        />

                        {/* Block Type Filter */}
                        <Select
                            placeholder="Block Type"
                            allowClear
                            style={{ width: 140 }}
                            value={filters.blockType}
                            onChange={(val) => handleFilterChange("blockType", val)}
                            options={[
                                { value: "temporary", label: "Temporary" },
                                { value: "permanent", label: "Permanent" },
                            ]}
                        />

                        {/* Status / Is Active Filter */}
                        <Select
                            placeholder="Status"
                            allowClear
                            style={{ width: 130 }}
                            value={filters.isActive}
                            onChange={(val) => handleFilterChange("isActive", val)}
                            options={[
                                { value: "1", label: "Active" },
                                { value: "0", label: "Inactive" },
                            ]}
                        />

                        {/* Reset Filters Button */}
                        {hasActiveFilters && (
                            <Button icon={<ClearOutlined />} onClick={handleResetFilters}>
                                Reset
                            </Button>
                        )}
                    </Flex>
                </Card>

                {/* Blocked Users Table */}
                <Table
                    columns={columns}
                    dataSource={blockUsers}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "15", "25", "50", "100"],
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                    }}
                    onChange={handleTableChange}
                    scroll={{ x: 1000 }}
                />
            </Card>

            {/* View Details Modal */}
            <Modal
                title={
                    <Space>
                        <StopOutlined style={{ color: "#ff4d4f" }} />
                        <span>Blocked Customer Details</span>
                    </Space>
                }
                open={isDetailsModalOpen}
                onCancel={() => setIsDetailsModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsDetailsModalOpen(false)}>
                        Close
                    </Button>,
                    Boolean(selectedRecord?.is_active) && (
                        <Button
                            key="unblock"
                            type="primary"
                            style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
                            icon={<UnlockOutlined />}
                            onClick={() => {
                                const rec = selectedRecord;
                                setIsDetailsModalOpen(false);
                                handleOpenUnblockModal(rec);
                            }}
                        >
                            Unblock Customer
                        </Button>
                    )
                ]}
                width={650}
            >
                {selectedRecord && (
                    <Descriptions bordered column={1} size="small" style={{ marginTop: 16 }}>
                        <Descriptions.Item label="ID">
                            <Text strong>#{selectedRecord.id}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Target Type">
                            <Tag color={selectedRecord.type === "phone" ? "blue" : selectedRecord.type === "ip" ? "purple" : "cyan"} style={{ textTransform: "capitalize" }}>
                                {selectedRecord.type}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Target Value">
                            <Text copyable strong style={{ wordBreak: "break-all" }}>
                                {selectedRecord.value}
                            </Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Reason">
                            <Text style={{ textTransform: "capitalize" }}>
                                {selectedRecord.reason ? selectedRecord.reason.replace(/_/g, " ") : "—"}
                            </Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Block Type">
                            <Tag color={selectedRecord.block_type === "permanent" ? "error" : "warning"} style={{ textTransform: "capitalize" }}>
                                {selectedRecord.block_type}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Source">
                            <Tag color={selectedRecord.source === "system" ? "geekblue" : "gold"} style={{ textTransform: "capitalize" }}>
                                {selectedRecord.source}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Status">
                            {selectedRecord.is_active ? (
                                <Badge status="error" text={<Text strong style={{ color: "#cf1322" }}>Active Block</Text>} />
                            ) : (
                                <Badge status="default" text={<Text type="secondary">Inactive</Text>} />
                            )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Expires At">
                            {selectedRecord.block_type === "permanent" || !selectedRecord.expires_at ? (
                                <Tag color="default">Never (Permanent)</Tag>
                            ) : (
                                <Text>{dayjs(selectedRecord.expires_at).format("DD MMMM YYYY, hh:mm:ss A")}</Text>
                            )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Created At">
                            {selectedRecord.created_at ? dayjs(selectedRecord.created_at).format("DD MMMM YYYY, hh:mm:ss A") : "—"}
                        </Descriptions.Item>
                        <Descriptions.Item label="Updated At">
                            {selectedRecord.updated_at ? dayjs(selectedRecord.updated_at).format("DD MMMM YYYY, hh:mm:ss A") : "—"}
                        </Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>

            {/* Sweet Unblock Customer Confirmation Modal */}
            <Modal
                open={unblockModalOpen}
                onCancel={() => {
                    if (!unblocking) {
                        setUnblockModalOpen(false);
                        setUnblockRecord(null);
                    }
                }}
                footer={null}
                centered
                closable={!unblocking}
                width={450}
                styles={{ body: { padding: "24px 20px 20px" } }}
            >
                <div style={{ textAlign: "center" }}>
                    {/* Circle Icon Badge */}
                    <div
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: "50%",
                            backgroundColor: "#f6ffed",
                            border: "2px solid #b7eb8f",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto 16px",
                        }}
                    >
                        <UnlockOutlined style={{ fontSize: 30, color: "#52c41a" }} />
                    </div>

                    <Title level={4} style={{ margin: "0 0 6px", color: "#1f1f1f" }}>
                        Unblock Customer?
                    </Title>
                    <Text type="secondary" style={{ fontSize: 13, display: "block", marginBottom: 20 }}>
                        Are you sure you want to unblock this customer? This will remove the block and allow new orders again.
                    </Text>

                    {/* Customer Info Card */}
                    <div
                        style={{
                            background: "#fafafa",
                            border: "1px solid #f0f0f0",
                            borderRadius: 10,
                            padding: "14px 16px",
                            textAlign: "left",
                            marginBottom: 24,
                        }}
                    >
                        <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Target Type:</Text>
                            <Tag color={unblockRecord?.type === "phone" ? "blue" : unblockRecord?.type === "ip" ? "purple" : "cyan"} style={{ textTransform: "capitalize", margin: 0 }}>
                                {unblockRecord?.type}
                            </Tag>
                        </Flex>
                        <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Target Value:</Text>
                            <Text strong copyable={{ text: unblockRecord?.phone_number || unblockRecord?.value }} style={{ fontSize: 13, wordBreak: "break-all", maxWidth: 220 }}>
                                {unblockRecord?.phone_number || unblockRecord?.value || "N/A"}
                            </Text>
                        </Flex>
                        {unblockRecord?.reason && (
                            <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>Reason:</Text>
                                <Text style={{ fontSize: 12, textTransform: "capitalize" }}>
                                    {unblockRecord.reason.replace(/_/g, " ")}
                                </Text>
                            </Flex>
                        )}
                        <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Block Type:</Text>
                            <Tag color={unblockRecord?.block_type === "permanent" ? "error" : "warning"} style={{ margin: 0, textTransform: "capitalize" }}>
                                {unblockRecord?.block_type}
                            </Tag>
                        </Flex>
                        <Flex justify="space-between" align="center">
                            <Text type="secondary" style={{ fontSize: 12 }}>Current Status:</Text>
                            <Badge status="error" text={<Text strong style={{ color: "#cf1322" }}>Active Block</Text>} />
                        </Flex>
                    </div>

                    {/* Action Buttons */}
                    <Flex gap={12} justify="center">
                        <Button
                            size="large"
                            style={{ flex: 1, borderRadius: 8 }}
                            onClick={() => {
                                setUnblockModalOpen(false);
                                setUnblockRecord(null);
                            }}
                            disabled={unblocking}
                        >
                            No, Cancel
                        </Button>
                        <Button
                            type="primary"
                            size="large"
                            style={{ flex: 1, borderRadius: 8, backgroundColor: "#52c41a", borderColor: "#52c41a" }}
                            icon={<UnlockOutlined />}
                            loading={unblocking}
                            onClick={handleConfirmUnblock}
                        >
                            Yes, Unblock
                        </Button>
                    </Flex>
                </div>
            </Modal>
        </>
    );
};

export default BlockCustomer;
