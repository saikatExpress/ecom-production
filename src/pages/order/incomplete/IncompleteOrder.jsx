import { CalendarOutlined, CheckCircleOutlined, ClearOutlined, ClockCircleOutlined, CloseCircleOutlined, DeleteOutlined, DownOutlined, EditOutlined, EnvironmentOutlined, EyeOutlined, FilterOutlined, GlobalOutlined, PauseCircleOutlined, PhoneOutlined, ReloadOutlined, RetweetOutlined, SearchOutlined, ShoppingCartOutlined, WhatsAppOutlined } from "@ant-design/icons";
import { Badge, Breadcrumb, Button, Card, Col, DatePicker, Descriptions, Divider, Dropdown, Flex, Form, Input, Modal, Popconfirm, Row, Select, Space, Table, Tabs, Tag, Tooltip, Typography, message, notification } from "antd";
import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";
import DeleteAlert from "../../../components/common/DeleteAlert";
import useTitle from "../../../hooks/useTitle";
import { deleteData, getDatas, patchData, postData, putData } from "../../../services/request";

const { Title, Text } = Typography;

const statusConfig = {
    pending: { label: "Pending", color: "orange", icon: <ClockCircleOutlined /> },
    on_hold: { label: "On Hold", color: "purple", icon: <PauseCircleOutlined /> },
    cancelled: { label: "Cancelled", color: "error", icon: <CloseCircleOutlined /> },
    converted: { label: "Converted", color: "success", icon: <CheckCircleOutlined /> },
};

