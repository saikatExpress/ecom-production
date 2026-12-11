import {
    CalendarOutlined,
    EditOutlined,
    EnvironmentOutlined,
    EyeOutlined,
    PhoneOutlined,
    SaveOutlined,
    ShoppingCartOutlined,
} from '@ant-design/icons';
import {
    Button,
    Card,
    Col,
    Descriptions,
    Divider,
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
} from 'antd';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usePermissions from '../../hooks/usePermissions';
import { getDatas, putData } from '../../services/request';
import { handleFormErrors } from '../../utils/formUtils';

const { Text, Title } = Typography;

const generateUUID = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};

const mergeOption = (list, existing, labelKey = 'name') => {
    const map = new Map();
    (Array.isArray(list) ? list : []).forEach((item) => {
        if (item?.id != null) {
            map.set(Number(item.id), {
                value: Number(item.id),
                label: item[labelKey] || item.name || item.district_name || `#${item.id}`,
            });
        }
    });
    if (existing?.id != null && !map.has(Number(existing.id))) {
        map.set(Number(existing.id), {
            value: Number(existing.id),
            label: existing[labelKey] || existing.name || existing.district_name || `#${existing.id}`,
        });
    }
    return Array.from(map.values());
};

const OrderPreview = ({ open, onClose, orderId, onUpdated }) => {
    const navigate = useNavigate();
    const { hasPermission } = usePermissions();
    const [form] = Form.useForm();

    const [loading, setLoading]     = useState(false);
    const [saving, setSaving]       = useState(false);
    const [order, setOrder]         = useState(null);
    const [statuses, setStatuses]   = useState([]);
    const [couriers, setCouriers]   = useState([]);
    const [districts, setDistricts] = useState([]);
    const [optsLoading, setOptsLoading] = useState(false);

    const activeFetchRef = useRef(0);
    const canUpdateOrder = hasPermission('order_update');

    const syncQuickUpdateForm = useCallback(
        (orderData) => {
            if (!orderData) return;
            form.setFieldsValue({
                status_id: orderData.status_id ? Number(orderData.status_id) : undefined,
                courier_id: orderData.courier_id ? Number(orderData.courier_id) : undefined,
                district_id: orderData.district_id ? Number(orderData.district_id) : undefined,
                shipping_address: orderData.shipping_address || '',
            });
        },
        [form]
    );

    const fetchOrderDetails = useCallback(async () => {
        if (!orderId) return;
        const requestId = activeFetchRef.current + 1;
        activeFetchRef.current = requestId;

        setLoading(true);
        try {
            const res = await getDatas(`/admin/order/${orderId}`);
            if (activeFetchRef.current !== requestId) return;

            if (res?.success && res?.data) {
                setOrder(res.data);
                syncQuickUpdateForm(res.data);
            }
        } catch (error) {
            console.error('Failed to fetch order', error);
        } finally {
            if (activeFetchRef.current === requestId) {
                setLoading(false);
            }
        }
    }, [orderId, syncQuickUpdateForm]);

    const fetchDropdownOptions = useCallback(async () => {
        if (!canUpdateOrder) return;
        if (statuses.length > 0 && couriers.length > 0 && districts.length > 0) return;

        setOptsLoading(true);
        try {
            const [statusRes, courierRes, districtRes] = await Promise.allSettled([
                statuses.length > 0 ? Promise.resolve(null) : getDatas('/admin/status/list'),
                couriers.length > 0 ? Promise.resolve(null) : getDatas('/admin/courier/list'),
                districts.length > 0 ? Promise.resolve(null) : getDatas('/admin/district/list'),
            ]);

            if (statusRes.status === 'fulfilled' && statusRes.value?.success && statusRes.value?.data) {
                setStatuses(statusRes.value.data);
            }
            if (courierRes.status === 'fulfilled' && courierRes.value?.success && courierRes.value?.data) {
                setCouriers(courierRes.value.data);
            }
            if (districtRes.status === 'fulfilled' && districtRes.value?.success && districtRes.value?.data) {
                setDistricts(districtRes.value.data);
            }
        } catch (error) {
            console.error('Failed to fetch order dropdown options:', error);
        } finally {
            setOptsLoading(false);
        }
    }, [canUpdateOrder, statuses.length, couriers.length, districts.length]);

    useEffect(() => {
        if (open && orderId) {
            fetchOrderDetails();
            fetchDropdownOptions();
        } else {
            activeFetchRef.current += 1;
            setOrder(null);
            form.resetFields();
        }
    }, [open, orderId, fetchOrderDetails, fetchDropdownOptions, form]);

    const statusOptions = useMemo(
        () => mergeOption(statuses, order?.current_status, 'name'),
        [statuses, order?.current_status]
    );
    const courierOptions = useMemo(
        () => mergeOption(couriers, order?.courier, 'name'),
        [couriers, order?.courier]
    );
    const districtOptions = useMemo(
        () => mergeOption(districts, order?.district, 'district_name'),
        [districts, order?.district]
    );

    const handleGoToEdit = () => {
        if (!order?.id) return;
        onClose?.();
        navigate(`/edit/order/${order.id}`);
    };

    const handleQuickUpdate = async (values) => {
        if (!order?.id) return;

        const items = (order.details || []).map((d) => ({
            product_id: d.product_id,
            product_variant_id: d.product_variant_id || null,
            quantity: d.quantity,
        }));

        if (items.length === 0) {
            message.error('Order has no items; please update from the full Edit page.');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                status_id: Number(values.status_id),
                courier_id: values.courier_id ? Number(values.courier_id) : null,
                district_id: values.district_id ? Number(values.district_id) : null,
                shipping_address: values.shipping_address.trim(),
                customer_name: order.customer_name,
                phone_number: order.phone_number,
                customer_type_id: order.customer_type_id ?? null,
                order_source_id: order.order_source_id ?? null,
                delivery_gateway_id: order.delivery_gateway_id ?? null,
                payment_gateway_id: order.payment_gateway_id ?? null,
                coupon_id: order.coupon_id ?? null,
                pickup_store_id: order.pickup_store_id ?? null,
                item_weight: order.item_weight ?? null,
                note: order.note ?? null,
                delivery_charge: Number(order.delivery_charge) || 0,
                advanced_payment: Number(order.advanced_payment) || 0,
                special_discount: Number(order.special_discount) || 0,
                coupon_discount: Number(order.coupon_discount) || 0,
                additional_cost: Number(order.additional_cost) || 0,
                paid_status: order.paid_status || 'unpaid',
                items,
                idempotency_key: generateUUID(),
            };

            const res = await putData(`/admin/order/${order.id}`, payload);
            if (res?.success) {
                message.success(res.message || 'Order updated successfully!');
                await fetchOrderDetails();
                onUpdated?.(res.data || order);
            } else {
                message.error(res?.message || 'Failed to update order.');
            }
        } catch (error) {
            console.error('Failed to quick update order:', error);
            if (error?.response?.status === 422 && error?.response?.data?.errors) {
                handleFormErrors(error, form, message.error);
                message.error(error?.response?.data?.message || 'Please fix the validation errors.');
            } else {
                message.error(error?.response?.data?.message || 'Failed to update order.');
            }
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        {
            title: 'Product',
            key: 'product',
            render: (_, record) => (
                <Flex gap={12} align="flex-start">
                    {record.product_img_path ? (
                        <div style={{ width: 50, height: 50, borderRadius: 6, overflow: 'hidden', border: '1px solid #e8e8e8' }}>
                            <img src={record.product_img_path} alt="product" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                    ) : (
                        <div style={{ width: 50, height: 50, borderRadius: 6, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShoppingCartOutlined style={{ fontSize: 20, color: '#bfbfbf' }} />
                        </div>
                    )}
                    <div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: '#1a1a1a', marginBottom: 4 }}>{record.product_name}</div>
                        <div style={{ fontSize: 12, color: '#666' }}>SKU: {record.product_sku}</div>
                        {record.variant_name && <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{record.variant_name}</div>}
                    </div>
                </Flex>
            ),
        },
        {
            title: 'Price',
            dataIndex: 'sell_price',
            key: 'sell_price',
            align: 'right',
            render: (val) => `৳${parseFloat(val || 0).toLocaleString()}`,
        },
        {
            title: 'Qty',
            dataIndex: 'quantity',
            key: 'quantity',
            align: 'center',
            render: (val) => <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>{val}</Tag>,
        },
        {
            title: 'Total',
            key: 'total',
            align: 'right',
            render: (_, record) => (
                <Text strong style={{ color: '#1a1a1a' }}>
                    ৳{(parseFloat(record.sell_price || 0) * parseFloat(record.quantity || 0)).toLocaleString()}
                </Text>
            ),
        },
    ];

    return (
        <Modal
            title={
                order ? (
                    <Flex align="center" gap={12}>
                        <span>Order Preview</span>
                        <Tag color="cyan" style={{ fontSize: 13, padding: '2px 8px', borderRadius: 12, border: 'none' }}>
                            {order.invoice_number}
                        </Tag>
                    </Flex>
                ) : (
                    'Order Preview'
                )
            }
            open={open}
            onCancel={onClose}
            width={1000}
            footer={null}
            styles={{ body: { padding: '16px 0 0' } }}
            destroyOnHidden
        >
            <Spin spinning={loading}>
                {order && (
                    <div style={{ padding: '0 24px 24px' }}>
                        {/* Quick Action Header Bar */}
                        <Flex
                            justify="space-between"
                            align="center"
                            wrap="wrap"
                            gap={8}
                            style={{
                                marginBottom: 16,
                                padding: '10px 14px',
                                borderRadius: 8,
                                background: '#fafafa',
                                border: '1px solid #f0f0f0',
                            }}
                        >
                            <Space wrap size={8}>
                                {order.order_source?.name && (
                                    <Tag color={order.order_source.color_code || 'blue'} style={{ margin: 0 }}>
                                        {order.order_source.name}
                                    </Tag>
                                )}
                                {order.current_status?.name && (
                                    <Tag color="blue" style={{ margin: 0 }}>
                                        {order.current_status.name}
                                    </Tag>
                                )}
                                {order.order_date && (
                                    <Text type="secondary" style={{ fontSize: 12 }}>
                                        <CalendarOutlined style={{ marginRight: 4 }} />
                                        {new Date(order.order_date).toLocaleString('en-US', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true,
                                        })}
                                    </Text>
                                )}
                            </Space>

                            {canUpdateOrder && (
                                <Tooltip title="Open Order Edit Page">
                                    <Button
                                        type="primary"
                                        ghost
                                        size="small"
                                        icon={<EyeOutlined />}
                                        onClick={handleGoToEdit}
                                    >
                                        View
                                    </Button>
                                </Tooltip>
                            )}
                        </Flex>

                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={8}>
                                <Card title="Customer Information" size="small" variant="borderless" style={{ height: '100%', background: '#f8f9fa', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                                    <div style={{ marginBottom: 8 }}>
                                        <Text strong style={{ fontSize: 15 }}>{order.customer_name}</Text>
                                        {order.customer_type && <Tag color="green" style={{ marginLeft: 8, border: 'none' }}>{order.customer_type.name}</Tag>}
                                    </div>
                                    <div style={{ marginBottom: 6, color: '#555' }}>
                                        <PhoneOutlined style={{ marginRight: 6 }} /> {order.phone_number}
                                    </div>
                                    <div style={{ color: '#555', display: 'flex', alignItems: 'flex-start' }}>
                                        <EnvironmentOutlined style={{ marginRight: 6, marginTop: 4 }} />
                                        <span>
                                            {order.shipping_address}
                                            <br />
                                            <Text type="secondary" style={{ fontSize: 12 }}>{order.district?.name}</Text>
                                        </span>
                                    </div>
                                </Card>
                            </Col>
                            <Col xs={24} md={8}>
                                <Card title="Order Details" size="small" variant="borderless" style={{ height: '100%', background: '#f8f9fa', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                                    <Descriptions column={1} size="small" styles={{ label: { color: '#888' }, content: { fontWeight: 500 } }}>
                                        <Descriptions.Item label="Date">
                                            {new Date(order.order_date).toLocaleString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Status">
                                            <Tag color="blue" style={{ border: 'none' }}>{order.current_status?.name}</Tag>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Payment Info">
                                            {order.payment_gateway?.name}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Courier">
                                            {order.courier?.name || 'N/A'}
                                        </Descriptions.Item>
                                        {order.tracking_code && (
                                            <Descriptions.Item label="Tracking">
                                                <Text copyable style={{ color: '#1677ff' }}>{order.tracking_code}</Text>
                                            </Descriptions.Item>
                                        )}
                                    </Descriptions>
                                </Card>
                            </Col>
                            <Col xs={24} md={8}>
                                <Card title="Financial Summary" size="small" variant="borderless" style={{ height: '100%', background: '#fff1f0', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                                    <Descriptions column={1} size="small" styles={{ label: { color: '#888' }, content: { fontWeight: 500 } }}>
                                        <Descriptions.Item label="Payment Status">
                                            <Tag color={order.paid_status === 'paid' ? 'green' : order.paid_status === 'partial' ? 'orange' : 'red'} style={{ textTransform: 'capitalize', border: 'none' }}>
                                                {order.paid_status}
                                            </Tag>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Total Payable">
                                            <Text strong style={{ fontSize: 16 }}>৳{parseFloat(order.total_payable_amount || 0).toLocaleString()}</Text>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Advance">
                                            <Text type="success">৳{parseFloat(order.advanced_payment || 0).toLocaleString()}</Text>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Due">
                                            <Text type="danger" strong>৳{parseFloat(order.due || 0).toLocaleString()}</Text>
                                        </Descriptions.Item>
                                    </Descriptions>
                                </Card>
                            </Col>
                        </Row>

                        {/* Quick Update Form (Status, Courier, District, Address) */}
                        {canUpdateOrder && (
                            <Card
                                size="small"
                                title={
                                    <Space size={8}>
                                        <EditOutlined style={{ color: '#1677ff' }} />
                                        <span>Quick Update Order</span>
                                    </Space>
                                }
                                style={{
                                    marginTop: 16,
                                    background: '#f6f9ff',
                                    borderColor: '#d6e4ff',
                                }}
                                styles={{ body: { paddingBottom: 4 } }}
                            >
                                <Form form={form} layout="vertical" onFinish={handleQuickUpdate}>
                                    <Row gutter={12}>
                                        <Col xs={24} sm={12} md={8}>
                                            <Form.Item
                                                name="status_id"
                                                label="Order Status"
                                                rules={[{ required: true, message: 'Please select status' }]}
                                                style={{ marginBottom: 12 }}
                                            >
                                                <Select
                                                    placeholder="Select Status"
                                                    showSearch
                                                    optionFilterProp="label"
                                                    loading={optsLoading}
                                                    options={statusOptions}
                                                />
                                            </Form.Item>
                                        </Col>

                                        <Col xs={24} sm={12} md={8}>
                                            <Form.Item
                                                name="courier_id"
                                                label="Courier"
                                                style={{ marginBottom: 12 }}
                                            >
                                                <Select
                                                    placeholder="Select Courier"
                                                    allowClear
                                                    showSearch
                                                    optionFilterProp="label"
                                                    loading={optsLoading}
                                                    options={courierOptions}
                                                />
                                            </Form.Item>
                                        </Col>

                                        <Col xs={24} sm={24} md={8}>
                                            <Form.Item
                                                name="district_id"
                                                label="District"
                                                style={{ marginBottom: 12 }}
                                            >
                                                <Select
                                                    placeholder="Select District"
                                                    allowClear
                                                    showSearch
                                                    optionFilterProp="label"
                                                    loading={optsLoading}
                                                    options={districtOptions}
                                                />
                                            </Form.Item>
                                        </Col>

                                        <Col xs={24} md={18}>
                                            <Form.Item
                                                name="shipping_address"
                                                label="Shipping Address"
                                                rules={[{ required: true, whitespace: true, message: 'Please enter shipping address' }]}
                                                style={{ marginBottom: 12 }}
                                            >
                                                <Input.TextArea
                                                    rows={1}
                                                    autoSize={{ minRows: 1, maxRows: 3 }}
                                                    placeholder="Enter full shipping address..."
                                                />
                                            </Form.Item>
                                        </Col>

                                        <Col xs={24} md={6} style={{ display: 'flex', alignItems: 'flex-end', marginBottom: 12 }}>
                                            <Button
                                                type="primary"
                                                htmlType="submit"
                                                icon={<SaveOutlined />}
                                                loading={saving}
                                                block
                                            >
                                                Update Order
                                            </Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </Card>
                        )}

                        <div style={{ marginTop: 20 }}>
                            <Title level={5} style={{ marginBottom: 12, color: '#1a1a1a' }}>Order Items</Title>
                            <Table
                                columns={columns}
                                dataSource={order.details || []}
                                rowKey="id"
                                pagination={false}
                                size="middle"
                                bordered
                            />
                        </div>

                        <Row justify="end" style={{ marginTop: 20 }}>
                            <Col xs={24} sm={12} md={8}>
                                <div style={{ background: '#f8f9fa', padding: 16, borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                                    <Flex justify="space-between" style={{ marginBottom: 8 }}>
                                        <Text type="secondary">Net Amount</Text>
                                        <Text strong>৳{parseFloat(order.net_order_amount || 0).toLocaleString()}</Text>
                                    </Flex>
                                    {parseFloat(order.delivery_charge || 0) > 0 && (
                                        <Flex justify="space-between" style={{ marginBottom: 8 }}>
                                            <Text type="secondary">Delivery Charge</Text>
                                            <Text strong>+৳{parseFloat(order.delivery_charge || 0).toLocaleString()}</Text>
                                        </Flex>
                                    )}
                                    {parseFloat(order.additional_cost || 0) > 0 && (
                                        <Flex justify="space-between" style={{ marginBottom: 8 }}>
                                            <Text type="secondary">Additional Cost</Text>
                                            <Text strong>+৳{parseFloat(order.additional_cost || 0).toLocaleString()}</Text>
                                        </Flex>
                                    )}
                                    {(parseFloat(order.special_discount || 0) + parseFloat(order.coupon_discount || 0)) > 0 && (
                                        <Flex justify="space-between" style={{ marginBottom: 8 }}>
                                            <Text type="secondary">Discount</Text>
                                            <Text type="danger" strong>-৳{(parseFloat(order.special_discount || 0) + parseFloat(order.coupon_discount || 0)).toLocaleString()}</Text>
                                        </Flex>
                                    )}
                                    <Divider style={{ margin: '12px 0' }} />
                                    <Flex justify="space-between" align="center">
                                        <Text strong style={{ fontSize: 15 }}>Total Payable</Text>
                                        <Text strong style={{ fontSize: 18, color: '#1677ff' }}>৳{parseFloat(order.total_payable_amount || 0).toLocaleString()}</Text>
                                    </Flex>
                                </div>
                            </Col>
                        </Row>
                    </div>
                )}
            </Spin>
        </Modal>
    );
};

export default OrderPreview;
