// Optimax AI — Core Components & Utilities
const { useState, useEffect, useRef, useCallback, createContext, useContext, useMemo } = React;

// ─── Auth Context ───
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

// ─── Toast Context ───
const ToastCtx = createContext(null);
const useToast = () => useContext(ToastCtx);

function ToastProvider({ children }) {
    const h = React.createElement;
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type, exiting: false }]);
        setTimeout(() => {
            setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
            setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 350);
        }, duration);
    }, []);

    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    const colors = {
        success: 'border-emerald-500/30 bg-emerald-500/10',
        error: 'border-red-500/30 bg-red-500/10',
        warning: 'border-amber-500/30 bg-amber-500/10',
        info: 'border-brand-cyan/30 bg-brand-cyan/10',
    };
    const textColors = { success: 'text-emerald-400', error: 'text-red-400', warning: 'text-amber-400', info: 'text-brand-cyan' };

    return h(ToastCtx.Provider, { value: addToast },
        children,
        h('div', { className: 'fixed top-20 right-6 z-[100] flex flex-col gap-3 pointer-events-none', style: { maxWidth: 380 } },
            toasts.map(t => h('div', {
                key: t.id,
                className: `pointer-events-auto glass-strong rounded-xl px-5 py-4 flex items-center gap-3 border ${colors[t.type]} ${t.exiting ? 'toast-exit' : 'toast-enter'}`
            },
                h('span', { className: `text-lg ${textColors[t.type]}` }, icons[t.type]),
                h('span', { className: 'text-sm text-slate-200 flex-1' }, t.message)
            ))
        )
    );
}

// ─── API Client ───
const API = 'http://localhost:5000/api';

async function api(path, opts = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
    const res = await fetch(`${API}${path}`, { ...opts, headers });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Network error' }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
}

async function apiUpload(path, formData) {
    const token = localStorage.getItem('token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch(`${API}${path}`, { method: 'POST', headers, body: formData });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Upload failed' }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
}

// ─── Loading Screen ───
function LoadingScreen({ visible }) {
    const h = React.createElement;
    if (!visible) return null;
    return h('div', { className: `loading-screen ${visible ? '' : 'opacity-0 pointer-events-none'}`, style: { transition: 'opacity 0.5s' } },
        h('div', { className: 'loading-orb' }),
        h('div', { className: 'mt-8 text-center' },
            h('span', { className: 'text-lg font-bold tracking-tight' }, 'Optimax', h('span', { className: 'text-brand-cyan' }, ' AI')),
            h('p', { className: 'text-[10px] uppercase tracking-[0.3em] text-slate-500 mt-2' }, 'Initializing Neural Engine')
        ),
        h('div', { className: 'loading-bar' }, h('div', { className: 'loading-bar-inner' }))
    );
}

// ─── Skeleton Loader ───
function SkeletonCard({ height = '120px' }) {
    return React.createElement('div', { className: 'skeleton', style: { height, borderRadius: '16px' } });
}

function SkeletonRow() {
    const h = React.createElement;
    return h('div', { className: 'flex gap-4 items-center px-6 py-4' },
        h('div', { className: 'skeleton w-8 h-8 rounded-lg' }),
        h('div', { className: 'flex-1 space-y-2' },
            h('div', { className: 'skeleton h-3 w-2/3' }),
            h('div', { className: 'skeleton h-2 w-1/3' })
        )
    );
}

// ─── Animated Counter ───
function Counter({ end, duration = 2000, prefix = '', suffix = '', decimals = 0 }) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        let startTime = null;
        const step = (ts) => {
            if (!startTime) startTime = ts;
            const p = Math.min((ts - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(eased * end);
            if (p < 1) ref.current = requestAnimationFrame(step);
        };
        ref.current = requestAnimationFrame(step);
        return () => cancelAnimationFrame(ref.current);
    }, [end]);
    return React.createElement('span', null, `${prefix}${val.toFixed(decimals)}${suffix}`);
}

// ─── Progress Ring ───
function ProgressRing({ value = 0, size = 80, stroke = 4, color = '#00f0ff' }) {
    const h = React.createElement;
    const radius = (size - stroke) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (value / 100) * circumference;
    return h('svg', { width: size, height: size },
        h('circle', { cx: size / 2, cy: size / 2, r: radius, fill: 'none', stroke: 'rgba(255,255,255,0.04)', strokeWidth: stroke }),
        h('circle', {
            className: 'progress-ring-circle', cx: size / 2, cy: size / 2, r: radius,
            fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round',
            strokeDasharray: `${circumference} ${circumference}`, strokeDashoffset: offset
        })
    );
}

