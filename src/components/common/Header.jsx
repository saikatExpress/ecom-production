import { BellOutlined, CheckOutlined, ClearOutlined, ClockCircleOutlined, FullscreenExitOutlined, FullscreenOutlined, GlobalOutlined, LogoutOutlined, MenuOutlined, MessageOutlined, MoonOutlined, PhoneOutlined, ProfileOutlined, QuestionCircleOutlined, ReloadOutlined, SearchOutlined, SettingOutlined, ShoppingCartOutlined, SunOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Badge, Button, Dropdown, Empty, Flex, Input, List, message, Modal, Space, Spin, Tag, Tooltip, Typography } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../features/auth/authSlice";
import usePermissions from "../../hooks/usePermissions";
import { getDatas, postData } from "../../services/request";
import OrderPreview from "../order/OrderPreview";
import "./Header.css";

const { Text } = Typography;

const formatOrderTimestamp = (value) => {
    if (!value) return "";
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

const formatRelativeTime = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    const diffMs   = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};

const getReadOrdersStorageKey = (userId) =>
    userId ? `read_order_notifications_${userId}` : "read_order_notifications";

const loadReadOrderIds = (key) => {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed)
            ? parsed.map(Number).filter((id) => !Number.isNaN(id))
            : [];
    } catch {
        return [];
    }
};

