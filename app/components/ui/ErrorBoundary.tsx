"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ error, errorInfo });

    // Log error to console for debugging
    if (process.env.NODE_ENV === "development") {
      console.group("Error Boundary Error Details");
      console.error("Error:", error);
      console.error("Error Info:", errorInfo);
      console.error("Component Stack:", errorInfo.componentStack);
      console.groupEnd();
    }

    // Thêm logic để xử lý chunk loading errors
    if (
      error.message?.includes("Loading chunk") ||
      error.message?.includes("ChunkLoadError") ||
      error.message?.includes("webpack-internal")
    ) {
      console.warn("Chunk loading error detected, attempting recovery...");

      // Clear cache và reload sau 1 giây
      setTimeout(() => {
        if (typeof window !== "undefined") {
          // Clear service worker cache
          if ("serviceWorker" in navigator) {
            navigator.serviceWorker.getRegistrations().then((registrations) => {
              registrations.forEach((registration) =>
                registration.unregister()
              );
            });
          }

          // Clear browser cache
          if ("caches" in window) {
            caches.keys().then((names) => {
              names.forEach((name) => caches.delete(name));
            });
          }

          // Reload page
          window.location.reload();
        }
      }, 1000);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });

    // Clear cache trước khi reload
    if (typeof window !== "undefined") {
      // Clear service worker cache
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          registrations.forEach((registration) => registration.unregister());
        });
      }

      // Clear browser cache
      if ("caches" in window) {
        caches.keys().then((names) => {
          names.forEach((name) => caches.delete(name));
        });
      }

      // Clear localStorage và sessionStorage
      localStorage.clear();
      sessionStorage.clear();

      // Force a page reload to clear any corrupted state
      window.location.reload();
    }
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      // Check if it's a chunk loading error
      const isChunkError =
        this.state.error?.message?.includes("Loading chunk") ||
        this.state.error?.message?.includes("ChunkLoadError");

      if (isChunkError) {
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "100vh",
              padding: "20px",
              textAlign: "center",
              fontFamily: "Arial, sans-serif",
            }}
          >
            <div
              style={{
                maxWidth: "500px",
                padding: "40px",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                backgroundColor: "#f9f9f9",
              }}
            >
              <h2 style={{ color: "#d32f2f", marginBottom: "20px" }}>
                🚨 Chunk Loading Error
              </h2>
              <p style={{ marginBottom: "20px", color: "#666" }}>
                Có lỗi xảy ra khi tải trang. Điều này thường xảy ra do:
              </p>
              <ul
                style={{
                  textAlign: "left",
                  marginBottom: "20px",
                  color: "#666",
                  lineHeight: "1.6",
                }}
              >
                <li>Kết nối mạng không ổn định</li>
                <li>Cache trình duyệt bị lỗi</li>
                <li>Phiên bản ứng dụng đã được cập nhật</li>
              </ul>
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                <button
                  onClick={this.handleRetry}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "#1976d2",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  🔄 Thử lại
                </button>
                <button
                  onClick={this.handleGoHome}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  🏠 Về trang chủ
                </button>
              </div>
            </div>
          </div>
        );
      }

      // Default error fallback
      return (
        this.props.fallback || (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "100vh",
              padding: "20px",
              textAlign: "center",
            }}
          >
            <h2>Something went wrong</h2>
            <p>An error occurred while loading this page.</p>
            <button onClick={this.handleRetry}>Try again</button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