// ─── Glass Card ───
function GlassCard({ children, className = '', hover = true, glow = '', onClick }) {
    return React.createElement('div', {
        className: `glass rounded-2xl p-6 ${hover ? 'card-hover' : ''} ${glow ? `glow-${glow}` : ''} ${className}`,
        onClick
    }, children);
}

// ─── Metric Card ───
function MetricCard({ label, value, suffix = '', prefix = '', change, icon, color = 'cyan', loading = false }) {
    const h = React.createElement;
    const colors = { cyan: 'text-brand-cyan', purple: 'text-brand-purple', blue: 'text-brand-blue', pink: 'text-brand-pink' };
    const glows = { cyan: 'rgba(0,240,255,0.15)', purple: 'rgba(168,85,247,0.15)', blue: 'rgba(59,130,246,0.15)', pink: 'rgba(236,72,153,0.15)' };
    const borderColors = { cyan: '#00f0ff', purple: '#a855f7', blue: '#3b82f6', pink: '#ec4899' };

    if (loading) return h('div', { className: 'skeleton', style: { height: 130, borderRadius: 16 } });

    return h('div', {
        className: 'glass rounded-2xl p-6 card-hover shimmer',
        style: { borderLeft: `3px solid ${borderColors[color]}` }
    },
        h('div', { className: 'flex justify-between items-start mb-4' },
            h('span', { className: 'text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500' }, label),
            h('span', { className: 'text-lg', style: { filter: `drop-shadow(0 0 8px ${glows[color]})` } }, icon || '◆')
        ),
        h('div', { className: `text-3xl font-bold ${colors[color]}` },
            h(Counter, { end: parseFloat(value), prefix, suffix, decimals: suffix === '%' || suffix === 'ms' ? 1 : 0 })
        ),
        change !== undefined && h('div', { className: `text-xs mt-2 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}` },
            `${change >= 0 ? '↑' : '↓'} ${Math.abs(change)}% vs last month`
        )
    );
}

// ─── Chart Wrapper (Chart.js) ───
function ChartBox({ type, data, options = {}, height = '300px', title, loading = false }) {
    const h = React.createElement;
    const ref = useRef(null);
    const chart = useRef(null);

    useEffect(() => {
        if (!ref.current || loading) return;
        if (chart.current) chart.current.destroy();
        const isCircular = type === 'doughnut' || type === 'pie';
        chart.current = new Chart(ref.current, {
            type, data, options: {
                responsive: true, maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } } },
                    tooltip: {
                        backgroundColor: 'rgba(15,15,25,0.9)', borderColor: 'rgba(255,255,255,0.08)',
                        borderWidth: 1, titleFont: { family: 'Inter', size: 12 },
                        bodyFont: { family: 'Inter', size: 11 }, padding: 12, cornerRadius: 10,
                    }
                },
                scales: !isCircular ? {
                    x: { ticks: { color: '#475569', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
                    y: { ticks: { color: '#475569', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
                    ...(type === 'radar' ? { r: { ticks: { color: '#475569', backdropColor: 'transparent' }, grid: { color: 'rgba(255,255,255,0.05)' }, pointLabels: { color: '#94a3b8', font: { size: 10 } } } } : {})
                } : undefined,
                ...options
            }
        });
        return () => chart.current?.destroy();
    }, [data, loading]);

    if (loading) return h('div', { className: 'glass rounded-2xl p-6' },
        title && h('div', { className: 'skeleton h-3 w-32 mb-4' }),
        h('div', { className: 'skeleton', style: { height } })
    );

    return h('div', { className: 'glass rounded-2xl p-6' },
        title && h('h3', { className: 'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-4' }, title),
        h('div', { style: { height } },
            h('canvas', { ref })
        )
    );
}

// ─── Empty State ───
function EmptyState({ icon = '📭', title, description, action, actionLabel }) {
    const h = React.createElement;
    return h('div', { className: 'glass rounded-2xl p-16 text-center fade-in' },
        h('div', { className: 'text-5xl mb-4 animate-float' }, icon),
        h('h3', { className: 'text-lg font-bold mb-2' }, title),
        h('p', { className: 'text-slate-500 text-sm mb-6 max-w-md mx-auto' }, description),
        action && h('button', { onClick: action, className: 'btn-primary px-6 py-3 rounded-xl text-xs font-bold' }, actionLabel || 'Get Started')
    );
}

