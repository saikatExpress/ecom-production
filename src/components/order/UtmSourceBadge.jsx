import { GlobalOutlined } from "@ant-design/icons";
import { Tag, Tooltip } from "antd";

const FacebookIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
    </svg>
);

const InstagramIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
    </svg>
);

const YoutubeIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.498 6.186a2.996 2.996 0 0 0-2.11-2.12C19.526 3.56 12 3.56 12 3.56s-7.526 0-9.388.506A2.996 2.996 0 0 0 .502 6.186C0 8.06 0 12 0 12s0 3.94.502 5.814a2.996 2.996 0 0 0 2.11 2.12c1.862.506 9.388.506 9.388.506s7.526 0 9.388-.506a2.996 2.996 0 0 0 2.11-2.12C24 15.94 24 12 24 12s0-3.94-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
);

const GoogleIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
    </svg>
);

const TikTokIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
    </svg>
);

const ImoIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.03 2 11c0 2.66 1.29 5.05 3.36 6.7-.15 1.18-.6 2.56-1.41 3.74-.14.2.05.47.29.41 1.69-.43 3.23-1.26 4.35-2.06A11.3 11.3 0 0 0 12 20c5.52 0 10-4.03 10-9s-4.48-9-10-9zm-4.5 11.5h-1.5v-5h1.5v5zm6.5 0h-1.4v-2.9c0-.66-.34-1.05-.9-1.05-.56 0-.93.39-.93 1.05v2.9H9.35v-5h1.37v.67c.34-.47.87-.79 1.54-.79.67 0 1.18.29 1.46.81.4-.52.97-.81 1.65-.81 1.14 0 1.88.78 1.88 2.06v3.06H15.8v-2.9c0-.66-.33-1.05-.89-1.05-.55 0-.91.39-.91 1.05v2.9z" />
    </svg>
);

const ChatGptIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9 5.98 5.98 0 0 0 4.5 2.01 6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.73-7.07zM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.06v5.58a4.5 4.5 0 0 1-4.5 4.49zm-9.66-4.12a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.78.78 0 0 0 .79 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06l-4.83 2.79a4.5 4.5 0 0 1-6.15-1.64zm-1.26-10.4a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79a4.5 4.5 0 0 1-1.65-6.1zm16.6 3.86-5.85-3.38 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.5 4.5 0 0 1-.68 8.11v-5.67a.79.79 0 0 0-.39-.69zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66zM8.31 12.86 6.29 11.7a.08.08 0 0 1-.04-.06V6.06a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.79.79 0 0 0-.4.68zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5z" />
    </svg>
);

const GeminiIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z" />
    </svg>
);

const WhatsAppIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.04.9 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.32 2.4 1.47.3.15.47.12.65-.08.18-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.08.13.08.73-.16 1.41z" />
    </svg>
);

