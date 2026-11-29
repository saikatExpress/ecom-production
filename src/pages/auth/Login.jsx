import {
    ArrowLeftOutlined,
    ArrowRightOutlined,
    CarOutlined,
    CheckCircleFilled,
    LockOutlined,
    MailOutlined,
    PhoneOutlined,
    SafetyCertificateOutlined,
    ThunderboltOutlined,
    UserOutlined
} from "@ant-design/icons";
import { Button, Checkbox, Form, Input, message } from "antd";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../features/auth/authThunk";
import { resendOtp } from "../../features/auth/resendOtpThunk";
import { verifyOtp } from "../../features/auth/verifyOtpThunk";
import useTitle from "../../hooks/useTitle";
import "./Login.css";

const PHONE_REGEX = /^01[3-9]\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_RESEND_SECONDS = 30;

const StoreBrandMark = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
            d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5v-9z"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinejoin="round"
        />
        <path
            d="M12 21V12m0 0L3 7.5M12 12l9-4.5"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default function Login() {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [showOtp, setShowOtp] = useState(false);
    const [otpPhone, setOtpPhone] = useState("");
    const [resendLoading, setResendLoading] = useState(false);
    const [otpCooldown, setOtpCooldown] = useState(0);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const siteName = useSelector((state) => state.setting?.data?.site_name) || "ECOM ERP";

    useTitle(`Sign In - ${siteName}`);

    const watchedLogin = Form.useWatch("login", form) || "";
    const trimmedLogin = watchedLogin.trim();
    const isEmailTyping = Boolean(
        trimmedLogin && (trimmedLogin.includes("@") || /[a-zA-Z]/.test(trimmedLogin))
    );
    const isPhoneTyping = Boolean(trimmedLogin && !isEmailTyping && /^\d+$/.test(trimmedLogin));

    const loginPrefixIcon = isEmailTyping ? (
        <MailOutlined style={{ color: "#4f46e5" }} />
    ) : isPhoneTyping ? (
        <PhoneOutlined style={{ color: "#0284c7" }} />
    ) : (
        <UserOutlined />
    );

    const loginModeBadge = isEmailTyping ? (
        <span className="ecom-mode-chip ecom-mode-chip--email">Email</span>
    ) : isPhoneTyping ? (
        <span className="ecom-mode-chip ecom-mode-chip--phone">Phone</span>
    ) : null;

    useEffect(() => {
        if (otpCooldown <= 0) return undefined;
        const timer = setTimeout(() => {
            setOtpCooldown((prev) => Math.max(prev - 1, 0));
        }, 1000);
        return () => clearTimeout(timer);
    }, [otpCooldown]);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            if (showOtp) {
                await handleVerifyOtp(values);
            } else {
                await handleLogin(values);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (values) => {
        const loginValue = values.login.trim();
        const formData = new FormData();

        formData.append("login", loginValue);
        formData.append("password", values.password);

        const result = await dispatch(loginUser(formData));

        if (result?.payload?.success === false) {
            message.warning(result.payload.message);
        }

        if (!loginUser.fulfilled.match(result)) {
            return;
        }

        if (result.payload.data?.otp_required) {
            setOtpPhone(result.payload.data.phone_number || loginValue);
            setOtpCooldown(OTP_RESEND_SECONDS);
            setShowOtp(true);
            message.info(result.payload.data.message);
            return;
        }

        navigate("/dashboard", { replace: true });
        message.success("Login Successful");
    };

    const handleVerifyOtp = async (values) => {
        const formData = new FormData();

        formData.append("phone_number", otpPhone || form.getFieldValue("login"));
        formData.append("otp", values.otp);
        formData.append("purpose", "login");

        try {
            await dispatch(verifyOtp(formData)).unwrap();
            message.success("Login Successful");
            navigate("/dashboard", { replace: true });
        } catch (error) {
            message.warning(error?.message || "OTP verification failed.");
        }
    };

    const handleResendOtp = async () => {
        if (otpCooldown > 0) return;
        setResendLoading(true);

        try {
            const formData = new FormData();
            formData.append("phone_number", otpPhone || form.getFieldValue("login"));
            formData.append("purpose", "login");

            const res = await dispatch(resendOtp(formData)).unwrap();
            setOtpCooldown(OTP_RESEND_SECONDS);
            message.success(res.message);
        } catch (error) {
            message.error(error?.message || "Failed to resend OTP");
        } finally {
            setResendLoading(false);
        }
    };

    const handleBackToLogin = () => {
        setShowOtp(false);
        setOtpCooldown(0);
        form.setFieldValue("otp", undefined);
    };

    const targetOtpDisplay = otpPhone || form.getFieldValue("login");

    return (
        <div className="ecom-auth-page">
            <div className="ecom-auth-grid-bg" />
            <div className="ecom-auth-orb ecom-auth-orb--primary" />
            <div className="ecom-auth-orb ecom-auth-orb--accent" />

            <div className="ecom-auth-shell">
                {/* Left E-Commerce Command Center Showcase */}
                <aside className="ecom-auth-showcase">
                    <div className="ecom-auth-brand">
                        <div className="ecom-auth-brand-icon">
                            <StoreBrandMark size={24} />
                        </div>
                        <div>
                            <div className="ecom-auth-brand-name">{siteName}</div>
                            <span className="ecom-auth-brand-tag">Admin Command Suite</span>
                        </div>
                    </div>

                    <div className="ecom-auth-hero">
                        <h2>
                            Control every{" "}
                            <span className="ecom-auth-hero-gradient">
                                order, courier &amp; inventory
                            </span>{" "}
                            flow.
                        </h2>
                        <p>
                            Unified commerce operations dashboard for live order processing,
                            incomplete checkout recovery, fraud guard, and multi-courier fulfillment.
                        </p>
                    </div>

                    <div className="ecom-preview-stack">
                        <div className="ecom-preview-card">
                            <div className="ecom-preview-header">
                                <span className="ecom-preview-title">
                                    <ThunderboltOutlined style={{ color: "#38bdf8" }} />
                                    Live Fulfillment Pipeline
                                </span>
                                <span className="ecom-live-pill">
                                    <span className="ecom-live-dot" />
                                    Real-Time Sync
                                </span>
                            </div>

                            <div className="ecom-pipeline">
                                <div className="ecom-pipeline-step">
                                    <span>Incomplete</span>
                                    <div
                                        className="ecom-pipeline-bar"
                                        style={{ background: "linear-gradient(90deg, #f59e0b, #fbbf24)" }}
                                    />
                                </div>
                                <div className="ecom-pipeline-step">
                                    <span>Confirmed</span>
                                    <div
                                        className="ecom-pipeline-bar"
                                        style={{ background: "linear-gradient(90deg, #6366f1, #818cf8)" }}
                                    />
                                </div>
                                <div className="ecom-pipeline-step">
                                    <span>Courier</span>
                                    <div
                                        className="ecom-pipeline-bar"
                                        style={{ background: "linear-gradient(90deg, #06b6d4, #38bdf8)" }}
                                    />
                                </div>
                                <div className="ecom-pipeline-step">
                                    <span>Delivered</span>
                                    <div
                                        className="ecom-pipeline-bar"
                                        style={{ background: "linear-gradient(90deg, #10b981, #34d399)" }}
                                    />
                                </div>
                            </div>

                            <div className="ecom-sparkline-wrap">
                                <div className="ecom-sparkline-meta">
                                    <strong>Smart Store Analytics</strong>
                                    <span>Orders, revenue &amp; conversion tracking</span>
                                </div>
                                <svg width="118" height="36" viewBox="0 0 118 36" fill="none" aria-hidden="true">
                                    <defs>
                                        <linearGradient id="ecom-spark-grad" x1="0" y1="0" x2="118" y2="0" gradientUnits="userSpaceOnUse">
                                            <stop offset="0%" stopColor="#818cf8" />
                                            <stop offset="55%" stopColor="#38bdf8" />
                                            <stop offset="100%" stopColor="#34d399" />
                                        </linearGradient>
                                    </defs>
                                    <path
                                        d="M2 29C14 27 20 18 31 20C42 22 48 11 60 13C72 15 78 6 91 9C101 11 108 4 116 3"
                                        stroke="url(#ecom-spark-grad)"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                    />
                                    <circle cx="115" cy="3.5" r="3" fill="#34d399" />
                                </svg>
                            </div>
                        </div>

                        <div className="ecom-feature-row">
                            <div className="ecom-feature-card">
                                <div
                                    className="ecom-feature-icon"
                                    style={{ background: "rgba(239, 68, 68, 0.16)", color: "#f87171" }}
                                >
                                    <SafetyCertificateOutlined />
                                </div>
                                <div className="ecom-feature-text">
                                    <strong>Order Guard Shield</strong>
                                    <span>Phone &amp; IP Fraud Filter</span>
                                </div>
                            </div>

                            <div className="ecom-feature-card">
                                <div
                                    className="ecom-feature-icon"
                                    style={{ background: "rgba(56, 189, 248, 0.16)", color: "#38bdf8" }}
                                >
                                    <CarOutlined />
                                </div>
                                <div className="ecom-feature-text">
                                    <strong>Courier Hub</strong>
                                    <span>Pathao • Steadfast • RedX</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="ecom-showcase-footer">
                        <span>
                            <CheckCircleFilled style={{ color: "#34d399" }} />
                            Encrypted Auth
                        </span>
                        <span>
                            <CheckCircleFilled style={{ color: "#38bdf8" }} />
                            Role Permissions
                        </span>
                        <span>
                            <CheckCircleFilled style={{ color: "#818cf8" }} />
                            OTP Protected
                        </span>
                    </div>
                </aside>

                {/* Right Authentication Form Panel */}
                <main className="ecom-auth-panel">
                    {/* Mobile / Tablet Brand Header */}
                    <div className="ecom-auth-mobile-brand">
                        <div
                            className="ecom-auth-brand-icon"
                            style={{ width: 38, height: 38, borderRadius: 10 }}
                        >
                            <StoreBrandMark size={20} />
                        </div>
                        <div>
                            <div
                                className="ecom-auth-brand-name"
                                style={{ color: "#0f172a", fontSize: 16 }}
                            >
                                {siteName}
                            </div>
                            <span
                                className="ecom-auth-brand-tag"
                                style={{ color: "#4f46e5", fontSize: 10 }}
                            >
                                Admin Command Suite
                            </span>
                        </div>
                    </div>

                    {showOtp ? (
                        <>
                            <div className="ecom-otp-icon-badge">
                                <SafetyCertificateOutlined />
                            </div>

                            <div className="ecom-auth-heading" style={{ marginBottom: 22 }}>
                                <h1>Verify OTP</h1>
                                <p>Enter the 6-digit verification code sent to your phone number.</p>
                                <div className="ecom-otp-target">
                                    <PhoneOutlined style={{ color: "#4f46e5" }} />
                                    <span>{targetOtpDisplay}</span>
                                </div>
                            </div>

                            <Form
                                form={form}
                                name="verify-otp"
                                onFinish={onFinish}
                                layout="vertical"
                                size="large"
                                requiredMark={false}
                            >
                                <Form.Item
                                    name="otp"
                                    className="ecom-otp-form-item"
                                    rules={[
                                        { required: true, message: "Please enter the 6-digit OTP" },
                                        { len: 6, message: "OTP must be 6 digits" },
                                    ]}
                                >
                                    <Input.OTP
                                        length={6}
                                        size="large"
                                        autoComplete="one-time-code"
                                        formatter={(value) => value.replace(/\D/g, "")}
                                    />
                                </Form.Item>

                                <Form.Item style={{ marginBottom: 12 }}>
                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        block
                                        loading={loading}
                                        className="ecom-auth-submit-btn"
                                    >
                                        {loading ? "Verifying..." : "Verify & Sign In"}
                                    </Button>
                                </Form.Item>

                                <Form.Item style={{ marginBottom: 8 }}>
                                    <Button
                                        type="default"
                                        block
                                        onClick={handleResendOtp}
                                        loading={resendLoading}
                                        disabled={otpCooldown > 0}
                                        className="ecom-auth-secondary-btn"
                                    >
                                        {otpCooldown > 0
                                            ? `Resend OTP in ${otpCooldown}s`
                                            : "Resend OTP"}
                                    </Button>
                                </Form.Item>

                                <div style={{ textAlign: "center" }}>
                                    <button
                                        type="button"
                                        className="ecom-auth-back-btn"
                                        onClick={handleBackToLogin}
                                    >
                                        <ArrowLeftOutlined /> Back to Sign In
                                    </button>
                                </div>
                            </Form>
                        </>
                    ) : (
                        <>
                            <div className="ecom-auth-badge">
                                <SafetyCertificateOutlined />
                                <span>Secure Admin Portal</span>
                            </div>

                            <div className="ecom-auth-heading">
                                <h1>Welcome Back</h1>
                                <p>Sign in with your phone number or email address to continue.</p>
                            </div>

                            <Form
                                form={form}
                                name="login"
                                onFinish={onFinish}
                                layout="vertical"
                                size="large"
                                requiredMark={false}
                            >
                                <div className="ecom-auth-label-row">
                                    <span className="ecom-auth-label">Phone Number or Email</span>
                                </div>
                                <Form.Item
                                    name="login"
                                    rules={[
                                        {
                                            required: true,
                                            whitespace: true,
                                            message: "Email or phone number is required",
                                        },
                                        {
                                            validator: (_, value) => {
                                                if (!value || !value.trim()) {
                                                    return Promise.resolve();
                                                }
                                                const trimmed = value.trim();
                                                if (EMAIL_REGEX.test(trimmed) || PHONE_REGEX.test(trimmed)) {
                                                    return Promise.resolve();
                                                }
                                                return Promise.reject(
                                                    new Error("Enter a valid email or phone number (e.g., 01XXXXXXXXX)")
                                                );
                                            },
                                        },
                                    ]}
                                >
                                    <Input
                                        prefix={loginPrefixIcon}
                                        suffix={loginModeBadge}
                                        placeholder="01XXXXXXXXX or admin@store.com"
                                        maxLength={255}
                                        autoComplete="username"
                                    />
                                </Form.Item>

                                <div className="ecom-auth-label-row">
                                    <span className="ecom-auth-label">Password</span>
                                    <Link to="/forgot-password" className="ecom-auth-forgot-link">
                                        Forgot password?
                                    </Link>
                                </div>
                                <Form.Item
                                    name="password"
                                    rules={[
                                        { required: true, message: "Password is required" },
                                        { min: 6, message: "Password must be at least 6 characters" },
                                    ]}
                                >
                                    <Input.Password
                                        prefix={<LockOutlined />}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="terms"
                                    valuePropName="checked"
                                    rules={[
                                        {
                                            validator: (_, value) =>
                                                value
                                                    ? Promise.resolve()
                                                    : Promise.reject(
                                                          new Error("You must accept the Terms & Conditions")
                                                      ),
                                        },
                                    ]}
                                    initialValue={true}
                                    style={{ marginBottom: 20 }}
                                >
                                    <Checkbox>
                                        I agree to the{" "}
                                        <a href="/terms" onClick={(e) => e.preventDefault()}>
                                            Terms &amp; Conditions
                                        </a>
                                    </Checkbox>
                                </Form.Item>

                                <Form.Item style={{ marginBottom: 14 }}>
                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        block
                                        loading={loading}
                                        className="ecom-auth-submit-btn"
                                    >
                                        {loading ? "Signing in..." : (
                                            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                                                Sign In to Dashboard <ArrowRightOutlined />
                                            </span>
                                        )}
                                    </Button>
                                </Form.Item>
                            </Form>

                            <div className="ecom-auth-security-note">
                                <LockOutlined style={{ color: "#4f46e5" }} />
                                <span>Protected by encrypted bearer token &amp; role-based access</span>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
