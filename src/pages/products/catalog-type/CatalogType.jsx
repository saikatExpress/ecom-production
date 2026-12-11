import { AppstoreOutlined, ClearOutlined, DeleteOutlined, EditOutlined, EyeOutlined, PictureOutlined, PlusOutlined, ReloadOutlined, SearchOutlined, } from "@ant-design/icons";
import { Avatar, Breadcrumb, Button, Card, Descriptions, Flex, Form, Image, Input, Modal, Select, Space, Spin, Table, Tag, Tooltip, Typography, Upload, message } from "antd";
import { useCallback, useEffect, useState } from "react";
import DeleteAlert from "../../../components/common/DeleteAlert";
import usePermissions from "../../../hooks/usePermissions";
import useTitle from "../../../hooks/useTitle";
import { deleteData, getData, getDatas, postData } from "../../../services/request";
import { handleFormErrors } from "../../../utils/formUtils";

const { Title, Text } = Typography;

const STATUS_OPTIONS = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
];

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_MB = 2;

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

const toBase64 = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });

const buildUploadFileList = (imageUrl) => {
    if (!imageUrl) return [];
    return [
        {
            uid: "-1",
            name: "Current Image",
            status: "done",
            url: imageUrl,
        },
    ];
};

const normFile = (e) => {
    if (Array.isArray(e)) {
        return e;
    }
    return e?.fileList || [];
};