const UTM_SOURCE_CATALOG = [
    {
        label: "Facebook",
        color: "#1877F2",
        icon: FacebookIcon,
        aliases: ["fb", "facebook", "facebook.com", "m.facebook.com", "l.facebook.com", "fb_ads", "facebook_ads", "meta", "fbclid"],
        keywords: ["facebook", "fb_ads", "fbclid"],
    },
    {
        label: "Instagram",
        color: "#E1306C",
        icon: InstagramIcon,
        aliases: ["ig", "insta", "instagram", "instagram.com", "l.instagram.com", "ig_ads", "instagram_ads"],
        keywords: ["instagram", "insta", "ig_ads"],
    },
    {
        label: "YouTube",
        color: "#FF0000",
        icon: YoutubeIcon,
        aliases: ["yt", "youtube", "youtube.com", "m.youtube.com", "youtu.be", "yt_ads", "youtube_ads"],
        keywords: ["youtube", "youtu.be", "yt_ads"],
    },
    {
        label: "Google",
        color: "#4285F4",
        icon: GoogleIcon,
        aliases: ["google", "google.com", "google_ads", "gads", "adwords", "gclid", "google-search"],
        keywords: ["google", "adwords", "gclid"],
    },
    {
        label: "TikTok",
        color: "#111827",
        icon: TikTokIcon,
        aliases: ["tt", "tiktok", "tiktok.com", "tiktok_ads", "ttclid"],
        keywords: ["tiktok", "ttclid"],
    },
    {
        label: "imo",
        color: "#00AEEF",
        icon: ImoIcon,
        aliases: ["imo", "imo.im", "imo_ads"],
        keywords: ["imo.im", "imo_ads"],
    },
    {
        label: "ChatGPT",
        color: "#10A37F",
        icon: ChatGptIcon,
        aliases: ["chatgpt", "chatgpt.com", "chat.openai.com", "openai"],
        keywords: ["chatgpt", "openai"],
    },
    {
        label: "Gemini",
        color: "#6E56CF",
        icon: GeminiIcon,
        aliases: ["gemini", "gemini.google.com", "bard", "bard.google.com"],
        keywords: ["gemini", "bard"],
    },
    {
        label: "WhatsApp",
        color: "#25D366",
        icon: WhatsAppIcon,
        aliases: ["wa", "whatsapp", "wa.me", "whatsapp.com"],
        keywords: ["whatsapp", "wa.me"],
    },
    {
        label: "Messenger",
        color: "#0084FF",
        icon: GlobalOutlined,
        aliases: ["messenger", "m.me", "fb_messenger"],
        keywords: ["messenger"],
    },
    {
        label: "Telegram",
        color: "#26A5E4",
        icon: GlobalOutlined,
        aliases: ["tg", "telegram", "t.me", "telegram.org"],
        keywords: ["telegram", "t.me"],
    },
    {
        label: "X / Twitter",
        color: "#14171A",
        icon: GlobalOutlined,
        aliases: ["x", "x.com", "twitter", "twitter.com", "t.co"],
        keywords: ["twitter"],
    },
    {
        label: "LinkedIn",
        color: "#0A66C2",
        icon: GlobalOutlined,
        aliases: ["linkedin", "linkedin.com", "lnkd.in"],
        keywords: ["linkedin", "lnkd.in"],
    },
    {
        label: "Pinterest",
        color: "#E60023",
        icon: GlobalOutlined,
        aliases: ["pinterest", "pinterest.com", "pin"],
        keywords: ["pinterest"],
    },
    {
        label: "Snapchat",
        color: "#CA8A04",
        icon: GlobalOutlined,
        aliases: ["snap", "snapchat", "snapchat.com"],
        keywords: ["snapchat"],
    },
    {
        label: "Threads",
        color: "#111827",
        icon: GlobalOutlined,
        aliases: ["threads", "threads.net"],
        keywords: ["threads"],
    },
    {
        label: "Claude",
        color: "#D97757",
        icon: GlobalOutlined,
        aliases: ["claude", "claude.ai"],
        keywords: ["claude"],
    },
    {
        label: "Perplexity",
        color: "#0F766E",
        icon: GlobalOutlined,
        aliases: ["perplexity", "perplexity.ai"],
        keywords: ["perplexity"],
    },
    {
        label: "Bing",
        color: "#008373",
        icon: GlobalOutlined,
        aliases: ["bing", "bing.com"],
        keywords: ["bing"],
    },
];

const resolveUtmSourceMeta = (rawSource) => {
    const cleaned = String(rawSource).trim();
    const lower   = cleaned.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "");

    const exactMatch = UTM_SOURCE_CATALOG.find((item) =>
        item.aliases.includes(lower)
    );
    if (exactMatch) {
        return exactMatch;
    }

    const keywordMatch = UTM_SOURCE_CATALOG.find((item) =>
        item.keywords.some((kw) => lower.includes(kw))
    );
    if (keywordMatch) {
        return keywordMatch;
    }

    const formatted = cleaned
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

    return {
        label: formatted,
        color: "#722ed1",
        icon: GlobalOutlined,
    };
};

export default function UtmSourceBadge({ utmSource }) {
    const raw = utmSource ? String(utmSource).trim() : "";

    if (!raw) {
        return (
            <Tooltip title="UTM Source: N/A">
                <Tag
                    style={{
                        margin: 0,
                        fontSize: 10,
                        lineHeight: "18px",
                        padding: "0 6px",
                        color: "#8c8c8c",
                        backgroundColor: "#f5f5f5",
                        borderColor: "#d9d9d9",
                    }}
                >
                    UTM: N/A
                </Tag>
            </Tooltip>
        );
    }

    const meta = resolveUtmSourceMeta(raw);
    const IconComponent = meta.icon;

    return (
        <Tooltip title={`UTM Source: ${raw}`}>
            <span
                style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: meta.color,
                    background: `${meta.color}14`,
                    border: `1px solid ${meta.color}55`,
                    padding: "1px 6px",
                    borderRadius: 4,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    lineHeight: "16px",
                }}
            >
                <IconComponent style={{ fontSize: 11 }} />
                <span>{meta.label}</span>
            </span>
        </Tooltip>
    );
}
