import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import ErrorBoundary from "./components/common/ErrorBoundary";
import PageLoader from "./components/common/PageLoader";
import { ApiErrorProvider } from "./context/ApiErrorContext";
import { DeleteAlertProvider } from "./context/DeleteAlertContext";
import { authInitialized } from "./features/auth/authSlice";
import { getMe } from "./features/auth/meThunk";
import { fetchAllSettings } from "./features/setting/settingThunk";
import AppRoutes from "./routes/AppRoutes";

const getFaviconMimeType = (url) => {
    const cleanUrl = String(url).split(/[?#]/)[0].toLowerCase();
    if (cleanUrl.startsWith("data:image/png")) return "image/png";
    if (cleanUrl.endsWith(".svg")) return "image/svg+xml";
    if (cleanUrl.endsWith(".png")) return "image/png";
    if (cleanUrl.endsWith(".webp")) return "image/webp";
    if (cleanUrl.endsWith(".ico")) return "image/x-icon";
    return null;
};

const toDevProxyStorageUrl = (url) => {
    if (!import.meta.env.DEV || !url) return url;
    try {
        const apiOrigin = new URL(import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").origin;
        const parsed = new URL(url);
        if (parsed.origin === apiOrigin && parsed.pathname.startsWith("/storage/")) {
            return `${parsed.pathname}${parsed.search}`;
        }
    } catch {
        // Keep original URL when parsing fails
    }
    return url;
};

const applyDocumentFavicon = (href) => {
    if (!href) return;

    const existingIcons = document.querySelectorAll("link[rel*='icon']");
    existingIcons.forEach((node) => node.remove());

    const mimeType = getFaviconMimeType(href);
    const link = document.createElement("link");
    link.rel = "icon";
    if (mimeType) {
        link.type = mimeType;
    }
    link.href = href;
    document.head.appendChild(link);
};

const createPngFaviconDataUrl = (img) => {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const naturalW = img.naturalWidth || size;
    const naturalH = img.naturalHeight || size;
    const scale = Math.min(size / naturalW, size / naturalH);
    const drawW = naturalW * scale;
    const drawH = naturalH * scale;
    const dx = (size - drawW) / 2;
    const dy = (size - drawH) / 2;

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, dx, dy, drawW, drawH);

    return canvas.toDataURL("image/png");
};

function App() {

    const dispatch = useDispatch();

    const auth = useSelector(
        state => state.auth
    );

    const settings = useSelector(state => state.setting?.data) || {};
    const settingsLoaded = useSelector(state => state.setting?.loaded);

    useEffect(() => {

        const token = localStorage.getItem("access_token");
        
        if (token) {
            dispatch(getMe());
        } else {
            dispatch(authInitialized());
        }

    }, [dispatch]);

    useEffect(() => {
        if (auth.authChecked) {
            dispatch(fetchAllSettings());
        }
        
    }, [auth.authChecked, auth.isAuthenticated, dispatch]);

    useEffect(() => {
        if (!settingsLoaded) {
            return undefined;
        }

        const faviconUrl = settings.site_favicon;
        if (!faviconUrl) {
            applyDocumentFavicon("/favicon.svg");
            return undefined;
        }

        const cleanPath = String(faviconUrl).split(/[?#]/)[0].toLowerCase();
        if (cleanPath.endsWith(".svg") || cleanPath.endsWith(".ico")) {
            applyDocumentFavicon(faviconUrl);
            return undefined;
        }

        let isSameOrigin = false;
        const resolvedSrc = toDevProxyStorageUrl(faviconUrl);
        try {
            isSameOrigin = new URL(resolvedSrc, window.location.origin).origin === window.location.origin;
        } catch {
            isSameOrigin = false;
        }

        if (!isSameOrigin) {
            applyDocumentFavicon(faviconUrl);
            return undefined;
        }

        let cancelled = false;
        const img = new window.Image();

        img.onload = () => {
            if (cancelled) return;
            try {
                const dataUrl = createPngFaviconDataUrl(img);
                if (dataUrl) {
                    applyDocumentFavicon(dataUrl);
                    return;
                }
            } catch {
                // Fall back to direct URL if canvas export is unavailable
            }
            applyDocumentFavicon(faviconUrl);
        };

        img.onerror = () => {
            if (!cancelled) {
                applyDocumentFavicon(faviconUrl);
            }
        };

        img.src = resolvedSrc;

        return () => {
            cancelled = true;
        };
    }, [settingsLoaded, settings.site_favicon]);


    if (!auth.authChecked) {
        return <PageLoader />;
    }


    return (
        <ApiErrorProvider>
            <DeleteAlertProvider>
                <ErrorBoundary>
                    <AppRoutes />
                </ErrorBoundary>
            </DeleteAlertProvider>
        </ApiErrorProvider>
    );
}

export default App;