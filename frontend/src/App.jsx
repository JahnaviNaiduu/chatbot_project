import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

// ==========================================
// AXIOS INSTANCE WITH JWT INTERCEPTOR
// ==========================================

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

// ==========================================
// HELPERS
// ==========================================

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ==========================================
// AVATARS
// ==========================================

function UserAvatar() {
  return (
    <svg className="message-avatar" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="url(#userGrad)" />
      <path d="M16 14c3.3 0 6 2.2 6 5v2H10v-2c0-2.8 2.7-5 6-5z" fill="#fff" opacity="0.9" />
      <circle cx="16" cy="10" r="3.5" fill="#fff" opacity="0.9" />
      <defs>
        <linearGradient id="userGrad" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function AssistantAvatar() {
  return (
    <svg className="message-avatar" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="url(#asstGrad)" />
      <rect x="9" y="10" width="14" height="12" rx="3" fill="#fff" opacity="0.9" />
      <circle cx="13" cy="16" r="1.5" fill="#6366f1" />
      <circle cx="19" cy="16" r="1.5" fill="#6366f1" />
      <rect x="11" y="19" width="10" height="1.5" rx="0.75" fill="#6366f1" opacity="0.5" />
      <defs>
        <linearGradient id="asstGrad" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ==========================================
// COPY BUTTON
// ==========================================

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      className="copy-button"
      onClick={handleCopy}
      aria-label={copied ? "Copied to clipboard" : "Copy message to clipboard"}
      title={copied ? "Copied!" : "Copy"}
    >
      {copied ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

// ==========================================
// LOGIN PAGE
// ==========================================

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { username, password });
      const data = res.data;
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify({ username: data.username, role: data.role }));
      onLogin(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect width="48" height="48" rx="12" fill="url(#loginGrad)" />
            <circle cx="24" cy="20" r="7" fill="#fff" opacity="0.9" />
            <path d="M13 38c0-6.075 4.925-11 11-11s11 4.925 11 11" fill="#fff" opacity="0.6" />
            <defs>
              <linearGradient id="loginGrad" x1="0" y1="0" x2="48" y2="48">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h1>AI Database Chatbot</h1>
        <p className="login-subtitle">Sign in to query the database</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              autoFocus
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="login-hint">
          <p>Demo: <code>admin / admin123</code> or <code>user / user123</code></p>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// DB CONNECTION PAGE
// ==========================================

function DBConnectPage({ onBack, onConnected, requireConnection }) {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("5432");
  const [database, setDatabase] = useState("");
  const [dbUser, setDbUser] = useState("");
  const [dbPassword, setDbPassword] = useState("");
  const [status, setStatus] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [tables, setTables] = useState(null);
  const [loadingTables, setLoadingTables] = useState(false);
  const [expandedTable, setExpandedTable] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [schemaFilter, setSchemaFilter] = useState("");
  const [connCopied, setConnCopied] = useState(false);

  const loadTables = async () => {
    setLoadingTables(true);
    try {
      const res = await api.get("/db/tables");
      setTables(res.data.tables || []);
    } catch {
      setTables(null);
    } finally {
      setLoadingTables(false);
    }
  };

  useEffect(() => {
    api.get("/db/status").then((res) => {
      setStatus(res.data);
      if (res.data.connected) {
        setHost(res.data.host || "");
        setPort(String(res.data.port || "5432"));
        setDatabase(res.data.database || "");
        setDbUser(res.data.username || "");
        loadTables();
      }
    }).catch(() => {});
  }, []);

  const validateForm = () => {
    const errors = {};
    if (!host.trim()) errors.host = "Host is required";
    const portNum = parseInt(port);
    if (!port || isNaN(portNum) || portNum < 1 || portNum > 65535) errors.port = "Valid port required (1-65535)";
    if (!database.trim()) errors.database = "Database name is required";
    if (!dbUser.trim()) errors.username = "Username is required";
    if (!dbPassword) errors.password = "Password is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const clearFieldError = (field) => {
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    setTestResult(null);
  };

  const canSubmit = host.trim() && database.trim() && dbUser.trim() && dbPassword;

  const connectionString = host.trim() && database.trim()
    ? `postgresql://${dbUser || "user"}:***@${host}:${port}/${database}`
    : null;

  const handleCopyConnString = async () => {
    if (!connectionString) return;
    try {
      await navigator.clipboard.writeText(connectionString);
    } catch { /* silent */ }
    setConnCopied(true);
    setTimeout(() => setConnCopied(false), 2000);
  };

  const handleTest = async () => {
    if (!validateForm()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.post("/db/test", { host, port: parseInt(port), database, username: dbUser, password: dbPassword });
      setTestResult(res.data);
    } catch (err) {
      setTestResult({ success: false, error: err.response?.data?.detail || err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleConnect = async () => {
    if (!validateForm()) return;
    setConnecting(true);
    setTestResult(null);
    setTables(null);
    setExpandedTable(null);
    try {
      const res = await api.post("/db/connect", { host, port: parseInt(port), database, username: dbUser, password: dbPassword });
      if (res.data.success) {
        setStatus({ connected: true, ...res.data });
        await loadTables();
        if (onConnected) onConnected();
      }
      setTestResult(res.data);
    } catch (err) {
      setTestResult({ success: false, error: err.response?.data?.detail || err.message });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await api.post("/db/disconnect");
      setStatus({ connected: false });
      setTestResult(null);
      setTables(null);
      setExpandedTable(null);
    } catch (err) {
      setTestResult({ success: false, error: err.response?.data?.detail || err.message });
    } finally {
      setDisconnecting(false);
    }
  };

  const isBusy = testing || connecting || disconnecting;
  const isConnected = status?.connected;

  const filteredTables = tables
    ? tables.filter((t) => t.name.toLowerCase().includes(schemaFilter.toLowerCase()))
    : [];

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-info">
          <h1>Database Connection</h1>
          <p>{requireConnection && !isConnected ? "Connect to a database to continue" : "Manage your PostgreSQL connection"}</p>
        </div>
        <div className="header-controls">
          <div className={`db-status-badge ${isConnected ? "" : "status-disconnected"}`}>
            <span className="status-dot"></span>
            {isConnected ? `${status.database}@${status.host}` : "Not Connected"}
          </div>
          {(!requireConnection || isConnected) && (
            <button className="new-chat-button" onClick={onBack} aria-label="Back to chat">
              Back to Chat
            </button>
          )}
        </div>
      </header>

      <div className="db-connect-content">
        {/* Hero Section */}
        <div className="db-hero">
          <div className="db-hero-icon-wrap">
            <div className={`db-hero-ring ${isConnected ? "connected" : ""}`}></div>
            <div className={`db-hero-ring-pulse ${isConnected ? "connected" : ""}`}></div>
            <div className="db-hero-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={isConnected ? "#6ee7b7" : "#67e8f9"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4.03 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
              </svg>
            </div>
          </div>
          <div className="db-hero-status">
            {isConnected ? "Connected" : "No Connection"}
          </div>
          <div className="db-hero-sub">
            {isConnected
              ? `${status.username}@${status.host}:${status.port}/${status.database}`
              : "Enter your PostgreSQL credentials below"}
          </div>
        </div>

        {/* Main Card */}
        <div className="db-connect-card">
          {isConnected && (
            <div className="db-connected-badge">
              <div className="db-connected-badge-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div className="db-connected-badge-text">
                <h4>Connection Active</h4>
                <p>ORM tables auto-created. Schema introspection ready.</p>
              </div>
            </div>
          )}

          <h2>PostgreSQL Credentials</h2>
          <p className="db-connect-subtitle">
            {isConnected
              ? "Disconnect to change credentials"
              : "Enter your database details to create a temporary session"}
          </p>

          <div className="db-connect-form">
            <div className="db-form-row">
              <div className="input-group" style={{ flex: 3 }}>
                <label>Host</label>
                <input
                  type="text"
                  value={host}
                  onChange={(e) => { setHost(e.target.value); clearFieldError("host"); }}
                  placeholder="localhost"
                  className={formErrors.host ? "input-error" : ""}
                  disabled={isConnected}
                />
                {formErrors.host && <span className="field-error">{formErrors.host}</span>}
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label>Port</label>
                <input
                  type="text"
                  value={port}
                  onChange={(e) => { setPort(e.target.value); clearFieldError("port"); }}
                  placeholder="5432"
                  className={formErrors.port ? "input-error" : ""}
                  disabled={isConnected}
                />
                {formErrors.port && <span className="field-error">{formErrors.port}</span>}
              </div>
            </div>

            <div className="input-group">
              <label>Database</label>
              <input
                type="text"
                value={database}
                onChange={(e) => { setDatabase(e.target.value); clearFieldError("database"); }}
                placeholder="mydb"
                className={formErrors.database ? "input-error" : ""}
                disabled={isConnected}
              />
              {formErrors.database && <span className="field-error">{formErrors.database}</span>}
            </div>

            <div className="db-form-row">
              <div className="input-group" style={{ flex: 1 }}>
                <label>Username</label>
                <input
                  type="text"
                  value={dbUser}
                  onChange={(e) => { setDbUser(e.target.value); clearFieldError("username"); }}
                  placeholder="postgres"
                  className={formErrors.username ? "input-error" : ""}
                  disabled={isConnected}
                />
                {formErrors.username && <span className="field-error">{formErrors.username}</span>}
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label>Password</label>
                <input
                  type="password"
                  value={dbPassword}
                  onChange={(e) => { setDbPassword(e.target.value); clearFieldError("password"); }}
                  placeholder="Enter password"
                  className={formErrors.password ? "input-error" : ""}
                  disabled={isConnected}
                />
                {formErrors.password && <span className="field-error">{formErrors.password}</span>}
              </div>
            </div>
          </div>

          {/* Connection String Preview */}
          {connectionString && (
            <div className="db-conn-string">
              <code>{connectionString}</code>
              <button className="db-conn-string-copy" onClick={handleCopyConnString} title={connCopied ? "Copied" : "Copy"}>
                {connCopied ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="db-connect-actions">
            {!isConnected && (
              <button
                className="db-test-button"
                onClick={handleTest}
                disabled={isBusy || !canSubmit}
              >
                {testing ? (
                  <><span className="spinner-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg></span> Testing...</>
                ) : "Test"}
              </button>
            )}
            {isConnected ? (
              <button
                className="db-disconnect-button"
                onClick={handleDisconnect}
                disabled={disconnecting}
              >
                {disconnecting ? (
                  <><span className="spinner-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg></span> Disconnecting...</>
                ) : "Disconnect"}
              </button>
            ) : (
              <button
                className="db-connect-button"
                onClick={handleConnect}
                disabled={isBusy || !canSubmit}
              >
                {connecting ? (
                  <><span className="spinner-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg></span> Connecting...</>
                ) : "Connect"}
              </button>
            )}
          </div>

          {/* Result Feedback */}
          {testResult && (
            <div className={`db-result ${testResult.success ? "db-result-success" : "db-result-error"}`}>
              {testResult.success ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{testResult.message || `Connected to ${testResult.database} on ${testResult.host}:${testResult.port}`}</span>
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                  <span>{testResult.error || "Connection failed"}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Schema Browser (when connected) */}
        {isConnected && tables && (
          <div className="db-schema-section">
            <div className="db-tables-card">
              <div className="db-tables-header">
                <h3>Database Schema</h3>
                <span className="db-tables-count">
                  {loadingTables ? "Loading..." : `${tables.length} table${tables.length !== 1 ? "s" : ""}`}
                </span>
              </div>

              {loadingTables ? (
                <div className="db-tables-loading">
                  <span className="spinner-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg></span>
                  Inspecting schema...
                </div>
              ) : tables.length === 0 ? (
                <div className="db-tables-empty">No tables found in this database</div>
              ) : (
                <>
                  <div className="db-schema-search">
                    <svg className="db-schema-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                      type="text"
                      value={schemaFilter}
                      onChange={(e) => setSchemaFilter(e.target.value)}
                      placeholder="Filter tables..."
                    />
                  </div>
                  <div className="db-tables-list">
                    {filteredTables.length === 0 ? (
                      <div className="db-tables-empty">No tables match "{schemaFilter}"</div>
                    ) : (
                      filteredTables.map((t) => (
                        <div key={t.name} className={`db-table-item ${expandedTable === t.name ? "expanded" : ""}`}>
                          <button
                            className="db-table-name-btn"
                            onClick={() => setExpandedTable(expandedTable === t.name ? null : t.name)}
                          >
                            <svg className="db-table-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18" />
                            </svg>
                            <span className="db-table-label">{t.name}</span>
                            <span className="db-table-col-count">{t.column_count} col{t.column_count !== 1 ? "s" : ""}</span>
                          </button>
                          {expandedTable === t.name && (
                            <div className="db-table-columns">
                              {t.columns.map((col) => (
                                <div key={col.name} className="db-column-item">
                                  <span className="db-column-name">{col.name}</span>
                                  <span className="db-column-type">{col.type}</span>
                                  {col.nullable === false && <span className="db-column-nn">NOT NULL</span>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Info Panel (when disconnected) */}
        {!isConnected && (
          <div className="db-info-section">
            <div className="db-info-grid">
              <div className="db-info-card">
                <div className="db-info-card-icon cyan">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <div className="db-info-card-text">
                  <h4>In-Memory Only</h4>
                  <p>Your connection is stored in memory and never persisted to disk</p>
                </div>
              </div>
              <div className="db-info-card">
                <div className="db-info-card-icon emerald">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <div className="db-info-card-text">
                  <h4>Credentials Safe</h4>
                  <p>Passwords are never logged or saved permanently</p>
                </div>
              </div>
              <div className="db-info-card">
                <div className="db-info-card-icon indigo">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="db-info-card-text">
                  <h4>Session Scoped</h4>
                  <p>Connection exists only for your current session</p>
                </div>
              </div>
              <div className="db-info-card">
                <div className="db-info-card-icon rose">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                    <line x1="12" y1="2" x2="12" y2="12" />
                  </svg>
                </div>
                <div className="db-info-card-text">
                  <h4>Auto-Cleanup</h4>
                  <p>Disconnecting or logging out removes everything</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MAIN APP (authenticated)
// ==========================================

function ChatApp({ user, onLogout, onDBConnect }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const conversationIdRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const askChatbot = async (queryText) => {
    const textToSend = typeof queryText === "string" ? queryText : question;
    if (!textToSend.trim()) return;

    const userMessage = { role: "user", content: textToSend, timestamp: formatTime(new Date()) };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await api.post("/chat", {
        question: textToSend,
        conversation_id: conversationIdRef.current,
        role: user.role,
      });

      const data = response.data;

      if (data.conversation_id) {
        conversationIdRef.current = data.conversation_id;
        setConversationId(data.conversation_id);
      }

      const assistantMessage = {
        role: "assistant",
        content: data.answer || "No response from agent.",
        structured_data: data.structured_data || [],
        steps: data.steps || [],
        timestamp: formatTime(new Date()),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || "Failed to connect to server";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${errorMsg}`, is_error: true, timestamp: formatTime(new Date()) },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askChatbot();
    }
  };

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([]);
  };

  const renderStructuredData = (data) => {
    if (!data || data.length === 0) return null;

    return data.map((section, index) => {
      if (!section || !section.type) return null;

      return (
        <div key={index} className="structured-section">
          {section.title && (
            <h3 className="section-header">
              {section.title}
              {section.count !== undefined && (
                <span className="result-count">
                  {section.count} result{section.count !== 1 ? "s" : ""}
                </span>
              )}
            </h3>
          )}

          {section.type === "table" && Array.isArray(section.data) && section.data.length > 0 && (
            <div className="table-scroll">
              <table className="table-data">
                <thead>
                  <tr>
                    {Object.keys(section.data[0]).map((key) => (
                      <th key={key}>
                        {key.replace(/_/g, " ")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.data.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {Object.values(row).map((value, colIndex) => (
                        <td key={colIndex}>
                          {value === null || value === undefined ? "-" : String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section.type === "table" && (!section.data || section.data.length === 0) && (
            <p style={{ color: "var(--text-muted)", fontStyle: "italic", margin: 0 }}>
              No matching records found.
            </p>
          )}

          {section.type === "analytics" && section.data && typeof section.data === "object" && (
            <div className="analytics-flex">
              {Object.entries(section.data).map(([key, value]) => (
                <div key={key} className="metric-widget">
                  <div className="metric-label">
                    {key.replace(/_/g, " ")}
                  </div>
                  <div className="metric-value">
                    {typeof value === "number" ? Number(value.toFixed(2)) : String(value)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section.type === "message" && section.data?.message && (
            <div className="status-message">
              {section.data.message}
            </div>
          )}

          {section.type === "error" && section.data?.message && (
            <div className="error-message">
              {section.data.message}
            </div>
          )}
        </div>
      );
    });
  };

  const renderSteps = (steps) => {
    if (!steps || steps.length === 0) return null;
    return (
      <details className="agent-steps-accordion">
        <summary className="agent-steps-summary">
          Agent Steps ({steps.length} tool call{steps.length > 1 ? "s" : ""})
        </summary>
        <div className="agent-steps-content">
          {steps.map((step, i) => (
            <div key={i} className="agent-step-item">
              <span className="agent-step-tool-name">{step.tool}</span>
              {step.tool_input && Object.keys(step.tool_input).length > 0 && (
                <span className="agent-step-inputs"> ({JSON.stringify(step.tool_input)})</span>
              )}
            </div>
          ))}
        </div>
      </details>
    );
  };

  return (
    <div className="app-container">
      {/* HEADER */}
      <header className="app-header">
        <div className="header-info">
          <h1>AI Student Database Chatbot</h1>
          <p>Explore students, teachers, and courses with AI multi-step reasoning</p>
        </div>
        <div className="header-controls">
          <div className="db-status-badge">
            <span className="status-dot"></span>
            Database Connected
          </div>
          <div className="user-badge">
            <span className={`user-role-tag ${user.role === "admin" ? "role-admin" : "role-user"}`}>{user.role}</span>
            <span className="user-name">{user.username}</span>
          </div>
          {conversationId && (
            <button
              className="new-chat-button"
              onClick={startNewConversation}
              aria-label="Start a new conversation"
            >
              New Chat
            </button>
          )}
          <button className="db-nav-button" onClick={onDBConnect} aria-label="Database connection settings">
            DB Connect
          </button>
          <button className="logout-button" onClick={onLogout} aria-label="Sign out">
            Sign Out
          </button>
        </div>
      </header>

      {/* MESSAGES WINDOW */}
      <div className="chat-window">
        <div className="messages-list">
          {messages.length === 0 && (
            <div className="welcome-screen">
              <div className="welcome-logo">&#x1F393;</div>
              <h2>Welcome to AI Database Chatbot</h2>
              <p>
                Ask questions about students, courses, grades, or teachers. The AI agent will plan and execute multi-step database operations to answer your query.
              </p>

              <div className="suggestions-grid">
                <button className="suggestion-card" onClick={() => askChatbot("Show all students")} aria-label="Ask: Show all students">
                  Show all students
                </button>
                <button className="suggestion-card" onClick={() => askChatbot("Who is the topper?")} aria-label="Ask: Who is the topper?">
                  Who is the topper?
                </button>
                <button className="suggestion-card" onClick={() => askChatbot("How many students are enrolled per course?")} aria-label="Ask: Students enrolled per course">
                  Students enrolled per course
                </button>
                {user.role === "admin" ? (
                  <button className="suggestion-card" onClick={() => askChatbot("Add a student named Sam with 92 marks in course 1")} aria-label="Ask: Add a student named Sam">
                    Add Sam with 92 marks to course 1
                  </button>
                ) : (
                  <button className="suggestion-card" onClick={() => askChatbot("Show students with their teachers")} aria-label="Ask: Students with teachers">
                    Students with teachers
                  </button>
                )}
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message-wrapper ${msg.role} ${msg.is_error ? "error-msg" : ""} message-fade-in`}
            >
              {msg.role === "user" ? <UserAvatar /> : <AssistantAvatar />}
              <div className="message-content-col">
                <div className="message-bubble">
                  <div style={{ fontSize: "14.5px", whiteSpace: "pre-wrap" }}>{msg.content}</div>
                  {msg.structured_data && msg.structured_data.length > 0 && (
                    <div>
                      {renderStructuredData(msg.structured_data)}
                    </div>
                  )}
                  {msg.steps && msg.steps.length > 0 && renderSteps(msg.steps)}
                </div>
                <div className="message-meta">
                  {msg.timestamp && <span className="message-timestamp">{msg.timestamp}</span>}
                  {msg.role === "assistant" && !msg.is_error && (
                    <CopyButton text={msg.content} />
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-wrapper assistant message-fade-in">
              <AssistantAvatar />
              <div className="typing-bubble">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT PANEL */}
        <div className="chat-input-container">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about the database..."
            disabled={loading}
            aria-label="Type your question about the database"
          />
          <button
            onClick={() => askChatbot()}
            disabled={loading || !question.trim()}
            className="send-button-main"
            aria-label={loading ? "Waiting for response" : "Send question"}
          >
            {loading ? (
              <span className="spinner-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
              </span>
            ) : (
              "Ask"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ROOT — login check + render
// ==========================================

function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [view, setView] = useState("chat");
  const [dbConnected, setDbConnected] = useState(null); // null = not yet checked

  // Check DB connection status on mount and when user changes
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api.get("/db/status")
      .then((res) => {
        if (cancelled) return;
        setDbConnected(res.data.connected);
        if (!res.data.connected) {
          setView("db-connect");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setDbConnected(false);
        setView("db-connect");
      });
    return () => { cancelled = true; };
  }, [user]);

  const handleLogin = (data) => {
    setUser({ username: data.username, role: data.role });
    setView("db-connect");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setDbConnected(null);
    setView("chat");
  };

  const handleDBConnect = () => {
    setView("db-connect");
  };

  const handleDBConnected = () => {
    setDbConnected(true);
    setView("chat");
  };

  const handleDBBack = () => {
    if (dbConnected) {
      setView("chat");
    }
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (dbConnected === null) {
    return (
      <div className="app-container" style={{ justifyContent: "center", alignItems: "center" }}>
        <div className="spinner-icon" style={{ marginBottom: 16 }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        </div>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Checking database connection...</p>
      </div>
    );
  }

  if (view === "db-connect") {
    return <DBConnectPage onBack={handleDBBack} onConnected={handleDBConnected} requireConnection={!dbConnected} />;
  }

  return <ChatApp key={user.username} user={user} onLogout={handleLogout} onDBConnect={handleDBConnect} />;
}

export default App;