// ─── Confirm Dialog ───
function ConfirmDialog({ title, message, onConfirm, onCancel, confirmLabel = 'Confirm', danger = false }) {
    const h = React.createElement;
    return h('div', { className: 'fixed inset-0 z-[200] flex items-center justify-center', onClick: onCancel },
        h('div', { className: 'absolute inset-0 bg-black/60 backdrop-blur-sm' }),
        h('div', { className: 'glass-strong rounded-2xl p-8 max-w-md w-full mx-4 relative z-10 scale-in glow-cyan', onClick: e => e.stopPropagation() },
            h('h3', { className: 'text-lg font-bold mb-2' }, title),
            h('p', { className: 'text-slate-400 text-sm mb-6' }, message),
            h('div', { className: 'flex gap-3 justify-end' },
                h('button', { onClick: onCancel, className: 'btn-secondary px-5 py-2.5 rounded-xl text-xs' }, 'Cancel'),
                h('button', { onClick: onConfirm, className: `${danger ? 'btn-danger' : 'btn-primary'} px-5 py-2.5 rounded-xl text-xs font-bold` }, confirmLabel)
            )
        )
    );
}

// ─── Toggle Switch ───
function Toggle({ active, onToggle, label }) {
    const h = React.createElement;
    return h('div', { className: 'flex items-center justify-between' },
        label && h('span', { className: 'text-sm text-slate-300' }, label),
        h('div', { className: `toggle-track ${active ? 'active' : ''}`, onClick: onToggle },
            h('div', { className: 'toggle-thumb' })
        )
    );
}

// ─── Navbar ───
function Navbar({ page, setPage, user, onLogout, onToggleMobile, notifCount = 0 }) {
    const h = React.createElement;
    const [showDropdown, setShowDropdown] = useState(false);

    return h('nav', { className: 'fixed top-0 left-0 w-full z-50 px-6 py-4 flex justify-between items-center glass-strong' },
        h('div', { className: 'flex items-center gap-3' },
            // Mobile hamburger
            h('button', { onClick: onToggleMobile, className: 'lg:hidden text-slate-400 hover:text-white transition-colors mr-2' },
                h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
                    h('line', { x1: 3, y1: 6, x2: 21, y2: 6 }),
                    h('line', { x1: 3, y1: 12, x2: 21, y2: 12 }),
                    h('line', { x1: 3, y1: 18, x2: 21, y2: 18 })
                )
            ),
            h('div', { className: 'flex items-center gap-3 cursor-pointer', onClick: () => setPage('landing') },
                h('div', { className: 'w-9 h-9 rounded-xl flex items-center justify-center', style: { background: 'linear-gradient(135deg, #00f0ff, #3b82f6)' } },
                    h('span', { className: 'text-black font-bold text-sm' }, 'Ai')
                ),
                h('span', { className: 'font-bold text-lg tracking-tight hidden sm:block' }, 'Optimax', h('span', { className: 'text-brand-cyan' }, ' AI'))
            )
        ),
        h('div', { className: 'hidden md:flex items-center gap-1 glass rounded-full px-2 py-1' },
            ['Dashboard', 'Predictions', 'Models', 'Analytics', 'Datasets'].map(t =>
                h('button', {
                    key: t, onClick: () => setPage(t.toLowerCase()),
                    className: `px-4 py-2 rounded-full text-xs font-semibold transition-all ${page === t.toLowerCase() ? 'bg-brand-cyan/10 text-brand-cyan' : 'text-slate-400 hover:text-white'}`
                }, t)
            )
        ),
        h('div', { className: 'flex items-center gap-3' },
            // Notification bell
            user && h('button', {
                onClick: () => setPage('settings'),
                className: 'relative w-9 h-9 rounded-xl glass flex items-center justify-center text-slate-400 hover:text-brand-cyan transition-colors'
            },
                '🔔',
                notifCount > 0 && h('div', { className: 'notification-dot' })
            ),
            user ? h('div', { className: 'relative' },
                h('button', {
                    onClick: () => setShowDropdown(!showDropdown),
                    className: 'flex items-center gap-2 glass rounded-full pl-3 pr-4 py-2 hover:border-brand-cyan/20 transition-all cursor-pointer'
                },
                    h('div', { className: 'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold', style: { background: 'linear-gradient(135deg, #00f0ff, #a855f7)' } },
                        (user.username || 'U').charAt(0).toUpperCase()
                    ),
                    h('span', { className: 'text-xs text-slate-300 hidden sm:block font-medium' }, user.username)
                ),
                showDropdown && h('div', { className: 'dropdown-menu absolute right-0 top-12 w-48 py-2' },
                    h('div', { className: 'px-4 py-2 border-b border-white/5' },
                        h('p', { className: 'text-xs font-semibold text-white' }, user.username),
                        h('p', { className: 'text-[10px] text-slate-500' }, user.email || user.role)
                    ),
                    h('div', { className: 'dropdown-item', onClick: () => { setPage('settings'); setShowDropdown(false); } }, '⚙ Settings'),
                    h('div', { className: 'dropdown-item', onClick: () => { setPage('settings'); setShowDropdown(false); } }, '👤 Profile'),
                    h('div', { className: 'border-t border-white/5 mt-1 pt-1' }),
                    h('div', { className: 'dropdown-item text-red-400', onClick: () => { onLogout(); setShowDropdown(false); } }, '↪ Logout')
                )
            ) : h('button', { onClick: () => setPage('login'), className: 'btn-primary px-5 py-2.5 rounded-full text-xs font-bold tracking-wide' }, 'Sign In')
        )
    );
}