export default function Header({ isDarkMode, setIsDarkMode, setSidebarOpen }) {
    const { t, i18n } = useTranslation();
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { hasPermission } = usePermissions();

    const [isFullscreen, setIsFullscreen] = useState(false);

    const [cacheModalVisible, setCacheModalVisible] = useState(false);
    const [cacheData, setCacheData] = useState("");
    const [cacheLoading, setCacheLoading] = useState(false);

    const [latestOrders, setLatestOrders]       = useState([]);
    const [notifLoading, setNotifLoading]       = useState(false);
    const [notifOpen, setNotifOpen]             = useState(false);
    const [previewOrderId, setPreviewOrderId]   = useState(null);

    const readStorageKey = getReadOrdersStorageKey(user?.id);
    const [readOrderIds, setReadOrderIds] = useState(() => loadReadOrderIds(readStorageKey));

    useEffect(() => {
        setReadOrderIds(loadReadOrderIds(readStorageKey));
    }, [readStorageKey]);

    const markOrderAsRead = useCallback(
        (orderId) => {
            const id = Number(orderId);
            if (Number.isNaN(id)) return;

            setReadOrderIds((prev) => {
                if (prev.includes(id)) return prev;
                const next = [...prev, id].slice(-100);
                try {
                    localStorage.setItem(readStorageKey, JSON.stringify(next));
                } catch {
                    // ignore storage quota errors
                }
                return next;
            });
        },
        [readStorageKey]
    );

    const markAllAsRead = useCallback(
        (e) => {
            e?.stopPropagation?.();
            const currentIds = latestOrders
                .map((o) => Number(o.id))
                .filter((id) => !Number.isNaN(id));
            if (currentIds.length === 0) return;

            setReadOrderIds((prev) => {
                const next = Array.from(new Set([...prev, ...currentIds])).slice(-100);
                try {
                    localStorage.setItem(readStorageKey, JSON.stringify(next));
                } catch {
                    // ignore storage quota errors
                }
                return next;
            });
        },
        [latestOrders, readStorageKey]
    );

    const unreadCount = useMemo(
        () => latestOrders.filter((order) => !readOrderIds.includes(Number(order.id))).length,
        [latestOrders, readOrderIds]
    );

    const fetchLatestOrders = useCallback(async () => {
        setNotifLoading(true);
        try {
            const res = await getDatas("/admin/latest/order");
            if (res?.success) {
                setLatestOrders(Array.isArray(res.data) ? res.data : []);
            }
        } catch (error) {
            console.error("Failed to fetch latest orders:", error);
        } finally {
            setNotifLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLatestOrders();
    }, [fetchLatestOrders]);

    const handleClearCache = async () => {
        setCacheLoading(true);
        try {
            const res = await postData("admin/cache-clear");
            if (res?.success) {
                setCacheData(res.data);
                setCacheModalVisible(true);
            } else {
                message.error(res?.message || "Failed to clear cache");
            }
        } catch (error) {
            console.error(error);
            message.error("An error occurred while clearing cache");
        } finally {
            setCacheLoading(false);
        }
    };

    const handleCacheModalClose = () => {
        setCacheModalVisible(false);
        window.location.reload();
    };

    const handleMenuClick = async (e) => {
        if (e.key === 'logout') {
            try {
                await postData('/auth/logout');
            } catch (error) {
                console.error("Logout failed:", error);
            } finally {
                dispatch(logout());
                message.success('Logged out successfully');
            }
        }
    };

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                message.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const profileItems = [
        {
            key: "account",
            icon: <ProfileOutlined />,
            label: t("Account"),
        },
        {
            key: "setting",
            icon: <SettingOutlined />,
            label: t("Settings"),
        },
        {
            key: "support",
            icon: <QuestionCircleOutlined />,
            label: t("Support"),
        },
        {
            type: "divider",
        },
        {
            key: "logout",
            icon: <LogoutOutlined />,
            label: t("Logout"),
            danger: true,
        },
    ];

    const handleNotificationItemClick = (order) => {
        markOrderAsRead(order.id);
        setNotifOpen(false);
        if (hasPermission("order_read")) {
            setPreviewOrderId(order.id);
        } else {
            navigate("/orders");
        }
    };

    const handleViewAllOrders = () => {
        setNotifOpen(false);
        navigate("/orders");
    };

    const notificationContent = (
        <div className="notification-dropdown">
            <div className="notification-header">
                <Space size={8}>
                    <Text strong style={{ fontSize: 15 }}>
                        {t("Notifications")}
                    </Text>
                    <Tag
                        color={unreadCount > 0 ? "blue" : "default"}
                        style={{ margin: 0, borderRadius: 10, fontWeight: 600 }}
                    >
                        {unreadCount} Unread
                    </Tag>
                </Space>
                <Space size={4}>
                    {unreadCount > 0 && (
                        <Button
                            type="link"
                            size="small"
                            icon={<CheckOutlined />}
                            onClick={markAllAsRead}
                            style={{ padding: "0 4px", fontSize: 12 }}
                        >
                            Mark all read
                        </Button>
                    )}
                    <Tooltip title="Refresh">
                        <Button
                            type="text"
                            size="small"
                            shape="circle"
                            icon={<ReloadOutlined spin={notifLoading} />}
                            onClick={(e) => {
                                e.stopPropagation();
                                fetchLatestOrders();
                            }}
                        />
                    </Tooltip>
                </Space>
            </div>

            <div className="notification-list-body">
                {notifLoading && latestOrders.length === 0 ? (
                    <Flex justify="center" align="center" style={{ padding: "36px 16px" }}>
                        <Spin />
                    </Flex>
                ) : latestOrders.length === 0 ? (
                    <div style={{ padding: "28px 16px" }}>
                        <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="No latest order notifications"
                        />
                    </div>
                ) : (
                    latestOrders.map((order) => {
                        const details = Array.isArray(order.details) ? order.details : [];
                        const firstDetail = details[0];
                        const extraItems = details.length - 1;
                        const timestamp = order.created_at || order.order_date;
                        const sourceColor = order.order_source?.color_code || "#1677ff";
                        const isRead = readOrderIds.includes(Number(order.id));

                        return (
                            <div
                                key={order.id}
                                className={`notification-item ${isRead ? "read" : "unread"}`}
                                onClick={() => handleNotificationItemClick(order)}
                            >
                                <Flex gap={12} align="flex-start">
                                    <Badge
                                        count={extraItems > 0 ? `+${extraItems}` : 0}
                                        size="small"
                                        color="#1677ff"
                                    >
                                        <div className="notification-thumb">
                                            {firstDetail?.product_img_path ? (
                                                <img
                                                    src={firstDetail.product_img_path}
                                                    alt={firstDetail.product_name || order.invoice_number}
                                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                />
                                            ) : (
                                                <ShoppingCartOutlined style={{ fontSize: 18, color: "#1677ff" }} />
                                            )}
                                        </div>
                                    </Badge>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <Flex justify="space-between" align="center" gap={8}>
                                            <Space size={6} style={{ minWidth: 0 }}>
                                                {!isRead && <span className="notification-unread-dot" />}
                                                <Text strong={!isRead} ellipsis style={{ fontSize: 13, maxWidth: 135 }}>
                                                    {order.customer_name}
                                                </Text>
                                                {order.invoice_number && (
                                                    <Tag color="cyan" style={{ margin: 0, fontSize: 11, lineHeight: "18px" }}>
                                                        {order.invoice_number}
                                                    </Tag>
                                                )}
                                            </Space>
                                            <Text strong style={{ fontSize: 13, color: "#1677ff", whiteSpace: "nowrap" }}>
                                                ৳{Number(order.total_payable_amount || 0).toLocaleString()}
                                            </Text>
                                        </Flex>

                                        {firstDetail?.product_name && (
                                            <Text
                                                type="secondary"
                                                ellipsis
                                                style={{ fontSize: 12, display: "block", marginTop: 2 }}
                                            >
                                                {firstDetail.product_name}
                                                {extraItems > 0 ? ` (+${extraItems} more)` : ""}
                                            </Text>
                                        )}

                                        <Flex justify="space-between" align="center" gap={6} style={{ marginTop: 6 }} wrap="wrap">
                                            <Space size={4} wrap>
                                                {order.phone_number && (
                                                    <Text type="secondary" style={{ fontSize: 11 }}>
                                                        <PhoneOutlined style={{ marginRight: 3 }} />
                                                        {order.phone_number}
                                                    </Text>
                                                )}
                                                {order.order_source?.name && (
                                                    <Tag
                                                        color={sourceColor}
                                                        style={{ margin: 0, fontSize: 10, lineHeight: "16px", padding: "0 5px" }}
                                                    >
                                                        {order.order_source.name}
                                                    </Tag>
                                                )}
                                                {order.current_status?.name && (
                                                    <Tag
                                                        color="green"
                                                        style={{ margin: 0, fontSize: 10, lineHeight: "16px", padding: "0 5px" }}
                                                    >
                                                        {order.current_status.name}
                                                    </Tag>
                                                )}
                                            </Space>

                                            <Tooltip title={formatOrderTimestamp(timestamp)}>
                                                <Text type="secondary" style={{ fontSize: 11, whiteSpace: "nowrap" }}>
                                                    <ClockCircleOutlined style={{ marginRight: 3 }} />
                                                    {formatRelativeTime(timestamp)}
                                                </Text>
                                            </Tooltip>
                                        </Flex>
                                    </div>
                                </Flex>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="notification-footer">
                <Button type="link" block size="small" onClick={handleViewAllOrders}>
                    {t("View All Notifications")}
                </Button>
            </div>
        </div>
    );
    const demoMessages = [
        { id: 1, title: "Support Team", desc: "Your ticket has been resolved.", time: "10 mins ago" },
        { id: 2, title: "Supplier A", desc: "Can we schedule a call tomorrow?", time: "1 hour ago" },
    ];

    const messageContent = (
        <div className="notification-dropdown">
            <div className="notification-header">
                <Text strong>{t("Messages")}</Text>
                <Badge count={demoMessages.length} className="notification-badge" style={{ backgroundColor: '#52c41a' }} />
            </div>
            <List
                itemLayout="horizontal"
                dataSource={demoMessages}
                renderItem={(item) => (
                    <List.Item className="notification-item">
                        <List.Item.Meta
                            avatar={<Avatar style={{ backgroundColor: '#52c41a' }} icon={<MessageOutlined />} />}
                            title={<a href="#">{item.title}</a>}
                            description={
                                <div>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>{item.desc}</Text>
                                    <br />
                                    <Text type="secondary" style={{ fontSize: '10px' }}>{item.time}</Text>
                                </div>
                            }
                        />
                    </List.Item>
                )}
            />
            <div className="notification-footer">
                <Button type="link" block>{t("View All Messages")}</Button>
            </div>
        </div>
    );

    const handleLangChange = (e) => {
        i18n.changeLanguage(e.key);
    };

    const langItems = [
        { key: 'en', label: '🇺🇸 English' },
        { key: 'bn', label: '🇧🇩 Bengali' },
    ];

    return (
        <header className="header-container">
            <div className="header-left">
                {/* Hamburger — only visible on mobile/tablet */}
                <Button
                    type="text"
                    icon={<MenuOutlined style={{ fontSize: '18px' }} />}
                    className="header-hamburger"
                    onClick={() => setSidebarOpen(true)}
                />
                <Input
                    size="large"
                    placeholder="Search here..."
                    prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,.25)' }} />}
                    className="header-search"
                    allowClear
                    style={{ borderRadius: '20px' }}
                />
            </div>

            <div className="header-right">
                <Space size="middle" align="center">
                    <Button
                        type="text"
                        shape="circle"
                        icon={isFullscreen ? <FullscreenExitOutlined style={{ fontSize: '18px' }} /> : <FullscreenOutlined style={{ fontSize: '18px' }} />}
                        onClick={toggleFullscreen}
                        className="header-icon-btn hide-on-mobile"
                    />

                    <Dropdown menu={{ items: langItems, onClick: handleLangChange }} trigger={['click']} placement="bottomRight">
                        <Button
                            type="text"
                            shape="circle"
                            icon={<GlobalOutlined style={{ fontSize: '18px' }} />}
                            className="header-icon-btn hide-on-mobile"
                        />
                    </Dropdown>

                    <Button
                        type="text"
                        shape="circle"
                        icon={isDarkMode ? <SunOutlined style={{ fontSize: '18px' }} /> : <MoonOutlined style={{ fontSize: '18px' }} />}
                        onClick={toggleTheme}
                        className="header-icon-btn"
                    />

                    <Tooltip title="Clear Cache">
                        <Button
                            type="text"
                            shape="circle"
                            icon={<ClearOutlined style={{ fontSize: '18px' }} />}
                            onClick={handleClearCache}
                            loading={cacheLoading}
                            className="header-icon-btn"
                        />
                    </Tooltip>

                    <Dropdown
                        dropdownRender={() => messageContent}
                        trigger={['click']}
                        placement="bottomRight"
                    >
                        <Badge count={2} size="small" offset={[-6, 6]} style={{ cursor: 'pointer', backgroundColor: '#52c41a' }}>
                            <Button
                                type="text"
                                shape="circle"
                                icon={<MessageOutlined style={{ fontSize: '18px' }} />}
                                className="header-icon-btn"
                            />
                        </Badge>
                    </Dropdown>

                    <Dropdown
                        open={notifOpen}
                        onOpenChange={(open) => {
                            setNotifOpen(open);
                            if (open) {
                                fetchLatestOrders();
                            }
                        }}
                        popupRender={() => notificationContent}
                        trigger={['click']}
                        placement="bottomRight"
                    >
                        <Badge count={unreadCount} size="small" offset={[-6, 6]} style={{ cursor: 'pointer' }}>
                            <Button
                                type="text"
                                shape="circle"
                                icon={<BellOutlined style={{ fontSize: '18px' }} />}
                                className="header-icon-btn"
                            />
                        </Badge>
                    </Dropdown>

                    <Dropdown
                        menu={{ items: profileItems, onClick: handleMenuClick }}
                        trigger={['click']}
                        placement="bottomRight"
                    >
                        <div className="user-profile">
                            <Avatar
                                size="default"
                                icon={<UserOutlined />}
                                src={user?.avatar}
                                className="user-avatar"
                            />
                            <div className="user-info">
                                <Text strong className="user-name">{user?.username || 'Admin User'}</Text>
                                <Text type="secondary" className="user-role">{user?.role || 'Administrator'}</Text>
                            </div>
                        </div>
                    </Dropdown>
                </Space>
            </div>

            <Modal
                title={
                    <Space>
                        <ClearOutlined style={{ color: '#52c41a' }} />
                        <Typography.Text strong style={{ fontSize: '18px' }}>Cache Cleared Successfully</Typography.Text>
                    </Space>
                }
                open={cacheModalVisible}
                onOk={handleCacheModalClose}
                onCancel={handleCacheModalClose}
                okText="Reload Application"
                cancelText="Close"
                width={700}
                centered
                zIndex={10050}
                getContainer={() => document.body}
                styles={{
                    mask   : { zIndex: 10040 },
                    wrapper: { zIndex: 10050 },
                }}
            >
                <div style={{ marginTop: '16px' }}>
                    <Typography.Paragraph type="secondary" style={{ marginBottom: '16px' }}>
                        All application caches have been successfully flushed. Below is the system log output:
                    </Typography.Paragraph>
                    <div 
                        style={{ 
                            backgroundColor: '#1e1e1e', 
                            color: '#4af626', 
                            padding: '16px', 
                            borderRadius: '8px', 
                            fontFamily: "'Fira Code', 'Courier New', Courier, monospace", 
                            whiteSpace: 'pre-wrap', 
                            maxHeight: '400px', 
                            overflowY: 'auto',
                            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)',
                            fontSize: '13px',
                            lineHeight: '1.6'
                        }}
                    >
                        {cacheData}
                    </div>
                </div>
            </Modal>
            <OrderPreview
                open={Boolean(previewOrderId)}
                onClose={() => setPreviewOrderId(null)}
                orderId={previewOrderId}
                onUpdated={fetchLatestOrders}
            />
        </header>
    );
}
