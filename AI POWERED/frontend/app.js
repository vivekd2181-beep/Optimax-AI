// Optimax AI — App Entry Point
function App() {
    const h = React.createElement;
    const [page, setPage] = useState('landing');
    const [user, setUser] = useState(null);
    const [appLoading, setAppLoading] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setAppLoading(false), 1800);
        const token = localStorage.getItem('token');
        if (token) {
            api('/auth/me').then(res => { if (res.user) setUser(res.user); }).catch(() => {});
        }
        return () => clearTimeout(timer);
    }, []);

    const onLogin = (u) => setUser(u);
    const onLogout = () => { localStorage.removeItem('token'); setUser(null); setPage('landing'); };

    const sidebarItems = [
        { id:'dashboard', icon:'◆', label:'Dashboard' },
        { id:'predictions', icon:'⚡', label:'Predictions' },
        { id:'models', icon:'🧠', label:'Models' },
        { id:'analytics', icon:'📊', label:'Analytics' },
        { id:'datasets', icon:'📁', label:'Datasets' },
        { id:'settings', icon:'⚙', label:'Settings' },
    ];

    const isDashboardArea = ['dashboard','predictions','models','analytics','datasets','settings'].includes(page);

    return h(ToastProvider, null,
        h('div', { className:'min-h-screen' },
            h(LoadingScreen, { visible: appLoading }),
            h(Navbar, { page, setPage, user, onLogout, onToggleMobile: () => setMobileOpen(!mobileOpen), notifCount: 2 }),
            h(MobileSidebar, { open:mobileOpen, onClose:() => setMobileOpen(false), page, setPage, sidebarItems, user }),

            isDashboardArea ? h('div', { className:'flex pt-16 relative z-10' },
                h(Sidebar, { page, setPage, sidebarItems, user }),
                h('main', { className:'flex-1 lg:ml-60 p-6 lg:p-8 min-h-[calc(100vh-4rem)]' },
                    page === 'dashboard' && h(DashboardPage),
                    page === 'predictions' && h(PredictionsPage),
                    page === 'models' && h(ModelsPage),
                    page === 'analytics' && h(AnalyticsPage),
                    page === 'datasets' && h(DatasetsPage),
                    page === 'settings' && h(SettingsPage, { user, onLogout })
                )
            ) : h('div', null,
                page === 'landing' && h(LandingPage, { setPage }),
                page === 'login' && h(LoginPage, { setPage, onLogin })
            )
        )
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));
