import {
    BookOutlined,
    ClearOutlined,
    CopyOutlined,
    DeleteOutlined,
    EditOutlined,
    EyeOutlined,
    LinkOutlined,
    PlusOutlined,
    ReloadOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import {
    Breadcrumb,
    Button,
    Card,
    Col,
    Descriptions,
    Flex,
    Form,
    Input,
    Modal,
    Row,
    Select,
    Space,
    Spin,
    Table,
    Tag,
    Tooltip,
    Typography,
    message,
} from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeleteAlert from "../../../components/common/DeleteAlert";
import usePermissions from "../../../hooks/usePermissions";
import useTitle from "../../../hooks/useTitle";
import { deleteData, getData, getDatas, postData, putData } from "../../../services/request";
import { handleFormErrors } from "../../../utils/formUtils";

const { Title, Text } = Typography;

const STATUS_OPTIONS = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
];

const formatDateTime = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};

const extractArrayList = (res) => {
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.items)) return res.data.items;
    return [];
};

const getFeedDisplayName = (url) => {
    if (!url) return "";
    try {
        const pathname = new URL(url).pathname;
        return pathname.split("/").filter(Boolean).pop() || url;
    } catch {
        return url.split("/").filter(Boolean).pop() || url;
    }
};

export default function ProductCatalog() {
    useTitle("All Catalogs");

    const { hasPermission } = usePermissions();

    // Table & filter states
    const [catalogs, setCatalogs]                     = useState([]);
    const [loading, setLoading]                       = useState(false);
    const [searchInput, setSearchInput]               = useState("");
    const [searchName, setSearchName]                 = useState("");
    const [filterCatalogTypeId, setFilterCatalogTypeId] = useState(undefined);
    const [filterStatus, setFilterStatus]             = useState(undefined);
    const [currentPage, setCurrentPage]               = useState(1);
    const [pageSize, setPageSize]                     = useState(25);
    const [totalItems, setTotalItems]                 = useState(0);

    // Dropdown option states
    const [catalogTypes, setCatalogTypes]     = useState([]);
    const [categories, setCategories]         = useState([]);
    const [optionsLoading, setOptionsLoading] = useState(false);

    // Add / Edit modal states
    const [isModalOpen, setIsModalOpen]     = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [submitting, setSubmitting]       = useState(false);
    const [form]                            = Form.useForm();

    // View details modal states
    const [viewModalOpen, setViewModalOpen]   = useState(false);
    const [viewLoading, setViewLoading]       = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const activeModalRequestRef = useRef(0);

    const fetchDropdownOptions = useCallback(async () => {
        setOptionsLoading(true);
        try {
            const [typeRes, catRes] = await Promise.allSettled([
                getDatas("/admin/catalog/type/list"),
                getDatas("/admin/category/list"),
            ]);

            if (typeRes.status === "fulfilled" && typeRes.value?.success) {
                setCatalogTypes(extractArrayList(typeRes.value));
            }
            if (catRes.status === "fulfilled" && catRes.value?.success) {
                setCategories(extractArrayList(catRes.value));
            }
        } catch (error) {
            console.error("Failed to fetch catalog form options:", error);
        } finally {
            setOptionsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDropdownOptions();
    }, [fetchDropdownOptions]);

    const fetchCatalogs = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                paginate_size: pageSize,
            };
            if (searchName.trim()) {
                params.name = searchName.trim();
            }
            if (filterCatalogTypeId) {
                params.catalog_type_id = filterCatalogTypeId;
            }
            if (filterStatus) {
                params.status = filterStatus;
            }

            const res = await getDatas("/admin/catalog", params);

            if (res?.success) {
                const items = res?.data?.items || [];
                const pag   = res?.data?.pagination || {};

                setCatalogs(items);
                setTotalItems(pag.total ?? items.length);
            } else {
                message.error(res?.message || "Failed to fetch catalogs.");
            }
        } catch (error) {
            console.error("Failed to fetch catalogs:", error);
            message.error(error?.response?.data?.message || "Failed to fetch catalogs.");
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, searchName, filterCatalogTypeId, filterStatus]);

    useEffect(() => {
        fetchCatalogs();
    }, [fetchCatalogs]);

    // Merge active catalog types with any inactive one referenced by editingRecord
    const catalogTypeOptions = useMemo(() => {
        const map = new Map();
        catalogTypes.forEach((t) => {
            map.set(Number(t.id), { label: t.name, value: Number(t.id) });
        });
        if (editingRecord?.catalog_type?.id && !map.has(Number(editingRecord.catalog_type.id))) {
            map.set(Number(editingRecord.catalog_type.id), {
                label: editingRecord.catalog_type.name,
                value: Number(editingRecord.catalog_type.id),
            });
        }
        return Array.from(map.values());
    }, [catalogTypes, editingRecord]);

    // Merge active categories with any category referenced by editingRecord
    const categoryOptions = useMemo(() => {
        const map = new Map();
        categories.forEach((c) => {
            map.set(Number(c.id), { label: c.name, value: Number(c.id) });
        });
        (editingRecord?.categories || []).forEach((c) => {
            if (c?.id && !map.has(Number(c.id))) {
                map.set(Number(c.id), { label: c.name, value: Number(c.id) });
            }
        });
        return Array.from(map.values());
    }, [categories, editingRecord]);

    const handleTableChange = (newPagination) => {
        setCurrentPage(newPagination.current);
        setPageSize(newPagination.pageSize);
    };

    const handleSearch = (value) => {
        setSearchName(value || "");
        setCurrentPage(1);
    };

    const handleCatalogTypeFilter = (value) => {
        setFilterCatalogTypeId(value);
        setCurrentPage(1);
    };

    const handleStatusFilter = (value) => {
        setFilterStatus(value);
        setCurrentPage(1);
    };

    const handleReset = () => {
        setSearchInput("");
        setSearchName("");
        setFilterCatalogTypeId(undefined);
        setFilterStatus(undefined);
        setCurrentPage(1);
    };

    const handleRefresh = () => {
        fetchCatalogs();
        fetchDropdownOptions();
    };

    const handleCopyUrl = async (url) => {
        if (!url) return;
        try {
            await navigator.clipboard.writeText(url);
            message.success("Feed URL copied to clipboard.");
        } catch {
            message.error("Failed to copy feed URL.");
        }
    };

    // Add / Edit modal handlers
    const showAddModal = () => {
        activeModalRequestRef.current += 1;
        setEditingRecord(null);
        setDetailLoading(false);
        form.resetFields();
        form.setFieldsValue({
            status: "active",
            category_ids: [],
        });
        setIsModalOpen(true);
        if (catalogTypes.length === 0 || categories.length === 0) {
            fetchDropdownOptions();
        }
    };

    const populateFormFromRecord = useCallback(
        (record) => {
            const catIds = (record.categories || [])
                .map((c) => Number(c.id))
                .filter((id) => !Number.isNaN(id));

            const typeId = record.catalog_type?.id ?? record.catalog_type_id;

            form.setFieldsValue({
                name: record.name || "",
                catalog_type_id: typeId ? Number(typeId) : undefined,
                category_ids: catIds,
                status: record.status || "active",
            });
        },
        [form]
    );

    const showEditModal = async (record) => {
        const requestId = activeModalRequestRef.current + 1;
        activeModalRequestRef.current = requestId;

        setEditingRecord(record);
        populateFormFromRecord(record);
        setIsModalOpen(true);
        setDetailLoading(true);

        if (catalogTypes.length === 0 || categories.length === 0) {
            fetchDropdownOptions();
        }

        try {
            const res = await getData(`/admin/catalog/${record.id}`);
            if (activeModalRequestRef.current !== requestId) return;

            if (res?.success && res?.data) {
                setEditingRecord(res.data);
                populateFormFromRecord(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch catalog details:", error);
        } finally {
            if (activeModalRequestRef.current === requestId) {
                setDetailLoading(false);
            }
        }
    };

    const handleModalCancel = () => {
        if (submitting) return;
        activeModalRequestRef.current += 1;
        setIsModalOpen(false);
        setEditingRecord(null);
        setDetailLoading(false);
        form.resetFields();
    };

    const handleViewDetails = async (record) => {
        const requestId = activeModalRequestRef.current + 1;
        activeModalRequestRef.current = requestId;

        setSelectedRecord(record);
        setViewModalOpen(true);
        setViewLoading(true);

        try {
            const res = await getData(`/admin/catalog/${record.id}`);
            if (activeModalRequestRef.current !== requestId) return;

            if (res?.success && res?.data) {
                setSelectedRecord(res.data);
            }
        } catch (error) {
            console.error("Failed to load catalog details:", error);
            message.error(error?.response?.data?.message || "Failed to load catalog details.");
        } finally {
            if (activeModalRequestRef.current === requestId) {
                setViewLoading(false);
            }
        }
    };

    const handleFormSubmit = async (values) => {
        setSubmitting(true);
        try {
            const payload = {
                name: values.name.trim(),
                catalog_type_id: Number(values.catalog_type_id),
                category_ids: Array.from(new Set((values.category_ids || []).map(Number))),
                status: values.status,
            };

            const res = editingRecord
                ? await putData(`/admin/catalog/${editingRecord.id}`, payload)
                : await postData("/admin/catalog", payload);

            if (res?.success) {
                message.success(
                    res?.message ||
                        (editingRecord
                            ? "Catalog updated successfully."
                            : "Catalog created successfully.")
                );
                setIsModalOpen(false);
                setEditingRecord(null);
                form.resetFields();
                fetchCatalogs();
            } else {
                message.error(res?.message || "Failed to save catalog.");
            }
        } catch (error) {
            console.error("Catalog submit error:", error);
            if (error?.response?.status === 422 && error?.response?.data?.errors) {
                handleFormErrors(error, form);
                message.error(error?.response?.data?.message || "Please fix the validation errors.");
            } else {
                message.error(error?.response?.data?.message || "An error occurred while saving.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await deleteData(`/admin/catalog/${id}`);
            if (res?.success) {
                message.success(res?.message || "Catalog deleted successfully.");
                if (catalogs.length === 1 && currentPage > 1) {
                    setCurrentPage((prev) => prev - 1);
                } else {
                    fetchCatalogs();
                }
            } else {
                message.error(res?.message || "Failed to delete catalog.");
            }
        } catch (error) {
            console.error("Catalog delete error:", error);
            message.error(error?.response?.data?.message || "Failed to delete catalog.");
        }
    };

    const handleSelectAllCategories = () => {
        const allIds = categoryOptions.map((opt) => opt.value);
        form.setFieldValue("category_ids", allIds);
    };

    const hasActiveFilters = Boolean(
        searchInput || searchName || filterCatalogTypeId || filterStatus
    );

    const columns = [
        {
            title: "SL",
            key: "sl",
            width: 65,
            align: "center",
            render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
        },
        {
            title: "Catalog Info",
            key: "name",
            width: 220,
            render: (_, record) => (
                <Flex vertical gap={4}>
                    <Text strong>{record.name}</Text>
                    {record.slug && (
                        <div>
                            <Tag color="blue" style={{ margin: 0, fontSize: 11 }}>
                                {record.slug}
                            </Tag>
                        </div>
                    )}
                </Flex>
            ),
        },
        {
            title: "Catalog Type",
            dataIndex: "catalog_type",
            key: "catalog_type",
            width: 165,
            render: (catalogType) =>
                catalogType?.name ? (
                    <Tag color="geekblue">{catalogType.name}</Tag>
                ) : (
                    <Text type="secondary">—</Text>
                ),
        },
        {
            title: "Categories",
            dataIndex: "categories",
            key: "categories",
            width: 230,
            render: (cats = []) => {
                if (!Array.isArray(cats) || cats.length === 0) {
                    return <Text type="secondary">—</Text>;
                }
                const maxVisible = 3;
                const visible    = cats.slice(0, maxVisible);
                const hidden     = cats.slice(maxVisible);

                return (
                    <Space wrap size={[4, 4]}>
                        {visible.map((cat) => (
                            <Tag color="cyan" key={cat.id} style={{ margin: 0 }}>
                                {cat.name}
                            </Tag>
                        ))}
                        {hidden.length > 0 && (
                            <Tooltip title={hidden.map((c) => c.name).join(", ")}>
                                <Tag color="default" style={{ margin: 0 }}>
                                    +{hidden.length} more
                                </Tag>
                            </Tooltip>
                        )}
                    </Space>
                );
            },
        },
        {
            title: "Feed URL",
            dataIndex: "url",
            key: "url",
            width: 240,
            render: (url) => {
                if (!url) return <Text type="secondary">—</Text>;
                const displayName = getFeedDisplayName(url);

                return (
                    <Flex align="center" gap={6}>
                        <Tooltip title={url}>
                            <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    maxWidth: 175,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                <LinkOutlined />
                                <span
                                    style={{
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {displayName}
                                </span>
                            </a>
                        </Tooltip>
                        <Tooltip title="Copy Feed URL">
                            <Button
                                type="text"
                                size="small"
                                icon={<CopyOutlined />}
                                onClick={() => handleCopyUrl(url)}
                            />
                        </Tooltip>
                    </Flex>
                );
            },
        },
        {
            title: "Products",
            dataIndex: "number_of_products",
            key: "number_of_products",
            width: 105,
            align: "center",
            render: (count) => (
                <Tag color="purple" style={{ margin: 0, fontWeight: 600 }}>
                    {count ?? 0}
                </Tag>
            ),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            width: 105,
            align: "center",
            render: (status) => {
                const isActive = status?.toLowerCase() === "active";
                return (
                    <Tag color={isActive ? "success" : "error"} style={{ textTransform: "capitalize" }}>
                        {status || "inactive"}
                    </Tag>
                );
            },
        },
        {
            title: "Created At",
            dataIndex: "created_at",
            key: "created_at",
            width: 185,
            render: (date) => <Text type="secondary">{formatDateTime(date)}</Text>,
        },
        {
            title: "Action",
            key: "action",
            width: 130,
            align: "center",
            fixed: "right",
            render: (_, record) => (
                <Space size={4}>
                    <Tooltip title="View Details">
                        <Button
                            type="text"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetails(record)}
                            style={{ color: "#1677ff" }}
                        />
                    </Tooltip>

                    {hasPermission("catalog_update") && (
                        <Tooltip title="Edit">
                            <Button
                                type="text"
                                size="small"
                                icon={<EditOutlined />}
                                onClick={() => showEditModal(record)}
                                style={{ color: "#52c41a" }}
                            />
                        </Tooltip>
                    )}

                    {hasPermission("catalog_delete") && (
                        <DeleteAlert
                            variant="permanent"
                            entity="Product Catalog"
                            itemName={record.name}
                            details={[
                                {
                                    label: "Catalog Type",
                                    value: record.catalog_type?.name || "—",
                                    color: "blue",
                                },
                                {
                                    label: "Products",
                                    value: String(record.number_of_products ?? 0),
                                    color: "purple",
                                },
                                {
                                    label: "Status",
                                    value: (record.status || "inactive").toUpperCase(),
                                    color: record.status?.toLowerCase() === "active" ? "green" : "red",
                                },
                            ]}
                            onConfirm={() => handleDelete(record.id)}
                        >
                            <Tooltip title="Delete">
                                <Button
                                    type="text"
                                    size="small"
                                    danger
                                    icon={<DeleteOutlined />}
                                />
                            </Tooltip>
                        </DeleteAlert>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Breadcrumb
                items={[
                    { title: "Dashboard" },
                    { title: "Product Catalog" },
                    { title: "All Catalogs" },
                ]}
                style={{ marginBottom: 16 }}
            />

            <Card
                title={
                    <Flex justify="space-between" align="center" wrap="wrap" gap="small">
                        <Space>
                            <BookOutlined style={{ fontSize: 18, color: "#1677ff" }} />
                            <Title level={4} style={{ margin: 0 }}>
                                Product Catalogs
                            </Title>
                            <Tag color="blue" style={{ borderRadius: 10 }}>
                                {totalItems} Total
                            </Tag>
                        </Space>

                        <Space>
                            {hasPermission("catalog_create") && (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={showAddModal}
                                >
                                    Add Catalog
                                </Button>
                            )}
                        </Space>
                    </Flex>
                }
            >
                {/* Search & Filters Toolbar */}
                <Row gutter={[12, 12]} align="middle" style={{ marginBottom: 16 }}>
                    <Col xs={24} sm={12} md={8} lg={7}>
                        <Input.Search
                            placeholder="Search by catalog name..."
                            allowClear
                            enterButton={<SearchOutlined />}
                            value={searchInput}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearchInput(val);
                                if (!val && searchName) {
                                    setSearchName("");
                                    setCurrentPage(1);
                                }
                            }}
                            onSearch={handleSearch}
                            style={{ width: "100%" }}
                        />
                    </Col>

                    <Col xs={24} sm={12} md={6} lg={5}>
                        <Select
                            placeholder="Filter by Catalog Type"
                            allowClear
                            showSearch
                            optionFilterProp="label"
                            loading={optionsLoading}
                            value={filterCatalogTypeId}
                            onChange={handleCatalogTypeFilter}
                            options={catalogTypes.map((t) => ({ label: t.name, value: t.id }))}
                            style={{ width: "100%" }}
                        />
                    </Col>

                    <Col xs={24} sm={12} md={5} lg={4}>
                        <Select
                            placeholder="Filter by Status"
                            allowClear
                            value={filterStatus}
                            onChange={handleStatusFilter}
                            options={STATUS_OPTIONS}
                            style={{ width: "100%" }}
                        />
                    </Col>

                    <Col xs={24} sm={12} md={5} lg={8}>
                        <Flex justify="flex-end" gap="small" wrap="wrap">
                            {hasActiveFilters && (
                                <Button icon={<ClearOutlined />} onClick={handleReset}>
                                    Reset
                                </Button>
                            )}
                            <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={loading}>
                                Refresh
                            </Button>
                        </Flex>
                    </Col>
                </Row>

                {/* Product Catalogs Table */}
                <Table
                    bordered
                    columns={columns}
                    dataSource={catalogs}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 1200 }}
                    pagination={{
                        current: currentPage,
                        pageSize: pageSize,
                        total: totalItems,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "25", "50", "100"],
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                    }}
                    onChange={handleTableChange}
                />
            </Card>

            {/* Create / Edit Modal */}
            <Modal
                title={editingRecord ? `Edit Catalog: ${editingRecord.name}` : "Create Product Catalog"}
                open={isModalOpen}
                onCancel={handleModalCancel}
                footer={null}
                destroyOnHidden
                mask={{ closable: !submitting }}
                closable={!submitting}
                width={580}
            >
                <Spin spinning={detailLoading}>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleFormSubmit}
                        initialValues={{ status: "active", category_ids: [] }}
                    >
                        <Form.Item
                            name="name"
                            label="Catalog Name"
                            rules={[
                                { required: true, whitespace: true, message: "Please enter catalog name" },
                                { min: 2, message: "Name must be at least 2 characters" },
                                { max: 255, message: "Name cannot exceed 255 characters" },
                            ]}
                        >
                            <Input placeholder="e.g. Meta Catalog, Google Merchant Feed" />
                        </Form.Item>

                        <Form.Item
                            name="catalog_type_id"
                            label="Catalog Type"
                            rules={[{ required: true, message: "Please select catalog type" }]}
                        >
                            <Select
                                placeholder="Select catalog type"
                                showSearch
                                optionFilterProp="label"
                                loading={optionsLoading}
                                options={catalogTypeOptions}
                            />
                        </Form.Item>

                        <Form.Item
                            name="category_ids"
                            label="Categories"
                            extra={
                                categoryOptions.length > 0 && (
                                    <Flex justify="flex-end" gap={12} style={{ marginTop: 4 }}>
                                        <Button
                                            type="link"
                                            size="small"
                                            style={{ padding: 0, height: "auto", fontSize: 12 }}
                                            onClick={handleSelectAllCategories}
                                        >
                                            Select All ({categoryOptions.length})
                                        </Button>
                                        <Button
                                            type="link"
                                            size="small"
                                            danger
                                            style={{ padding: 0, height: "auto", fontSize: 12 }}
                                            onClick={() => form.setFieldValue("category_ids", [])}
                                        >
                                            Clear
                                        </Button>
                                    </Flex>
                                )
                            }
                            rules={[
                                {
                                    required: true,
                                    type: "array",
                                    min: 1,
                                    message: "Please select at least one category",
                                },
                            ]}
                        >
                            <Select
                                mode="multiple"
                                allowClear
                                showSearch
                                optionFilterProp="label"
                                loading={optionsLoading}
                                placeholder="Select categories to include in feed"
                                options={categoryOptions}
                                maxTagCount="responsive"
                            />
                        </Form.Item>

                        <Form.Item
                            name="status"
                            label="Status"
                            rules={[{ required: true, message: "Please select status" }]}
                        >
                            <Select options={STATUS_OPTIONS} placeholder="Select status" />
                        </Form.Item>

                        <Flex justify="flex-end" gap="small" style={{ marginTop: 12 }}>
                            <Button onClick={handleModalCancel} disabled={submitting}>
                                Cancel
                            </Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                {editingRecord ? "Update Catalog" : "Generate Catalog"}
                            </Button>
                        </Flex>
                    </Form>
                </Spin>
            </Modal>

            {/* View Details Modal */}
            <Modal
                title="Catalog Details"
                open={viewModalOpen}
                onCancel={() => {
                    activeModalRequestRef.current += 1;
                    setViewModalOpen(false);
                    setSelectedRecord(null);
                    setViewLoading(false);
                }}
                footer={[
                    <Button
                        key="close"
                        onClick={() => {
                            activeModalRequestRef.current += 1;
                            setViewModalOpen(false);
                            setSelectedRecord(null);
                            setViewLoading(false);
                        }}
                    >
                        Close
                    </Button>,
                ]}
                destroyOnHidden
                width={620}
            >
                <Spin spinning={viewLoading}>
                    {selectedRecord && (
                        <Descriptions bordered column={1} size="small">
                            <Descriptions.Item label="ID">#{selectedRecord.id}</Descriptions.Item>
                            <Descriptions.Item label="Catalog Name">
                                <Text strong>{selectedRecord.name}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Slug">
                                {selectedRecord.slug ? (
                                    <Tag color="blue">{selectedRecord.slug}</Tag>
                                ) : (
                                    "—"
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Catalog Type">
                                {selectedRecord.catalog_type?.name ? (
                                    <Tag color="geekblue">{selectedRecord.catalog_type.name}</Tag>
                                ) : (
                                    "—"
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Products in Feed">
                                <Tag color="purple" style={{ fontWeight: 600 }}>
                                    {selectedRecord.number_of_products ?? 0} Products
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Status">
                                <Tag
                                    color={
                                        selectedRecord.status?.toLowerCase() === "active"
                                            ? "success"
                                            : "error"
                                    }
                                    style={{ textTransform: "capitalize" }}
                                >
                                    {selectedRecord.status || "inactive"}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Feed URL">
                                {selectedRecord.url ? (
                                    <Flex align="center" justify="space-between" gap={8}>
                                        <a
                                            href={selectedRecord.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ wordBreak: "break-all" }}
                                        >
                                            {selectedRecord.url}
                                        </a>
                                        <Tooltip title="Copy Feed URL">
                                            <Button
                                                size="small"
                                                icon={<CopyOutlined />}
                                                onClick={() => handleCopyUrl(selectedRecord.url)}
                                            >
                                                Copy
                                            </Button>
                                        </Tooltip>
                                    </Flex>
                                ) : (
                                    "—"
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Categories">
                                {selectedRecord.categories?.length > 0 ? (
                                    <Space wrap size={[4, 6]}>
                                        {selectedRecord.categories.map((cat) => (
                                            <Tag color="cyan" key={cat.id} style={{ margin: 0 }}>
                                                {cat.name}
                                            </Tag>
                                        ))}
                                    </Space>
                                ) : (
                                    "—"
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Created At">
                                {formatDateTime(selectedRecord.created_at)}
                            </Descriptions.Item>
                            <Descriptions.Item label="Updated At">
                                {formatDateTime(selectedRecord.updated_at)}
                            </Descriptions.Item>
                        </Descriptions>
                    )}
                </Spin>
            </Modal>
        </div>
    );
}
