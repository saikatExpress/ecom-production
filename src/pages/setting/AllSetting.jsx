import { ClearOutlined, DeleteOutlined, EditOutlined, FilterOutlined, MinusCircleOutlined, PlusOutlined, ReloadOutlined, SearchOutlined, SettingOutlined, UploadOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Card, ColorPicker, Flex, Form, Image, Input, InputNumber, Modal, Select, Space, Switch, Table, Tag, Tooltip, Typography, Upload, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import DeleteAlert from "../../components/common/DeleteAlert";
import { fetchAllSettings } from "../../features/setting/settingThunk";
import useTitle from "../../hooks/useTitle";
import { deleteData, getDatas, postData, putData } from "../../services/request";
import { handleFormErrors } from "../../utils/formUtils";
import { isDropdownSettingType, normalizeSettingOptions } from "../../utils/settingUtils";

const { Title, Text } = Typography;

const groupOptions = [
    { label: 'General', value: 'general' },
    { label: 'Logo', value: 'logo' },
    { label: 'Theme', value: 'theme' },
    { label: 'Product', value: 'product' },
    { label: 'Top Header', value: 'top_header' },
    { label: 'Header & Footer', value: 'header-footer' },
    { label: 'Checkout', value: 'checkout' },
    { label: 'Seo', value: 'seo' }
];

const typeOptions = [
    { label: 'String', value: 'string' },
    { label: 'Email', value: 'email' },
    { label: 'Textarea', value: 'textarea' },
    { label: 'Boolean', value: 'boolean' },
    { label: 'URL', value: 'url' },
    { label: 'Number', value: 'number' },
    { label: 'Dropdown', value: 'dropdown' },
    { label: 'Select', value: 'select' },
    { label: 'Color', value: 'color' },
    { label: 'Image', value: 'image' },
];

const normalizeBooleanValue = (val) => (
    val === true || val === 1 || val === '1' || val === 'true'
);

const AllSetting = () => {
    useTitle("All Settings");
    const dispatch = useDispatch();

    const [form] = Form.useForm();
    const selectedType = Form.useWatch('type', form);
    const watchedOptions = Form.useWatch('options', form);
    const isDropdownType = isDropdownSettingType(selectedType);
    const liveDropdownOptions = useMemo(
        () => normalizeSettingOptions(watchedOptions),
        [watchedOptions]
    );

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [settings, setSettings] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSetting, setEditingSetting] = useState(null);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 20 });

    // Filter states
    const [selectedGroup, setSelectedGroup] = useState(undefined);
    const [searchKey, setSearchKey]         = useState("");

    // Dynamic group options combined with static group options
    const allGroupOptions = useMemo(() => {
        const existingValues = new Set(groupOptions.map((g) => g.value));
        const dynamicGroups = [];
        settings.forEach((s) => {
            if (s.group_name && !existingValues.has(s.group_name)) {
                existingValues.add(s.group_name);
                dynamicGroups.push({
                    label: s.group_name.replace(/[-_]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
                    value: s.group_name,
                });
            }
        });
        return [...groupOptions, ...dynamicGroups];
    }, [settings]);

    const handleTableChange = (newPagination) => {
        setPagination(newPagination);
    };

    const fetchSettings = async (group = selectedGroup, search = searchKey) => {
        setLoading(true);
        try {
            const params = {};
            if (group) params.group_name = group;
            if (search && search.trim()) params.search_key = search.trim();

            const res = await getDatas("/admin/setting", params);
            if (res?.success && res?.data) {
                const flattened = [];
                Object.keys(res.data).forEach((groupName) => {
                    const groupItems = res.data[groupName];
                    if (Array.isArray(groupItems)) {
                        flattened.push(...groupItems);
                    }
                });
                setSettings(flattened);
            } else if (Array.isArray(res?.data)) {
                setSettings(res.data);
            } else if (res?.data && typeof res.data === 'object') {
                const flattened = [];
                Object.keys(res.data).forEach((groupName) => {
                    const groupItems = res.data[groupName];
                    if (Array.isArray(groupItems)) {
                        flattened.push(...groupItems);
                    }
                });
                setSettings(flattened);
            } else {
                setSettings([]);
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error);
            message.error("Failed to load settings.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const handleGroupChange = (value) => {
        setSelectedGroup(value);
        setPagination((prev) => ({ ...prev, current: 1 }));
        fetchSettings(value, searchKey);
    };

    const handleSearch = (value) => {
        setSearchKey(value);
        setPagination((prev) => ({ ...prev, current: 1 }));
        fetchSettings(selectedGroup, value);
    };

    const handleReset = () => {
        setSelectedGroup(undefined);
        setSearchKey("");
        setPagination((prev) => ({ ...prev, current: 1 }));
        fetchSettings(undefined, "");
    };

    const handleRefresh = () => {
        fetchSettings(selectedGroup, searchKey);
    };

    const handleOpenCreate = () => {
        setEditingSetting(null);
        form.resetFields();
        form.setFieldsValue({ type: 'string' });
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingSetting(record);
        form.resetFields();

        const isDropdown = isDropdownSettingType(record.type);
        const normalizedOptions = isDropdown
            ? normalizeSettingOptions(record.options)
            : undefined;

        let initialValue = record.value;
        if (record.type === 'boolean') {
            initialValue = normalizeBooleanValue(record.value);
        } else if (record.type === 'image') {
            initialValue = undefined;
        }

        form.setFieldsValue({
            group_name: record.group_name,
            setting_key: record.setting_key,
            label: record.label,
            type: record.type,
            description: record.description || '',
            options: isDropdown
                ? (normalizedOptions.length > 0 ? normalizedOptions : [{ label: '', value: '' }])
                : undefined,
            value: initialValue,
        });

        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        if (submitting) return;
        setIsModalOpen(false);
        setEditingSetting(null);
        form.resetFields();
    };

    const onFinish = async (values) => {
        const isEditing = Boolean(editingSetting);
        const uploadedFile = values.value?.fileList?.[0]?.originFileObj;
        const requiresNewImage =
            values.type === 'image' && (!isEditing || editingSetting?.type !== 'image');

        if (requiresNewImage && !uploadedFile) {
            message.warning('Please select an image file.');
            return;
        }

        setSubmitting(true);
        try {
            let res;

            if (values.type === 'image' && uploadedFile) {
                const formData = new FormData();
                formData.append('group_name', values.group_name);
                formData.append('setting_key', values.setting_key.trim());
                formData.append('label', values.label.trim());
                formData.append('type', values.type);
                formData.append('description', values.description?.trim() || '');
                formData.append('value', uploadedFile);

                if (isEditing) {
                    formData.append('_method', 'PUT');
                    res = await postData(`/admin/setting/${editingSetting.id}`, formData);
                } else {
                    res = await postData("/admin/setting", formData);
                }
            } else {
                let finalValue = values.value;
                if (values.type === 'color' && typeof finalValue === 'object' && finalValue?.toHexString) {
                    finalValue = finalValue.toHexString();
                } else if (values.type === 'boolean') {
                    finalValue = values.value ? 1 : 0;
                } else if (values.type === 'image') {
                    finalValue = undefined;
                }

                const cleanOptions = isDropdownSettingType(values.type)
                    ? (values.options || [])
                          .map((opt) => ({
                              label: String(opt?.label ?? '').trim(),
                              value: String(opt?.value ?? '').trim(),
                          }))
                          .filter((opt) => opt.label && opt.value)
                    : undefined;

                const payload = {
                    group_name: values.group_name,
                    setting_key: values.setting_key.trim(),
                    label: values.label.trim(),
                    type: values.type,
                    description: values.description?.trim() || null,
                    ...(finalValue !== undefined ? { value: finalValue } : {}),
                    ...(cleanOptions ? { options: cleanOptions } : {}),
                };

                res = isEditing
                    ? await putData(`/admin/setting/${editingSetting.id}`, payload)
                    : await postData("/admin/setting", payload);
            }

            if (res?.success) {
                message.success(
                    res?.message || (isEditing ? 'Setting updated successfully!' : 'Setting created successfully!')
                );
                setIsModalOpen(false);
                setEditingSetting(null);
                form.resetFields();
                fetchSettings(selectedGroup, searchKey);
                dispatch(fetchAllSettings());
            } else {
                message.error(res?.message || (isEditing ? 'Failed to update setting' : 'Failed to create setting'));
            }
        } catch (error) {
            console.error(isEditing ? "Update setting error:" : "Create setting error:", error);
            handleFormErrors(error, form, message.error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await deleteData(`/admin/setting/${id}`);
            if (res?.success) {
                message.success(res?.message || 'Setting deleted successfully!');
                fetchSettings(selectedGroup, searchKey);
                dispatch(fetchAllSettings());
            } else {
                message.error(res?.message || 'Failed to delete setting');
            }
        } catch (error) {
            console.error("Delete setting error:", error);
            message.error(error?.response?.data?.message || 'An error occurred while deleting setting');
        }
    };

    const imageUploadRequired =
        selectedType === 'image' && (!editingSetting || editingSetting.type !== 'image');

    const columns = [
        {
            title: 'SL',
            key: 'sl',
            width: 70,
            render: (text, record, index) => (pagination.current - 1) * pagination.pageSize + index + 1,
        },
        {
            title: 'Group',
            dataIndex: 'group_name',
            key: 'group_name',
            render: (text) => <Tag color="blue">{text?.toUpperCase()}</Tag>,
        },
        {
            title: 'Label',
            dataIndex: 'label',
            key: 'label',
            render: (text) => <Text strong>{text}</Text>,
        },
        {
            title: 'Setting Key',
            dataIndex: 'setting_key',
            key: 'setting_key',
            render: (text) => <Text code>{text}</Text>,
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (text) => <Tag color="purple">{text}</Tag>,
        },
        {
            title: 'Value',
            dataIndex: 'value',
            key: 'value',
            render: (text, record) => {
                if (record.type === 'image') {
                    return <img src={text} alt="preview" style={{ maxHeight: 30, maxWidth: 100, objectFit: 'contain' }} />;
                }
                if (record.type === 'color') {
                    return (
                        <Flex align="center" gap={8}>
                            <div style={{ width: 16, height: 16, background: text, borderRadius: 4, border: '1px solid #d9d9d9' }} />
                            <span>{text}</span>
                        </Flex>
                    );
                }
                if (isDropdownSettingType(record.type)) {
                    const opts = normalizeSettingOptions(record.options);
                    const matched = opts.find((opt) => String(opt.value) === String(text));
                    return (
                        <Space size={6} wrap>
                            <Tag color="cyan" style={{ margin: 0 }}>
                                {matched ? matched.label : String(text ?? '—')}
                            </Tag>
                            {opts.length > 0 && (
                                <Tooltip title={opts.map((o) => `${o.label} (${o.value})`).join(', ')}>
                                    <Text type="secondary" style={{ fontSize: 11 }}>
                                        ({opts.length} options)
                                    </Text>
                                </Tooltip>
                            )}
                        </Space>
                    );
                }
                if (typeof text === 'boolean' || text === 1 || text === 0 || text === '1' || text === '0' || text === true || text === false) {
                    const isTrue = normalizeBooleanValue(text);
                    return <Tag color={isTrue ? 'green' : 'red'}>{isTrue ? 'True' : 'False'}</Tag>;
                }
                return (
                    <div style={{ maxWidth: 250, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {text !== null && text !== undefined && text !== '' ? String(text) : '—'}
                    </div>
                );
            }
        },
        {
            title: 'Action',
            key: 'action',
            align: 'center',
            width: 110,
            fixed: 'right',
            render: (_, record) => (
                <Space size={0}>
                    <Tooltip title="Edit">
                        <Button
                            type="text"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record)}
                            style={{ color: '#52c41a' }}
                        />
                    </Tooltip>

                    <DeleteAlert
                        variant="permanent"
                        entity="Setting"
                        itemName={record.label || record.setting_key}
                        details={[
                            { label: "Group", value: record.group_name?.toUpperCase(), color: "blue" },
                            { label: "Key", value: record.setting_key },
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
                </Space>
            ),
        },
    ];

    return (
        <div style={{ margin: 5 }}>
            <div style={{
                background  : 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
                padding     : '16px 24px',
                borderRadius: 10,
                marginBottom: 20,
                boxShadow   : '0 4px 15px rgba(22, 119, 255, 0.3)',
                display     : 'flex',
                justifyContent: 'space-between',
                alignItems  : 'center'
            }}>
                <div>
                    <Breadcrumb
                        items={[
                            { title: <span style={{ color: 'rgba(255,255,255,0.7)' }}>Dashboard</span> },
                            { title: <span style={{ color: 'rgba(255,255,255,0.7)' }}>Settings</span> },
                            { title: <span style={{ color: '#fff' }}>All Settings</span> },
                        ]}
                        separator={<span style={{ color: 'rgba(255,255,255,0.5)' }}>/</span>}
                    />
                    <Title level={4} style={{ margin: '8px 0 0', color: '#fff' }}>
                        <SettingOutlined style={{ marginRight: 8 }} />
                        All Settings
                    </Title>
                </div>
                
                <Button 
                    type="primary" 
                    icon={<PlusOutlined />} 
                    size="large"
                    onClick={handleOpenCreate}
                    style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderColor: 'transparent',
                        boxShadow: 'none'
                    }}
                >
                    Create Setting
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                {/* Search & Filter Toolbar */}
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
                    <Flex wrap="wrap" gap="small" align="center" justify="space-between">
                        <Space wrap gap="small">
                            {/* Filter by Group */}
                            <Select
                                placeholder="Filter by Group"
                                allowClear
                                style={{ width: 190 }}
                                value={selectedGroup}
                                onChange={handleGroupChange}
                                options={allGroupOptions}
                            />

                            {/* Search by Key or Label */}
                            <Input.Search
                                placeholder="Search key or label..."
                                allowClear
                                enterButton={<SearchOutlined />}
                                style={{ width: 260 }}
                                value={searchKey}
                                onChange={(e) => setSearchKey(e.target.value)}
                                onSearch={handleSearch}
                            />

                            {/* Reset Button */}
                            {(selectedGroup || searchKey) && (
                                <Button icon={<ClearOutlined />} onClick={handleReset}>
                                    Reset
                                </Button>
                            )}
                        </Space>

                        <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={loading}>
                            Refresh
                        </Button>
                    </Flex>
                </Card>

                <Table 
                    columns={columns} 
                    dataSource={settings} 
                    rowKey="id" 
                    loading={loading}
                    pagination={pagination}
                    onChange={handleTableChange}
                    scroll={{ x: 850 }}
                />
            </Card>

            <Modal 
                title={editingSetting ? `Edit Setting: ${editingSetting.label || editingSetting.setting_key}` : "Create New Setting"} 
                open={isModalOpen} 
                onCancel={handleCloseModal}
                footer={null}
                destroyOnHidden
                mask={{ closable: !submitting }}
                closable={!submitting}
            >
                <Form layout="vertical" form={form} onFinish={onFinish} initialValues={{ type: 'string' }}>
                    <Form.Item name="group_name" label="Group Name" rules={[{ required: true, message: 'Please select a group' }]}>
                        <Select options={allGroupOptions} placeholder="Select Group" />
                    </Form.Item>
                    
                    <Form.Item name="setting_key" label="Setting Key" rules={[{ required: true, whitespace: true, message: 'Please enter setting key' }]}>
                        <Input placeholder="e.g., site_name" />
                    </Form.Item>
                    
                    <Form.Item name="label" label="Label" rules={[{ required: true, whitespace: true, message: 'Please enter label' }]}>
                        <Input placeholder="e.g., Site Name" />
                    </Form.Item>
                    
                    <Form.Item name="type" label="Type" rules={[{ required: true, message: 'Please select type' }]}>
                        <Select
                            options={typeOptions}
                            placeholder="Select Type"
                            onChange={(val) => {
                                if (val === 'boolean') {
                                    form.setFieldsValue({ value: false, options: undefined });
                                } else if (isDropdownSettingType(val)) {
                                    const existingOpts = editingSetting && isDropdownSettingType(editingSetting.type)
                                        ? normalizeSettingOptions(editingSetting.options)
                                        : [];
                                    form.setFieldsValue({
                                        value: undefined,
                                        options: existingOpts.length > 0 ? existingOpts : [{ label: '', value: '' }],
                                    });
                                } else {
                                    form.setFieldsValue({ value: undefined, options: undefined });
                                }
                            }}
                        />
                    </Form.Item>

                    {isDropdownType && (
                        <Form.Item label="Dropdown Options" required style={{ marginBottom: 12 }}>
                            <Form.List name="options">
                                {(fields, { add, remove }) => (
                                    <div
                                        style={{
                                            background: '#fafafa',
                                            border: '1px solid #f0f0f0',
                                            borderRadius: 8,
                                            padding: '12px 12px 8px',
                                        }}
                                    >
                                        {fields.map(({ key, name, ...restField }) => (
                                            <Flex key={key} align="start" gap={8} style={{ marginBottom: 8 }}>
                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'label']}
                                                    rules={[{ required: true, whitespace: true, message: 'Label required' }]}
                                                    style={{ flex: 1, marginBottom: 0 }}
                                                >
                                                    <Input placeholder="Label (e.g., Style 1)" />
                                                </Form.Item>
                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'value']}
                                                    rules={[{ required: true, whitespace: true, message: 'Value required' }]}
                                                    style={{ flex: 1, marginBottom: 0 }}
                                                >
                                                    <Input placeholder="Value (e.g., style_1)" />
                                                </Form.Item>
                                                {fields.length > 1 && (
                                                    <Button
                                                        type="text"
                                                        danger
                                                        icon={<MinusCircleOutlined />}
                                                        onClick={() => remove(name)}
                                                        style={{ marginTop: 2 }}
                                                    />
                                                )}
                                            </Flex>
                                        ))}
                                        <Button
                                            type="dashed"
                                            onClick={() => add({ label: '', value: '' })}
                                            block
                                            icon={<PlusOutlined />}
                                            size="small"
                                            style={{ marginTop: 4 }}
                                        >
                                            Add Option
                                        </Button>
                                    </div>
                                )}
                            </Form.List>
                        </Form.Item>
                    )}

                    {selectedType === 'image' && editingSetting?.type === 'image' && editingSetting?.value && (
                        <div
                            style={{
                                marginBottom: 12,
                                padding: 10,
                                borderRadius: 8,
                                background: '#fafafa',
                                border: '1px solid #f0f0f0',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                            }}
                        >
                            <Image
                                src={editingSetting.value}
                                alt={editingSetting.label}
                                width={48}
                                height={48}
                                style={{ objectFit: 'contain', borderRadius: 6, background: '#fff', border: '1px solid #e8e8e8' }}
                            />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                Current image will stay unchanged unless you upload a new file.
                            </Text>
                        </div>
                    )}

                    {selectedType && (
                        <Form.Item 
                            name="value" 
                            label={isDropdownType ? (editingSetting ? "Selected Value" : "Default Value") : "Value"}
                            valuePropName={selectedType === 'boolean' ? 'checked' : 'value'}
                            getValueFromEvent={selectedType === 'image' ? (e) => e : undefined}
                            rules={
                                selectedType === 'boolean' || (selectedType === 'image' && !imageUploadRequired)
                                    ? []
                                    : selectedType === 'image'
                                    ? [
                                          {
                                              validator: (_, val) =>
                                                  val?.fileList?.[0]?.originFileObj
                                                      ? Promise.resolve()
                                                      : Promise.reject(new Error('Please select an image file')),
                                          },
                                      ]
                                    : selectedType === 'email'
                                    ? [
                                          { required: true, message: 'Please provide an email address' },
                                          { type: 'email', message: 'Please enter a valid email address' },
                                      ]
                                    : [{ required: true, message: 'Please provide a value' }]
                            }
                        >
                            {selectedType === 'string' || selectedType === 'url' ? <Input placeholder="Enter value" /> :
                             selectedType === 'email' ? <Input type="email" placeholder="Enter email address" /> :
                             isDropdownType ? (
                                <Select
                                    placeholder={
                                        liveDropdownOptions.length > 0
                                            ? "Select value"
                                            : "Add options above first"
                                    }
                                    options={liveDropdownOptions}
                                    allowClear
                                />
                             ) :
                             selectedType === 'textarea' ? <Input.TextArea rows={3} placeholder="Enter value" /> :
                             selectedType === 'boolean' ? <Switch /> :
                             selectedType === 'number' ? <InputNumber style={{ width: '100%' }} placeholder="Enter number" /> :
                             selectedType === 'color' ? <ColorPicker format="hex" showText /> :
                             selectedType === 'image' ? (
                                <Upload beforeUpload={() => false} maxCount={1} accept="image/*">
                                    <Button icon={<UploadOutlined />}>
                                        {editingSetting?.type === 'image' ? 'Replace Image' : 'Select Image'}
                                    </Button>
                                </Upload>
                             ) : <Input />}
                        </Form.Item>
                    )}

                    <Form.Item name="description" label="Description">
                        <Input placeholder="Optional short description" />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button onClick={handleCloseModal} disabled={submitting} style={{ marginRight: 8 }}>
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={submitting}>
                            {editingSetting ? 'Update' : 'Create'}
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AllSetting;