// ─── Sidebar ───
function Sidebar({ page, setPage, sidebarItems, user }) {
    const h = React.createElement;
    return h('aside', { className: 'hidden lg:flex flex-col w-60 glass-strong min-h-[calc(100vh-4rem)] fixed left-0 top-16 p-4 gap-1 border-r border-white/5' },
        sidebarItems.map(item =>
            h('button', {
                key: item.id,
                onClick: () => setPage(item.id),
                className: `sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${page === item.id ? 'active' : 'text-slate-400'}`
            }, h('span', null, item.icon), item.label,
                item.badge && h('span', { className: 'ml-auto badge badge-info' }, item.badge)
            )
        ),
        h('div', { className: 'flex-1' }),
        // System status
        h('div', { className: 'glass rounded-xl p-4 mt-4' },
            h('div', { className: 'text-[10px] uppercase tracking-[0.2em] text-slate-600 font-semibold mb-3' }, 'System Status'),
            h('div', { className: 'space-y-2' },
                h(StatusDot, { label: 'API Online', status: 'online', detail: '14ms' }),
                h(StatusDot, { label: 'ML Engine', status: 'online', detail: 'Ready' }),
                h(StatusDot, { label: 'Database', status: 'online', detail: 'Connected' })
            )
        ),
        // User card
        user && h('div', { className: 'glass rounded-xl p-4 mt-3 flex items-center gap-3' },
            h('div', { className: 'w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold', style: { background: 'linear-gradient(135deg, #00f0ff, #a855f7)' } },
                (user.username || 'U').charAt(0).toUpperCase()
            ),
            h('div', { className: 'flex-1 min-w-0' },
                h('p', { className: 'text-xs font-semibold truncate' }, user.username),
                h('p', { className: 'text-[10px] text-slate-500 capitalize' }, user.role)
            )
        )
    );
}

// ─── Status Dot ───
function StatusDot({ label, status, detail }) {
    const h = React.createElement;
    const colors = { online: 'bg-emerald-400', offline: 'bg-red-400', warning: 'bg-amber-400' };
    return h('div', { className: 'flex items-center gap-2' },
        h('div', { className: `w-2 h-2 rounded-full ${colors[status]} ${status === 'online' ? 'animate-pulse-slow' : ''}` }),
        h('span', { className: 'text-xs text-slate-400 flex-1' }, label),
        h('span', { className: 'text-[10px] text-slate-600 font-mono' }, detail)
    );
}

// ─── Mobile Sidebar ───
function MobileSidebar({ open, onClose, page, setPage, sidebarItems, user }) {
    const h = React.createElement;
    return h(React.Fragment, null,
        h('div', { className: `sidebar-overlay ${open ? 'active' : ''}`, onClick: onClose }),
        h('div', { className: `mobile-sidebar glass-strong ${open ? 'open' : ''} p-4 flex flex-col gap-1 pt-6` },
            h('div', { className: 'flex items-center gap-3 mb-6 px-2' },
                h('div', { className: 'w-9 h-9 rounded-xl flex items-center justify-center', style: { background: 'linear-gradient(135deg, #00f0ff, #3b82f6)' } },
                    h('span', { className: 'text-black font-bold text-sm' }, 'Ai')
                ),
                h('span', { className: 'font-bold text-lg tracking-tight' }, 'Optimax', h('span', { className: 'text-brand-cyan' }, ' AI'))
            ),
            sidebarItems.map(item =>
                h('button', {
                    key: item.id,
                    onClick: () => { setPage(item.id); onClose(); },
                    className: `sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${page === item.id ? 'active' : 'text-slate-400'}`
                }, h('span', null, item.icon), item.label)
            ),
            h('div', { className: 'flex-1' }),
            h('button', {
                onClick: () => { setPage('settings'); onClose(); },
                className: `sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${page === 'settings' ? 'active' : 'text-slate-400'}`
            }, '⚙', 'Settings')
        )
    );
}

// ─── File Size Formatter ───
function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// ─── Time Ago ───
function timeAgo(dateStr) {
    if (!dateStr) return 'Unknown';
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
}