export default function CatalogType() {
    useTitle("Catalog Type List");

    const { hasPermission } = usePermissions();

    // Table & filter states
    const [catalogTypes, setCatalogTypes] = useState([]);
    const [loading, setLoading]           = useState(false);
    const [searchInput, setSearchInput]   = useState("");
    const [searchName, setSearchName]     = useState("");
    const [currentPage, setCurrentPage]   = useState(1);
    const [pageSize, setPageSize]         = useState(25);
    const [totalItems, setTotalItems]     = useState(0);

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

    // Upload image lightbox preview
    const [previewOpen, setPreviewOpen]   = useState(false);
    const [previewImage, setPreviewImage] = useState("");

    const fetchCatalogTypes = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                paginate_size: pageSize,
            };
            if (searchName.trim()) {
                params.name = searchName.trim();
            }

            const res = await getDatas("/admin/catalog/type", params);

            if (res?.success) {
                const items = res?.data?.items || [];
                const pag   = res?.data?.pagination || {};

                setCatalogTypes(items);
                setTotalItems(pag.total ?? items.length);
            } else {
                message.error(res?.message || "Failed to fetch catalog types.");
            }
        } catch (error) {
            console.error("Failed to fetch catalog types:", error);
            message.error(error?.response?.data?.message || "Failed to fetch catalog types.");
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, searchName]);

    useEffect(() => {
        fetchCatalogTypes();
    }, [fetchCatalogTypes]);

    const handleTableChange = (newPagination) => {
        setCurrentPage(newPagination.current);
        setPageSize(newPagination.pageSize);
    };

    const handleSearch = (value) => {
        setSearchName(value || "");
        setCurrentPage(1);
    };

    const handleReset = () => {
        setSearchInput("");
        setSearchName("");
        setCurrentPage(1);
    };

    const handleRefresh = () => {
        fetchCatalogTypes();
    };

    // Add / Edit handlers
    const showAddModal = () => {
        setEditingRecord(null);
        setDetailLoading(false);
        form.resetFields();
        form.setFieldsValue({
            status: "active",
            image: [],
        });
        setIsModalOpen(true);
    };

    const showEditModal = async (record) => {
        setEditingRecord(record);
        form.setFieldsValue({
            name: record.name || "",
            status: record.status || "active",
            image: buildUploadFileList(record.image),
        });
        setIsModalOpen(true);
        setDetailLoading(true);

        try {
            const res = await getData(`/admin/catalog/type/${record.id}`);
            if (res?.success && res?.data) {
                const fresh = res.data;
                setEditingRecord(fresh);
                form.setFieldsValue({
                    name: fresh.name || "",
                    status: fresh.status || "active",
                    image: buildUploadFileList(fresh.image),
                });
            }
        } catch (error) {
            console.error("Failed to fetch catalog type details:", error);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleModalCancel = () => {
        if (submitting) return;
        setIsModalOpen(false);
        setEditingRecord(null);
        form.resetFields();
    };

    const handleViewDetails = async (record) => {
        setSelectedRecord(record);
        setViewModalOpen(true);
        setViewLoading(true);

        try {
            const res = await getData(`/admin/catalog/type/${record.id}`);
            if (res?.success && res?.data) {
                setSelectedRecord(res.data);
            }
        } catch (error) {
            console.error("Failed to load catalog type details:", error);
            message.error(error?.response?.data?.message || "Failed to load catalog type details.");
        } finally {
            setViewLoading(false);
        }
    };

    const handleBeforeUpload = (file) => {
        const isValidType =
            ALLOWED_IMAGE_TYPES.includes(file.type) ||
            /\.(jpe?g|png|webp)$/i.test(file.name || "");

        if (!isValidType) {
            message.error("Only JPG, JPEG, PNG, or WEBP images are allowed.");
            return Upload.LIST_IGNORE;
        }

        if (file.size / 1024 / 1024 > MAX_IMAGE_SIZE_MB) {
            message.error(`Image size must not exceed ${MAX_IMAGE_SIZE_MB}MB.`);
            return Upload.LIST_IGNORE;
        }

        return false;
    };

    const handleUploadPreview = async (file) => {
        if (!file.url && !file.preview && file.originFileObj) {
            file.preview = await toBase64(file.originFileObj);
        }
        setPreviewImage(file.url || file.preview || "");
        setPreviewOpen(true);
    };

    const handleFormSubmit = async (values) => {
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("name", values.name.trim());
            formData.append("status", values.status);

            const selectedFile = values.image?.[0]?.originFileObj;
            if (selectedFile) {
                formData.append("image", selectedFile);
            }

            let res;
            if (editingRecord) {
                formData.append("_method", "PUT");
                res = await postData(`/admin/catalog/type/${editingRecord.id}`, formData);
            } else {
                res = await postData("/admin/catalog/type", formData);
            }

            if (res?.success) {
                message.success(
                    res?.message ||
                        (editingRecord
                            ? "Catalog Type updated successfully."
                            : "Catalog Type created successfully.")
                );
                setIsModalOpen(false);
                setEditingRecord(null);
                form.resetFields();
                fetchCatalogTypes();
            } else {
                message.error(res?.message || "Failed to save catalog type.");
            }
        } catch (error) {
            console.error("Catalog Type submit error:", error);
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
            const res = await deleteData(`/admin/catalog/type/${id}`);
            if (res?.success) {
                message.success(res?.message || "Catalog Type deleted successfully.");
                if (catalogTypes.length === 1 && currentPage > 1) {
                    setCurrentPage((prev) => prev - 1);
                } else {
                    fetchCatalogTypes();
                }
            } else {
                message.error(res?.message || "Failed to delete catalog type.");
            }
        } catch (error) {
            console.error("Catalog Type delete error:", error);
            message.error(error?.response?.data?.message || "Failed to delete catalog type.");
        }
    };

    const columns = 
    [
        {
            title: "SL",
            key: "sl",
            width: 70,
            align: "center",
            render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
        },
        {
            title: "Image",
            dataIndex: "image",
            key: "image",
            width: 90,
            align: "center",
            render: (image, record) =>
                image ? (
                    <Image
                        src={image}
                        alt={record.name}
                        width={44}
                        height={44}
                        style={{
                            objectFit: "cover",
                            borderRadius: 6,
                            border: "1px solid #f0f0f0",
                        }}
                    />
                ) : (
                    <Avatar shape="square" icon={<PictureOutlined />} size={44} />
                ),
        },
        {
            title: "Catalog Type Name",
            dataIndex: "name",
            key: "name",
            render: (name) => <Text strong>{name}</Text>,
        },
        {
            title: "Slug",
            dataIndex: "slug",
            key: "slug",
            render: (slug) => (slug ? <Tag color="blue">{slug}</Tag> : <Text type="secondary">—</Text>),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            width: 120,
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
            title: "Action",
            key: "action",
            width: 130,
            align: "center",
            fixed: "right",
            render: (_, record) => (
                <Space size={4}>
                    <Tooltip title="View Details">
                        <Button type="text" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetails(record)} style={{ color: "#1677ff" }}
                        />
                    </Tooltip>

                    {hasPermission("catalog_type_update") && (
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

                    {hasPermission("catalog_type_delete") && (
                        <DeleteAlert
                            variant="permanent"
                            entity="Catalog Type"
                            itemName={record.name}
                            details={[
                                { label: "Slug", value: record.slug || "—", color: "blue" },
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
                    { title: "Catalog Type" },
                ]}
                style={{ marginBottom: 16 }}
            />

            <Card
                title={
                    <Flex justify="space-between" align="center" wrap="wrap" gap="small">
                        <Space>
                            <AppstoreOutlined style={{ fontSize: 18, color: "#1677ff" }} />
                            <Title level={4} style={{ margin: 0 }}>
                                Catalog Types
                            </Title>
                            <Tag color="blue" style={{ borderRadius: 10 }}>
                                {totalItems} Total
                            </Tag>
                        </Space>

                        <Space>
                            {hasPermission("catalog_type_create") && (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={showAddModal}
                                >
                                    Add Catalog Type
                                </Button>
                            )}
                        </Space>
                    </Flex>
                }
            >
                {/* Search & Refresh Toolbar */}
                <Flex
                    justify="space-between"
                    align="center"
                    style={{ marginBottom: 16 }}
                    wrap="wrap"
                    gap="small"
                >
                    <Space wrap>
                        <Input.Search
                            placeholder="Search by catalog type name..."
                            allowClear
                            enterButton={<SearchOutlined />}
                            style={{ width: 300 }}
                            value={searchInput}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearchInput(val);
                                if (!val && searchName) {
                                    handleReset();
                                }
                            }}
                            onSearch={handleSearch}
                        />
                        {(searchInput || searchName) && (
                            <Button icon={<ClearOutlined />} onClick={handleReset}>
                                Reset
                            </Button>
                        )}
                    </Space>

                    <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={loading}>
                        Refresh
                    </Button>
                </Flex>

                {/* Catalog Types Table */}
                <Table
                    bordered
                    columns={columns}
                    dataSource={catalogTypes}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 820 }}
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
                title={editingRecord ? `Edit Catalog Type: ${editingRecord.name}` : "Add Catalog Type"}
                open={isModalOpen}
                onCancel={handleModalCancel}
                footer={null}
                destroyOnHidden
                mask={{ closable: !submitting }}
                closable={!submitting}
                width={520}
            >
                <Spin spinning={detailLoading}>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleFormSubmit}
                        initialValues={{ status: "active", image: [] }}
                    >
                        <Form.Item
                            name="name"
                            label="Catalog Type Name"
                            rules={[
                                { required: true, whitespace: true, message: "Please enter catalog type name" },
                                { min: 2, message: "Name must be at least 2 characters" },
                                { max: 255, message: "Name cannot exceed 255 characters" },
                            ]}
                        >
                            <Input placeholder="e.g. Facebook Catalog, Google Shopping" />
                        </Form.Item>

                        <Form.Item
                            name="status"
                            label="Status"
                            rules={[{ required: true, message: "Please select status" }]}
                        >
                            <Select options={STATUS_OPTIONS} placeholder="Select status" />
                        </Form.Item>

                        <Form.Item
                            name="image"
                            label="Image"
                            valuePropName="fileList"
                            getValueFromEvent={normFile}
                            extra="Optional. JPG, JPEG, PNG or WEBP (Max 2MB, 100×100 to 5000×5000 px)."
                        >
                            <Upload
                                name="image"
                                listType="picture-card"
                                maxCount={1}
                                accept=".jpg,.jpeg,.png,.webp"
                                beforeUpload={handleBeforeUpload}
                                onPreview={handleUploadPreview}
                            >
                                <div>
                                    <PlusOutlined />
                                    <div style={{ marginTop: 8 }}>Upload</div>
                                </div>
                            </Upload>
                        </Form.Item>

                        <Flex justify="flex-end" gap="small" style={{ marginTop: 8 }}>
                            <Button onClick={handleModalCancel} disabled={submitting}>
                                Cancel
                            </Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                {editingRecord ? "Update" : "Save"}
                            </Button>
                        </Flex>
                    </Form>
                </Spin>
            </Modal>

            {/* Preview Details Modal */}
            <Modal
                title="Catalog Type Details"
                open={viewModalOpen}
                onCancel={() => {
                    setViewModalOpen(false);
                    setSelectedRecord(null);
                }}
                footer={[
                    <Button
                        key="close"
                        onClick={() => {
                            setViewModalOpen(false);
                            setSelectedRecord(null);
                        }}
                    >
                        Close
                    </Button>,
                ]}
                destroyOnHidden
                width={520}
            >
                <Spin spinning={viewLoading}>
                    {selectedRecord && (
                        <Flex vertical gap="middle">
                            <Flex justify="center">
                                {selectedRecord.image ? (
                                    <Image
                                        src={selectedRecord.image}
                                        alt={selectedRecord.name}
                                        width={120}
                                        height={120}
                                        style={{
                                            objectFit: "cover",
                                            borderRadius: 10,
                                            border: "1px solid #f0f0f0",
                                        }}
                                    />
                                ) : (
                                    <Avatar shape="square" icon={<PictureOutlined />} size={100} />
                                )}
                            </Flex>

                            <Descriptions bordered column={1} size="small">
                                <Descriptions.Item label="ID">#{selectedRecord.id}</Descriptions.Item>
                                <Descriptions.Item label="Name">
                                    <Text strong>{selectedRecord.name}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Slug">
                                    {selectedRecord.slug ? (
                                        <Tag color="blue">{selectedRecord.slug}</Tag>
                                    ) : (
                                        "—"
                                    )}
                                </Descriptions.Item>
                                <Descriptions.Item label="Status">
                                    <Tag
                                        color={selectedRecord.status?.toLowerCase() === "active" ? "success" : "error"}
                                        style={{ textTransform: "capitalize" }}
                                    >
                                        {selectedRecord.status || "inactive"}
                                    </Tag>
                                </Descriptions.Item>
                                <Descriptions.Item label="Created At">
                                    {formatDateTime(selectedRecord.created_at)}
                                </Descriptions.Item>
                                <Descriptions.Item label="Updated At">
                                    {formatDateTime(selectedRecord.updated_at)}
                                </Descriptions.Item>
                            </Descriptions>
                        </Flex>
                    )}
                </Spin>
            </Modal>

            {/* Upload Thumbnail Preview Modal */}
            <Modal
                open={previewOpen}
                title="Image Preview"
                footer={null}
                destroyOnHidden
                onCancel={() => {
                    setPreviewOpen(false);
                    setPreviewImage("");
                }}
            >
                {previewImage && (
                    <img
                        alt="Catalog type preview"
                        style={{ width: "100%", borderRadius: 8 }}
                        src={previewImage}
                    />
                )}
            </Modal>
        </div>
    );
}