const IncompleteOrder = () => {
    // Hook
    useTitle("Incomplete Orders");

    // Data States
    const [orders, setOrders]   = useState([]);
    const [loading, setLoading] = useState(false);
    const [counts, setCounts]   = useState({all: 0,pending: 0,on_hold: 0,cancelled: 0,converted: 0});

    // Dropdown Data States
    const [customerTypes, setCustomerTypes]       = useState([]);
    const [orderSources, setOrderSources]         = useState([]);
    const [deliveryGateways, setDeliveryGateways] = useState([]);
    const [paymentGateways, setPaymentGateways]   = useState([]);

    // Filter States
    const [activeTab, setActiveTab] = useState("all");
    const [searchInput, setSearchInput] = useState("");
    const [filters, setFilters] = useState({
        search             : "",
        customer_type_id   : undefined,
        order_source_id    : undefined,
        delivery_gateway_id: undefined,
        payment_gateway_id : undefined,
        from_date          : null,
        to_date            : null,
    });

    // Pagination State
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 25,
        total: 0,
    });

    // Details Modal State
    const [selectedOrder, setSelectedOrder]     = useState(null);
    const [isModalOpen, setIsModalOpen]         = useState(false);

    // Edit Modal State
    const [editModalOpen, setEditModalOpen]     = useState(false);
    const [editingOrder, setEditingOrder]       = useState(null);
    const [editSubmitting, setEditSubmitting]   = useState(false);
    const [editForm]                            = Form.useForm();

    // Row Selection State
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [bulkUpdating, setBulkUpdating]       = useState(false);

    // Fetch Filter Dropdowns
    useEffect(() => {
        const fetchDropdowns = async () => {
            try {
                const [ctRes, osRes, dgRes, pgRes] = await Promise.allSettled([
                    getDatas("/admin/customer-type/list"),
                    getDatas("/admin/order-source/list"),
                    getDatas("/admin/delivery-gateway/list"),
                    getDatas("/admin/payment-gateway/list"),
                ]);

                if (ctRes.status === "fulfilled" && ctRes.value?.data) {
                    setCustomerTypes(Array.isArray(ctRes.value.data) ? ctRes.value.data : []);
                }
                if (osRes.status === "fulfilled" && osRes.value?.data) {
                    setOrderSources(Array.isArray(osRes.value.data) ? osRes.value.data : []);
                }
                if (dgRes.status === "fulfilled" && dgRes.value?.data) {
                    setDeliveryGateways(Array.isArray(dgRes.value.data) ? dgRes.value.data : []);
                }
                if (pgRes.status === "fulfilled" && pgRes.value?.data) {
                    setPaymentGateways(Array.isArray(pgRes.value.data) ? pgRes.value.data : []);
                }
            } catch (err) {
                console.error("Failed to load filter dropdowns:", err);
            }
        };

        fetchDropdowns();
    }, []);

    // Fetch Incomplete Orders
    const fetchIncompleteOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.current,
                paginate_size: pagination.pageSize,
            };

            if (activeTab && activeTab !== "all") {
                params.status = activeTab;
            }
            if (filters.search) {
                params.search = filters.search.trim();
            }
            if (filters.customer_type_id) {
                params.customer_type_id = filters.customer_type_id;
            }
            if (filters.order_source_id) {
                params.order_source_id = filters.order_source_id;
            }
            if (filters.delivery_gateway_id) {
                params.delivery_gateway_id = filters.delivery_gateway_id;
            }
            if (filters.payment_gateway_id) {
                params.payment_gateway_id = filters.payment_gateway_id;
            }
            if (filters.from_date) {
                params.from_date = filters.from_date;
            }
            if (filters.to_date) {
                params.to_date = filters.to_date;
            }

            const res = await getDatas("/admin/incomplete-order", params);

            if (res?.success && res?.data) {
                const items = res.data.items || res.data.data || (Array.isArray(res.data) ? res.data : []);
                setOrders(items);

                if (res.data.counts) {
                    setCounts(res.data.counts);
                }

                const pag = res.data.pagination || res.data;
                if (pag) {
                    setPagination((prev) => ({
                        ...prev,
                        current: pag.current_page ?? prev.current,
                        pageSize: pag.per_page ?? prev.pageSize,
                        total: pag.total ?? 0,
                    }));
                }
            } else {
                message.error(res?.message || "Failed to load incomplete orders");
            }
        } catch (error) {
            console.error("Failed to fetch incomplete orders:", error);
            message.error(error?.response?.data?.message || "An error occurred while fetching incomplete orders");
        } finally {
            setLoading(false);
        }
    }, [pagination.current, pagination.pageSize, activeTab, filters]);

    useEffect(() => {
        fetchIncompleteOrders();
    }, [fetchIncompleteOrders]);

    // Tab Change
    const handleTabChange = (key) => {
        setActiveTab(key);
        setSelectedRowKeys([]);
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    // Filter Handlers
    const handleSearch = (value) => {
        setFilters((prev) => ({ ...prev, search: value }));
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    const handleDateRangeChange = (dates) => {
        if (dates && dates.length === 2) {
            setFilters((prev) => ({
                ...prev,
                from_date: dates[0].format("YYYY-MM-DD"),
                to_date: dates[1].format("YYYY-MM-DD"),
            }));
        } else {
            setFilters((prev) => ({
                ...prev,
                from_date: null,
                to_date: null,
            }));
        }
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    const handleResetFilters = () => {
        setSearchInput("");
        setSelectedRowKeys([]);
        setFilters({
            search: "",
            customer_type_id: undefined,
            order_source_id: undefined,
            delivery_gateway_id: undefined,
            payment_gateway_id: undefined,
            from_date: null,
            to_date: null,
        });
        setPagination((prev) => ({ ...prev, current: 1 }));
    };

    const handleRefresh = () => {
        fetchIncompleteOrders();
    };

    const handleTableChange = (pag) => {
        setPagination((prev) => ({
            ...prev,
            current: pag.current,
            pageSize: pag.pageSize,
        }));
    };

    const handleViewDetails = (record) => {
        setSelectedOrder(record);
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingOrder(record);
        editForm.setFieldsValue({
            customer_name: record.customer_name || "",
            phone_number: record.phone_number || "",
            shipping_address: record.shipping_address || "",
            customer_type_id: record.customer_type_id || undefined,
            order_source_id: record.order_source_id || undefined,
            delivery_gateway_id: record.delivery_gateway_id || undefined,
            payment_gateway_id: record.payment_gateway_id || undefined,
            status: record.status || "pending",
        });
        setEditModalOpen(true);
    };

    const handleEditSubmit = async (values) => {
        if (!editingOrder) return;
        setEditSubmitting(true);
        try {
            const res = await putData(`/admin/incomplete-order/${editingOrder.id}`, values);
            if (res?.success) {
                message.success(res?.message || "Incomplete order updated successfully!");
                setEditModalOpen(false);
                editForm.resetFields();
                fetchIncompleteOrders();
            } else {
                message.error(res?.message || "Failed to update incomplete order");
            }
        } catch (error) {
            console.error("Update incomplete order error:", error);
            message.error(error?.response?.data?.message || "An error occurred while updating incomplete order");
        } finally {
            setEditSubmitting(false);
        }
    };

    const handleConvert = async (record) => {
        try {
            const res = await postData(`/admin/incomplete-order/${record.id}/convert`);
            if (res?.success) {
                message.success(res?.message || "Incomplete order converted successfully!");
                fetchIncompleteOrders();
            } else {
                message.error(res?.message || "Failed to convert order");
            }
        } catch (error) {
            console.error("Convert incomplete order error:", error);
            message.error(error?.response?.data?.message || "An error occurred while converting order");
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await deleteData(`/admin/incomplete-order/${id}`);
            if (res?.success) {
                setSelectedRowKeys((prev) => prev.filter((key) => key !== id));
                notification.success({
                    title: "Incomplete Order Deleted",
                    description: res?.message || "Incomplete order deleted successfully!",
                    placement: "topRight",
                    duration: 4,
                });
                if (orders.length === 1 && pagination.current > 1) {
                    setPagination((prev) => ({ ...prev, current: prev.current - 1 }));
                } else {
                    fetchIncompleteOrders();
                }
            } else {
                notification.error({
                    title: "Delete Failed",
                    description: res?.message || "Failed to delete incomplete order",
                    placement: "topRight",
                    duration: 5,
                });
            }
        } catch (error) {
            console.error("Delete incomplete order error:", error);
            notification.error({
                title: "Delete Failed",
                description: error?.response?.data?.message || "An error occurred while deleting incomplete order",
                placement: "topRight",
                duration: 5,
            });
        }
    };

    const handleBulkDelete = async () => {
        if (!selectedRowKeys.length) return;
        try {
            const res = await deleteData("/admin/incomplete-order/bulk-delete", {
                data: { ids: selectedRowKeys },
            });
            if (res?.success) {
                const deletedOnPage = orders.filter(
                    (item) => selectedRowKeys.includes(item.id) && item.status !== "converted"
                ).length;
                setSelectedRowKeys([]);
                notification.success({
                    title: "Bulk Delete Completed",
                    description: res?.message || "Selected incomplete orders deleted successfully!",
                    placement: "topRight",
                    duration: 4,
                });
                if (orders.length > 0 && deletedOnPage >= orders.length && pagination.current > 1) {
                    setPagination((prev) => ({ ...prev, current: prev.current - 1 }));
                } else {
                    fetchIncompleteOrders();
                }
            } else {
                notification.error({
                    title: "Bulk Delete Failed",
                    description: res?.message || "Failed to delete selected orders",
                    placement: "topRight",
                    duration: 5,
                });
            }
        } catch (error) {
            console.error("Bulk delete incomplete orders error:", error);
            notification.error({
                title: "Bulk Delete Failed",
                description: error?.response?.data?.message || "An error occurred while deleting selected orders",
                placement: "topRight",
                duration: 5,
            });
        }
    };

    const handleBulkStatusUpdate = async (status) => {
        if (!selectedRowKeys.length) return;
        setBulkUpdating(true);
        try {
            const res = await patchData("/admin/incomplete-order/bulk-status-update", {
                ids: selectedRowKeys,
                status,
            });
            if (res?.success) {
                setSelectedRowKeys([]);
                notification.success({
                    title: "Status Updated",
                    description: res?.message || "Selected incomplete orders status updated successfully!",
                    placement: "topRight",
                    duration: 4,
                });
                fetchIncompleteOrders();
            } else {
                notification.error({
                    title: "Status Update Failed",
                    description: res?.message || "Failed to update status",
                    placement: "topRight",
                    duration: 5,
                });
            }
        } catch (error) {
            console.error("Bulk status update incomplete orders error:", error);
            notification.error({
                title: "Status Update Failed",
                description: error?.response?.data?.message || "An error occurred while updating status",
                placement: "topRight",
                duration: 5,
            });
        } finally {
            setBulkUpdating(false);
        }
    };

    const hasActiveFilters = Boolean(
        filters.search ||
        filters.customer_type_id ||
        filters.order_source_id ||
        filters.delivery_gateway_id ||
        filters.payment_gateway_id ||
        filters.from_date ||
        filters.to_date
    );

    // Status Tab Items
    const tabItems = [
        {
            key: "all",
            label: (
                <Flex align="center" gap={6}>
                    <ShoppingCartOutlined />
                    <span>All</span>
                    <Badge
                        count={counts.all}
                        overflowCount={9999}
                        style={{ backgroundColor: activeTab === "all" ? "#1677ff" : "#d9d9d9" }}
                    />
                </Flex>
            ),
        },
        {
            key: "pending",
            label: (
                <Flex align="center" gap={6}>
                    <ClockCircleOutlined />
                    <span>Pending</span>
                    <Badge
                        count={counts.pending}
                        overflowCount={9999}
                        style={{ backgroundColor: activeTab === "pending" ? "#fa8c16" : "#d9d9d9" }}
                    />
                </Flex>
            ),
        },
        {
            key: "on_hold",
            label: (
                <Flex align="center" gap={6}>
                    <PauseCircleOutlined />
                    <span>On Hold</span>
                    <Badge
                        count={counts.on_hold}
                        overflowCount={9999}
                        style={{ backgroundColor: activeTab === "on_hold" ? "#722ed1" : "#d9d9d9" }}
                    />
                </Flex>
            ),
        },
        {
            key: "cancelled",
            label: (
                <Flex align="center" gap={6}>
                    <CloseCircleOutlined />
                    <span>Cancelled</span>
                    <Badge
                        count={counts.cancelled}
                        overflowCount={9999}
                        style={{ backgroundColor: activeTab === "cancelled" ? "#ff4d4f" : "#d9d9d9" }}
                    />
                </Flex>
            ),
        },
        {
            key: "converted",
            label: (
                <Flex align="center" gap={6}>
                    <CheckCircleOutlined />
                    <span>Converted</span>
                    <Badge
                        count={counts.converted}
                        overflowCount={9999}
                        style={{ backgroundColor: activeTab === "converted" ? "#52c41a" : "#d9d9d9" }}
                    />
                </Flex>
            ),
        },
    ];

    // Table Columns
    const columns = [
        {
            title: "SL",
            key: "sl",
            width: 60,
            align: "center",
            render: (_, __, index) => (pagination.current - 1) * pagination.pageSize + index + 1,
        },
        {
            title: "Request Info",
            key: "request_info",
            width: 190,
            render: (_, record) => (
                <Space direction="vertical" size={2}>
                    {record.order_source?.name && (
                        <div>
                            <Tag color="cyan" style={{ fontSize: 11, margin: 0, padding: "0 6px" }}>
                                {record.order_source.name}
                            </Tag>
                        </div>
                    )}
                    <Text strong copyable={{ text: record.request_key }} style={{ color: "#1677ff", fontSize: 12, fontFamily: "monospace" }}>
                        {record.request_key ? `${record.request_key.substring(0, 16)}...` : "—"}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                        <CalendarOutlined style={{ marginRight: 4 }} />
                        {dayjs(record.created_at).format("DD MMM YYYY, hh:mm A")}
                    </Text>
                </Space>
            ),
        },
        {
            title: "Customer Info",
            key: "customer_info",
            width: 220,
            render: (_, record) => (
                <Space direction="vertical" size={2}>
                    <Flex align="center" gap={6}>
                        <Text strong style={{ fontSize: 13 }}>
                            {record.customer_name || "N/A"}
                        </Text>
                        {record.customer_type?.name && (
                            <Tag color="blue" style={{ fontSize: 10, margin: 0, padding: "0 4px" }}>
                                {record.customer_type.name}
                            </Tag>
                        )}
                    </Flex>
                    <Flex align="center" gap={6}>
                        <Text copyable={{ text: record.phone_number }} style={{ fontSize: 12, color: "#555" }}>
                            <PhoneOutlined style={{ marginRight: 4, color: "#1677ff" }} />
                            {record.phone_number}
                        </Text>
                        {record.phone_number && (
                            <Button
                                type="text"
                                size="small"
                                icon={<WhatsAppOutlined />}
                                style={{ color: "#25D366", padding: 0, height: "auto" }}
                                onClick={() => {
                                    const cleanPhone = record.phone_number.replace(/[^0-9]/g, "");
                                    window.open(`https://wa.me/${cleanPhone}`, "_blank");
                                }}
                            />
                        )}
                    </Flex>
                    {record.shipping_address && (
                        <Text type="secondary" style={{ fontSize: 11 }} ellipsis={{ tooltip: record.shipping_address }}>
                            <EnvironmentOutlined style={{ marginRight: 4 }} />
                            {record.shipping_address}
                        </Text>
                    )}
                    {record.ip_address && (
                        <Text type="secondary" style={{ fontSize: 10, color: "#999" }}>
                            <GlobalOutlined style={{ marginRight: 4 }} />
                            {record.ip_address}
                        </Text>
                    )}
                </Space>
            ),
        },
        {
            title: "Products",
            key: "products",
            width: 260,
            render: (_, record) => {
                const details = record.details || [];
                if (details.length === 0) return <Text type="secondary">No items</Text>;
                const first = details[0];
                const extraCount = details.length - 1;

                return (
                    <Flex align="start" gap={10}>
                        <div
                            style={{
                                width: 44,
                                height: 44,
                                borderRadius: 6,
                                overflow: "hidden",
                                border: "1px solid #f0f0f0",
                                flexShrink: 0,
                                backgroundColor: "#fafafa",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            {first.product_img_path ? (
                                <img
                                    src={first.product_img_path}
                                    alt={first.product_name}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                            ) : (
                                <ShoppingCartOutlined style={{ color: "#bfbfbf", fontSize: 18 }} />
                            )}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <Text
                                strong
                                style={{ fontSize: 12, display: "block", lineHeight: 1.3 }}
                                ellipsis={{ tooltip: first.product_name }}
                            >
                                {first.product_name}
                            </Text>
                            {first.variant_name && (
                                <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
                                    {first.variant_name}
                                </Text>
                            )}
                            <Flex align="center" gap={6} style={{ marginTop: 2 }}>
                                <Text style={{ fontSize: 11, color: "#1677ff", fontWeight: 600 }}>
                                    ৳{first.sell_price} × {first.quantity}
                                </Text>
                                {extraCount > 0 && (
                                    <Tag color="default" style={{ fontSize: 10, margin: 0, padding: "0 4px" }}>
                                        +{extraCount} more
                                    </Tag>
                                )}
                            </Flex>
                        </div>
                    </Flex>
                );
            },
        },
        {
            title: "Amount & Gateway",
            key: "amount",
            width: 180,
            render: (_, record) => {
                const subtotal = (record.details || []).reduce(
                    (sum, item) => sum + Number(item.sell_price || 0) * Number(item.quantity || 1),
                    0
                );
                const delivery = Number(record.delivery_charge || 0);
                const total = subtotal + delivery;

                return (
                    <Space direction="vertical" size={2}>
                        <Text strong style={{ fontSize: 14, color: "#cf1322" }}>
                            ৳{total.toLocaleString()}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                            Sub: ৳{subtotal.toLocaleString()} | Del: ৳{delivery}
                        </Text>
                        <Space size={4} wrap>
                            {record.delivery_gateway?.name && (
                                <Tag color="blue" style={{ fontSize: 10, margin: 0, padding: "0 4px" }}>
                                    {record.delivery_gateway.name}
                                </Tag>
                            )}
                            {record.payment_gateway?.name && (
                                <Tag color="purple" style={{ fontSize: 10, margin: 0, padding: "0 4px" }}>
                                    {record.payment_gateway.name}
                                </Tag>
                            )}
                        </Space>
                    </Space>
                );
            },
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            width: 120,
            align: "center",
            render: (status, record) => {
                const conf = statusConfig[status] || { label: status, color: "default", icon: null };
                return (
                    <Space direction="vertical" size={2} align="center">
                        <Tag
                            color={conf.color}
                            icon={conf.icon}
                            style={{ textTransform: "capitalize", fontWeight: 600, fontSize: 12, padding: "2px 8px" }}
                        >
                            {conf.label}
                        </Tag>
                        {record.converted_order_id && (
                            <Text type="secondary" style={{ fontSize: 10 }}>
                                Order #{record.converted_order_id}
                            </Text>
                        )}
                    </Space>
                );
            },
        },
        {
            title: "Action",
            key: "action",
            align: "center",
            width: 150,
            fixed: "right",
            render: (_, record) => {
                const isConverted = record.status === "converted";
                const hasSelectedRows = selectedRowKeys.length > 0;
                const actionDisabled = isConverted || hasSelectedRows;
                const disabledHint = "Clear selection to use row actions";

                return (
                    <Space size={0}>
                        {/* 1. Preview */}
                        <Tooltip title={hasSelectedRows ? disabledHint : "Preview"}>
                            <Button
                                type="text"
                                size="small"
                                icon={<EyeOutlined />}
                                onClick={() => handleViewDetails(record)}
                                disabled={hasSelectedRows}
                                style={{ color: hasSelectedRows ? "#d9d9d9" : "#1677ff" }}
                            />
                        </Tooltip>

                        {/* 2. Edit */}
                        <Tooltip title={hasSelectedRows ? disabledHint : isConverted ? "Converted order cannot be edited" : "Edit"}>
                            <Button
                                type="text"
                                size="small"
                                icon={<EditOutlined />}
                                onClick={() => handleEdit(record)}
                                disabled={actionDisabled}
                                style={{ color: actionDisabled ? "#d9d9d9" : "#52c41a" }}
                            />
                        </Tooltip>

                        {/* 3. Convert */}
                        <Popconfirm
                            title="Convert to Order"
                            description="Are you sure you want to convert this incomplete order to a regular order?"
                            onConfirm={() => handleConvert(record)}
                            okText="Yes, Convert"
                            cancelText="Cancel"
                            disabled={actionDisabled}
                        >
                            <Tooltip title={hasSelectedRows ? disabledHint : isConverted ? "Already Converted" : "Convert to Order"}>
                                <Button
                                    type="text"
                                    size="small"
                                    icon={<RetweetOutlined />}
                                    disabled={actionDisabled}
                                    style={{ color: actionDisabled ? "#d9d9d9" : "#722ed1" }}
                                />
                            </Tooltip>
                        </Popconfirm>

                        {/* 4. Delete */}
                        <DeleteAlert
                            variant="permanent"
                            entity="Incomplete Order"
                            itemName={record.customer_name || record.phone_number || record.request_key}
                            details={[
                                ...(record.phone_number ? [{ label: "Phone", value: record.phone_number }] : []),
                                ...(record.request_key
                                    ? [{ label: "Request Key", value: `${record.request_key.substring(0, 16)}...` }]
                                    : []),
                            ]}
                            disabled={actionDisabled}
                            onConfirm={() => handleDelete(record.id)}
                        >
                            <Tooltip title={hasSelectedRows ? disabledHint : isConverted ? "Converted order cannot be deleted" : "Delete"}>
                                <Button
                                    type="text"
                                    size="small"
                                    danger
                                    icon={<DeleteOutlined />}
                                    disabled={actionDisabled}
                                />
                            </Tooltip>
                        </DeleteAlert>
                    </Space>
                );
            },
        },
    ];

    return (
        <>
            <Breadcrumb
                items={[
                    { title: "Dashboard" },
                    { title: "Orders" },
                    { title: "Incomplete Orders" },
                ]}
                style={{ marginBottom: 16 }}
            />

            <Card
                title={
                    <Flex justify="space-between" align="center" wrap="wrap" gap="small">
                        <Space align="center" size="small">
                            <Title level={4} style={{ margin: 0 }}>
                                Incomplete Orders
                            </Title>
                            <Tag color="orange" style={{ borderRadius: 10 }}>
                                {counts.all} Total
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
                {/* Status Navigation Tabs */}
                <Tabs
                    activeKey={activeTab}
                    onChange={handleTabChange}
                    items={tabItems}
                    style={{ marginBottom: 16 }}
                />

                {/* Filter Toolbar Card */}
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
                    <Row gutter={[12, 12]} align="middle">
                        {/* Search Input */}
                        <Col xs={24} sm={12} md={8} lg={6}>
                            <Input.Search
                                placeholder="Search name, phone, address, key..."
                                allowClear
                                enterButton={<SearchOutlined />}
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                onSearch={handleSearch}
                                style={{ width: "100%" }}
                            />
                        </Col>

                        {/* Customer Type Filter */}
                        <Col xs={24} sm={12} md={8} lg={4}>
                            <Select
                                placeholder="Customer Type"
                                allowClear
                                style={{ width: "100%" }}
                                value={filters.customer_type_id}
                                onChange={(val) => handleFilterChange("customer_type_id", val)}
                                options={customerTypes.map((c) => ({ label: c.name, value: c.id }))}
                            />
                        </Col>

                        {/* Order Source Filter */}
                        <Col xs={24} sm={12} md={8} lg={4}>
                            <Select
                                placeholder="Order Source"
                                allowClear
                                style={{ width: "100%" }}
                                value={filters.order_source_id}
                                onChange={(val) => handleFilterChange("order_source_id", val)}
                                options={orderSources.map((s) => ({ label: s.name, value: s.id }))}
                            />
                        </Col>

                        {/* Delivery Gateway Filter */}
                        <Col xs={24} sm={12} md={8} lg={4}>
                            <Select
                                placeholder="Delivery Gateway"
                                allowClear
                                style={{ width: "100%" }}
                                value={filters.delivery_gateway_id}
                                onChange={(val) => handleFilterChange("delivery_gateway_id", val)}
                                options={deliveryGateways.map((g) => ({ label: g.name, value: g.id }))}
                            />
                        </Col>

                        {/* Payment Gateway Filter */}
                        <Col xs={24} sm={12} md={8} lg={4}>
                            <Select
                                placeholder="Payment Gateway"
                                allowClear
                                style={{ width: "100%" }}
                                value={filters.payment_gateway_id}
                                onChange={(val) => handleFilterChange("payment_gateway_id", val)}
                                options={paymentGateways.map((p) => ({ label: p.name, value: p.id }))}
                            />
                        </Col>

                        {/* Date Range Filter */}
                        <Col xs={24} sm={12} md={8} lg={6}>
                            <DatePicker.RangePicker
                                style={{ width: "100%" }}
                                onChange={handleDateRangeChange}
                                value={
                                    filters.from_date && filters.to_date
                                        ? [dayjs(filters.from_date), dayjs(filters.to_date)]
                                        : null
                                }
                            />
                        </Col>

                        {/* Reset Filter Button */}
                        {hasActiveFilters && (
                            <Col xs={24} sm={12} md={4}>
                                <Button icon={<ClearOutlined />} onClick={handleResetFilters}>
                                    Reset
                                </Button>
                            </Col>
                        )}
                    </Row>
                </Card>

                {/* Selected Rows Action Bar */}
                {selectedRowKeys.length > 0 && (
                    <Flex
                        justify="space-between"
                        align="center"
                        wrap="wrap"
                        gap={12}
                        style={{
                            marginBottom: 14,
                            padding: "10px 14px",
                            background: "#f0f5ff",
                            border: "1px solid #adc6ff",
                            borderRadius: 8,
                        }}
                    >
                        <Flex align="center" gap={8}>
                            <Tag color="blue" style={{ margin: 0, padding: "4px 10px", fontSize: 13, fontWeight: 600 }}>
                                {selectedRowKeys.length} Selected
                            </Tag>
                            <Button size="small" type="link" onClick={() => setSelectedRowKeys([])}>
                                Clear Selection
                            </Button>
                        </Flex>

                        <Space size={8} wrap>
                            <Dropdown
                                disabled={bulkUpdating}
                                menu={{
                                    items: [
                                        {
                                            key: "pending",
                                            label: "Pending",
                                            icon: <ClockCircleOutlined style={{ color: "#fa8c16" }} />,
                                        },
                                        {
                                            key: "on_hold",
                                            label: "On Hold",
                                            icon: <PauseCircleOutlined style={{ color: "#722ed1" }} />,
                                        },
                                        {
                                            key: "cancelled",
                                            label: "Cancelled",
                                            icon: <CloseCircleOutlined style={{ color: "#ff4d4f" }} />,
                                        },
                                    ],
                                    onClick: ({ key }) => handleBulkStatusUpdate(key),
                                }}
                                trigger={["click"]}
                            >
                                <Button loading={bulkUpdating}>
                                    Status Update <DownOutlined />
                                </Button>
                            </Dropdown>

                            <DeleteAlert
                                variant="bulk"
                                entity="Incomplete Orders"
                                count={selectedRowKeys.length}
                                warningNote="Converted orders in the selection will be skipped automatically."
                                onConfirm={handleBulkDelete}
                            >
                                <Button danger type="primary" icon={<DeleteOutlined />} disabled={bulkUpdating}>
                                    Bulk Delete
                                </Button>
                            </DeleteAlert>
                        </Space>
                    </Flex>
                )}

                {/* Incomplete Orders Table */}
                <Table
                    rowSelection={{
                        selectedRowKeys,
                        onChange: (newSelectedRowKeys) => setSelectedRowKeys(newSelectedRowKeys),
                    }}
                    columns={columns}
                    dataSource={orders}
                    rowKey="id"
                    loading={loading}
                    bordered
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "25", "50", "100"],
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                    }}
                    onChange={handleTableChange}
                    scroll={{ x: 1100 }}
                />
            </Card>

            {/* View Order Details Modal */}
            <Modal
                title={
                    <Space>
                        <ClockCircleOutlined style={{ color: "#faad14" }} />
                        <span>Incomplete Order Details #{selectedOrder?.id}</span>
                    </Space>
                }
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <Button key="close" type="primary" onClick={() => setIsModalOpen(false)}>
                        Close
                    </Button>,
                ]}
                width={800}
            >
                {selectedOrder && (
                    <div style={{ marginTop: 12 }}>
                        {/* Status & Request Key Alert */}
                        <div
                            style={{
                                background: "#f8f9fa",
                                border: "1px solid #e9ecef",
                                borderRadius: 8,
                                padding: "12px 16px",
                                marginBottom: 16,
                            }}
                        >
                            <Flex justify="space-between" align="center" wrap="wrap" gap="small">
                                <div>
                                    <Text type="secondary" style={{ fontSize: 12 }}>Request Key:</Text>
                                    <div style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 600 }}>
                                        {selectedOrder.request_key}
                                    </div>
                                </div>
                                <Space>
                                    <Tag
                                        color={statusConfig[selectedOrder.status]?.color || "default"}
                                        style={{ fontSize: 13, padding: "2px 10px", textTransform: "capitalize" }}
                                    >
                                        {statusConfig[selectedOrder.status]?.label || selectedOrder.status}
                                    </Tag>
                                    {selectedOrder.converted_order_id && (
                                        <Tag color="success">
                                            Converted to Order #{selectedOrder.converted_order_id}
                                        </Tag>
                                    )}
                                </Space>
                            </Flex>
                        </div>

                        {/* Customer Information */}
                        <Descriptions title="Customer Information" bordered size="small" column={{ xs: 1, sm: 2 }} style={{ marginBottom: 16 }}>
                            <Descriptions.Item label="Customer Name">
                                <Text strong>{selectedOrder.customer_name || "N/A"}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Phone Number">
                                <Text strong copyable={{ text: selectedOrder.phone_number }} style={{ color: "#1677ff" }}>
                                    {selectedOrder.phone_number}
                                </Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Customer Type">
                                <Tag color="blue">{selectedOrder.customer_type?.name || "N/A"}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="IP Address">
                                <Text code>{selectedOrder.ip_address || "N/A"}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Shipping Address" span={2}>
                                {selectedOrder.shipping_address || "N/A"}
                            </Descriptions.Item>
                        </Descriptions>

                        {/* Gateway & Order Source */}
                        <Descriptions title="Gateway & Source Information" bordered size="small" column={{ xs: 1, sm: 2 }} style={{ marginBottom: 16 }}>
                            <Descriptions.Item label="Order Source">
                                <Tag color="cyan">{selectedOrder.order_source?.name || "N/A"}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Delivery Gateway">
                                <Tag color="blue">{selectedOrder.delivery_gateway?.name || "N/A"}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Payment Gateway">
                                <Tag color="purple">{selectedOrder.payment_gateway?.name || "N/A"}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Delivery Charge">
                                ৳{selectedOrder.delivery_charge || 0}
                            </Descriptions.Item>
                            {selectedOrder.utm_source && (
                                <Descriptions.Item label="UTM Source" span={2}>
                                    <Tag color="geekblue">{selectedOrder.utm_source}</Tag>
                                </Descriptions.Item>
                            )}
                            <Descriptions.Item label="Created At">
                                {dayjs(selectedOrder.created_at).format("DD MMMM YYYY, hh:mm:ss A")}
                            </Descriptions.Item>
                            <Descriptions.Item label="Updated At">
                                {dayjs(selectedOrder.updated_at).format("DD MMMM YYYY, hh:mm:ss A")}
                            </Descriptions.Item>
                        </Descriptions>

                        {/* Items Breakdown */}
                        <Divider orientation="left" style={{ margin: "16px 0 12px" }}>
                            Ordered Products
                        </Divider>

                        <Table
                            dataSource={selectedOrder.details || []}
                            rowKey="id"
                            pagination={false}
                            size="small"
                            bordered
                            columns={[
                                {
                                    title: "Product",
                                    key: "name",
                                    render: (_, item) => (
                                        <Flex align="center" gap={8}>
                                            {item.product_img_path ? (
                                                <img src={item.product_img_path} alt={item.product_name} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }} />
                                            ) : (
                                                <ShoppingCartOutlined style={{ fontSize: 22, color: "#ccc" }} />
                                            )}
                                            <div>
                                                <Text strong>{item.product_name}</Text>
                                                {item.variant_name && <div style={{ fontSize: 11, color: "#1677ff" }}>{item.variant_name}</div>}
                                                {item.product_sku && <div style={{ fontSize: 11, color: "#888" }}>SKU: {item.product_sku}</div>}
                                            </div>
                                        </Flex>
                                    ),
                                },
                                { title: "Quantity", dataIndex: "quantity", key: "quantity", align: "center", width: 80 },
                                { title: "Sell Price", dataIndex: "sell_price", key: "sell_price", width: 110, render: (v) => `৳${v}` },
                                {
                                    title: "Subtotal",
                                    key: "total",
                                    width: 120,
                                    align: "right",
                                    render: (_, item) => (
                                        <Text strong>
                                            ৳{(Number(item.sell_price || 0) * Number(item.quantity || 1)).toFixed(2)}
                                        </Text>
                                    ),
                                },
                            ]}
                        />

                        {/* Pricing Summary */}
                        <div
                            style={{
                                marginTop: 16,
                                padding: "12px 16px",
                                background: "#fafafa",
                                borderRadius: 8,
                                border: "1px solid #f0f0f0",
                            }}
                        >
                            <Row justify="end">
                                <Col xs={24} sm={12} md={8}>
                                    <Flex justify="space-between" style={{ marginBottom: 6 }}>
                                        <Text type="secondary">Items Subtotal:</Text>
                                        <Text strong>
                                            ৳{(selectedOrder.details || [])
                                                .reduce((sum, item) => sum + Number(item.sell_price || 0) * Number(item.quantity || 1), 0)
                                                .toFixed(2)}
                                        </Text>
                                    </Flex>
                                    <Flex justify="space-between" style={{ marginBottom: 6 }}>
                                        <Text type="secondary">Delivery Charge:</Text>
                                        <Text strong>৳{Number(selectedOrder.delivery_charge || 0).toFixed(2)}</Text>
                                    </Flex>
                                    <Divider style={{ margin: "8px 0" }} />
                                    <Flex justify="space-between">
                                        <Text strong style={{ fontSize: 15 }}>Grand Total:</Text>
                                        <Text strong style={{ fontSize: 16, color: "#cf1322" }}>
                                            ৳{(
                                                (selectedOrder.details || []).reduce(
                                                    (sum, item) => sum + Number(item.sell_price || 0) * Number(item.quantity || 1),
                                                    0
                                                ) + Number(selectedOrder.delivery_charge || 0)
                                            ).toFixed(2)}
                                        </Text>
                                    </Flex>
                                </Col>
                            </Row>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Edit Incomplete Order Modal */}
            <Modal
                title={`Edit Incomplete Order #${editingOrder?.id || ""}`}
                open={editModalOpen}
                onCancel={() => {
                    setEditModalOpen(false);
                    editForm.resetFields();
                }}
                footer={null}
                destroyOnClose
                width={620}
            >
                <Form
                    form={editForm}
                    layout="vertical"
                    onFinish={handleEditSubmit}
                    style={{ marginTop: 16 }}
                >
                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="customer_name"
                                label="Customer Name"
                            >
                                <Input placeholder="Enter customer name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="phone_number"
                                label="Phone Number"
                                rules={[{ required: true, message: "Please enter phone number" }]}
                            >
                                <Input placeholder="Enter phone number" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="shipping_address"
                        label="Shipping Address"
                    >
                        <Input.TextArea rows={2} placeholder="Enter shipping address" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item name="customer_type_id" label="Customer Type">
                                <Select placeholder="Select customer type" allowClear>
                                    {customerTypes.map((type) => (
                                        <Select.Option key={type.id} value={type.id}>
                                            {type.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item name="order_source_id" label="Order Source">
                                <Select placeholder="Select order source" allowClear>
                                    {orderSources.map((source) => (
                                        <Select.Option key={source.id} value={source.id}>
                                            {source.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item name="delivery_gateway_id" label="Delivery Gateway">
                                <Select placeholder="Select delivery gateway" allowClear>
                                    {deliveryGateways.map((gateway) => (
                                        <Select.Option key={gateway.id} value={gateway.id}>
                                            {gateway.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item name="payment_gateway_id" label="Payment Gateway">
                                <Select placeholder="Select payment gateway" allowClear>
                                    {paymentGateways.map((gateway) => (
                                        <Select.Option key={gateway.id} value={gateway.id}>
                                            {gateway.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="status"
                        label="Status"
                        rules={[{ required: true, message: "Please select status" }]}
                    >
                        <Select placeholder="Select status">
                            <Select.Option value="pending">Pending</Select.Option>
                            <Select.Option value="on_hold">On Hold</Select.Option>
                            <Select.Option value="cancelled">Cancelled</Select.Option>
                        </Select>
                    </Form.Item>

                    <Divider style={{ margin: "12px 0 16px" }} />

                    <Flex justify="end" gap={8}>
                        <Button
                            onClick={() => {
                                setEditModalOpen(false);
                                editForm.resetFields();
                            }}
                        >
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={editSubmitting}>
                            Save Changes
                        </Button>
                    </Flex>
                </Form>
            </Modal>
        </>
    );
};

export default IncompleteOrder;
