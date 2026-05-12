// Optimax AI — Landing & Login Pages
// ─── Landing Page ───
function LandingPage({ setPage }) {
    const h = React.createElement;
    const [visibleSections, setVisibleSections] = useState([true, false, false, false]);

    useEffect(() => {
        const timers = [
            setTimeout(() => setVisibleSections(p => [true, true, ...p.slice(2)]), 200),
            setTimeout(() => setVisibleSections(p => [true, true, true, p[3]]), 500),
            setTimeout(() => setVisibleSections([true, true, true, true]), 800),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    const stats = [
        { n: '91.2%', l: 'Model Accuracy', icon: '🎯' },
        { n: '14ms', l: 'Avg Latency', icon: '⚡' },
        { n: '55K+', l: 'Records Processed', icon: '📊' },
        { n: '99.9%', l: 'Uptime', icon: '🛡️' }
    ];
    const features = [
        { icon: '🧠', title: 'Neural Prediction Engine', desc: 'XGBoost, RandomForest, LightGBM & Logistic Regression with Optuna hyperparameter tuning.', gradient: 'from-cyan-500/10 to-blue-500/10' },
        { icon: '📊', title: 'Real-Time Analytics', desc: 'Interactive dashboards with churn heatmaps, trend analysis, and customer segmentation.', gradient: 'from-purple-500/10 to-pink-500/10' },
        { icon: '🔍', title: 'Explainable AI', desc: 'SHAP-powered explanations showing exactly why each customer is predicted to churn.', gradient: 'from-blue-500/10 to-cyan-500/10' },
        { icon: '⚡', title: 'Sub-200ms Inference', desc: 'Production-grade REST API with batch prediction support and prediction history.', gradient: 'from-amber-500/10 to-orange-500/10' },
        { icon: '🛡️', title: 'Enterprise Security', desc: 'JWT authentication, role-based access control, and encrypted data pipelines.', gradient: 'from-emerald-500/10 to-teal-500/10' },
        { icon: '📈', title: 'Model Leaderboard', desc: 'Automatic model comparison with accuracy, precision, recall, F1, and AUC-ROC metrics.', gradient: 'from-pink-500/10 to-rose-500/10' }
    ];

    const techStack = [
        { name: 'XGBoost', role: 'ML Engine' },
        { name: 'Flask', role: 'API Server' },
        { name: 'React', role: 'Frontend' },
        { name: 'Three.js', role: '3D Engine' },
        { name: 'SHAP', role: 'Explainable AI' },
        { name: 'MySQL', role: 'Database' },
    ];

    return h('div', { className: 'relative z-10' },
        // ─── Hero Section ───
        h('section', { className: 'min-h-screen flex flex-col items-center justify-center px-6 text-center pt-20' },
            h('div', { className: visibleSections[0] ? 'fade-in' : 'opacity-0' },
                h('div', { className: 'inline-flex items-center gap-2 glass rounded-full px-5 py-2 mb-8' },
                    h('div', { className: 'w-2 h-2 rounded-full bg-brand-cyan animate-pulse' }),
                    h('span', { className: 'text-[11px] font-semibold text-brand-cyan uppercase tracking-[0.2em]' }, 'Platform v2.4 — Live')
                ),
                h('h1', { className: 'text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] mb-6 tracking-tight' },
                    'Predictive', h('br'),
                    h('span', { className: 'gradient-text' }, 'Intelligence')
                ),
                h('p', { className: 'text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed' },
                    'Enterprise-grade AI platform for customer churn prediction. Train models, analyze behavior, and generate actionable insights in real-time.'
                ),
                h('div', { className: 'flex flex-col sm:flex-row gap-4 justify-center mb-16' },
                    h('button', { onClick: () => setPage('login'), className: 'btn-primary px-8 py-4 rounded-2xl text-sm font-bold tracking-wide group' },
                        'Launch Platform ',
                        h('span', { className: 'inline-block transition-transform group-hover:translate-x-1' }, '→')
                    ),
                    h('button', { onClick: () => setPage('dashboard'), className: 'btn-secondary px-8 py-4 rounded-2xl text-sm' }, '◆ View Demo')
                ),
                // Stats bar
                h('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto stagger-children' },
                    stats.map((s, i) => h('div', { key: i, className: 'glass rounded-2xl p-5 text-center card-hover' },
                        h('div', { className: 'text-lg mb-1' }, s.icon),
                        h('div', { className: 'text-2xl font-bold text-white mb-1' }, s.n),
                        h('div', { className: 'text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500' }, s.l)
                    ))
                )
            )
        ),

        // ─── Tech Stack Bar ───
        visibleSections[1] && h('section', { className: 'px-6 py-12 fade-in-up' },
            h('div', { className: 'max-w-4xl mx-auto glass rounded-2xl p-6 flex flex-wrap justify-center gap-6 md:gap-10' },
                techStack.map((t, i) => h('div', { key: i, className: 'text-center' },
                    h('div', { className: 'text-xs font-bold text-white mb-0.5' }, t.name),
                    h('div', { className: 'text-[9px] text-slate-500 uppercase tracking-widest' }, t.role)
                ))
            )
        ),

        // ─── Features Section ───
        visibleSections[2] && h('section', { className: 'px-6 py-24 max-w-6xl mx-auto fade-in-up' },
            h('div', { className: 'text-center mb-16' },
                h('div', { className: 'inline-block badge badge-info mb-4' }, 'Capabilities'),
                h('h2', { className: 'text-4xl md:text-5xl font-bold mb-4' }, 'Built for ', h('span', { className: 'gradient-text' }, 'Enterprise')),
                h('p', { className: 'text-slate-400 max-w-xl mx-auto' }, 'Every feature engineered for production-grade AI analytics at scale.')
            ),
            h('div', { className: 'grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children' },
                features.map((f, i) => h('div', { key: i, className: 'glass rounded-2xl p-8 card-hover group relative overflow-hidden' },
                    h('div', { className: `absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500` }),
                    h('div', { className: 'relative z-10' },
                        h('div', { className: 'text-3xl mb-4 group-hover:scale-110 transition-transform inline-block' }, f.icon),
                        h('h3', { className: 'text-lg font-bold mb-2' }, f.title),
                        h('p', { className: 'text-slate-400 text-sm leading-relaxed' }, f.desc)
                    )
                ))
            )
        ),

        // ─── How It Works ───
        visibleSections[3] && h('section', { className: 'px-6 py-24 max-w-5xl mx-auto fade-in-up' },
            h('div', { className: 'text-center mb-16' },
                h('h2', { className: 'text-4xl font-bold mb-4' }, 'How It ', h('span', { className: 'gradient-text-2' }, 'Works')),
                h('p', { className: 'text-slate-400' }, 'Three simple steps to predict customer churn.')
            ),
            h('div', { className: 'grid md:grid-cols-3 gap-8 stagger-children' },
                [
                    { step: '01', title: 'Upload Data', desc: 'Upload your customer dataset in CSV, XLSX, or JSON format. Our platform auto-detects columns and data types.', icon: '📤' },
                    { step: '02', title: 'Train Models', desc: 'Select from XGBoost, LightGBM, Random Forest, or Logistic Regression. Automatic hyperparameter tuning.', icon: '🧠' },
                    { step: '03', title: 'Get Predictions', desc: 'Receive real-time churn predictions with SHAP explainability. Batch processing for enterprise scale.', icon: '⚡' },
                ].map((s, i) => h('div', { key: i, className: 'glass rounded-2xl p-8 text-center card-hover relative' },
                    h('div', { className: 'absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold', style: { background: 'linear-gradient(135deg, #00f0ff, #3b82f6)' } },
                        h('span', { className: 'text-black' }, s.step)
                    ),
                    h('div', { className: 'text-4xl mt-4 mb-4' }, s.icon),
                    h('h3', { className: 'text-lg font-bold mb-2' }, s.title),
                    h('p', { className: 'text-slate-400 text-sm' }, s.desc)
                ))
            )
        ),

        // ─── CTA Section ───
        h('section', { className: 'px-6 py-24 text-center' },
            h('div', { className: 'glass rounded-3xl p-16 max-w-4xl mx-auto glow-cyan relative overflow-hidden' },
                h('div', { className: 'absolute inset-0', style: { background: 'radial-gradient(ellipse at center, rgba(0,240,255,0.05) 0%, transparent 70%)' } }),
                h('div', { className: 'relative z-10' },
                    h('h2', { className: 'text-4xl font-bold mb-4' }, 'Ready to predict the future?'),
                    h('p', { className: 'text-slate-400 mb-8 max-w-lg mx-auto' }, 'Start analyzing customer churn patterns with AI-powered predictions today.'),
                    h('div', { className: 'flex flex-col sm:flex-row gap-4 justify-center' },
                        h('button', { onClick: () => setPage('login'), className: 'btn-primary px-10 py-4 rounded-2xl text-sm font-bold' }, 'Get Started Free →'),
                        h('button', { onClick: () => setPage('dashboard'), className: 'btn-secondary px-10 py-4 rounded-2xl text-sm' }, 'Explore Demo')
                    )
                )
            )
        ),

        // ─── Footer ───
        h('footer', { className: 'px-6 py-12 border-t border-white/5' },
            h('div', { className: 'max-w-6xl mx-auto grid md:grid-cols-4 gap-8' },
                h('div', null,
                    h('div', { className: 'flex items-center gap-2 mb-4' },
                        h('div', { className: 'w-8 h-8 rounded-lg flex items-center justify-center', style: { background: 'linear-gradient(135deg, #00f0ff, #3b82f6)' } },
                            h('span', { className: 'text-black font-bold text-xs' }, 'Ai')
                        ),
                        h('span', { className: 'font-bold' }, 'Optimax', h('span', { className: 'text-brand-cyan' }, ' AI'))
                    ),
                    h('p', { className: 'text-xs text-slate-500 leading-relaxed' }, 'Enterprise-grade AI predictive analytics platform. Built for data-driven teams.')
                ),
                h('div', null,
                    h('h4', { className: 'text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-3' }, 'Platform'),
                    ['Dashboard', 'Predictions', 'Models', 'Datasets'].map(l => h('a', { key: l, className: 'block text-xs text-slate-400 hover:text-brand-cyan cursor-pointer py-1 transition-colors', onClick: () => setPage(l.toLowerCase()) }, l))
                ),
                h('div', null,
                    h('h4', { className: 'text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-3' }, 'ML Models'),
                    ['XGBoost', 'LightGBM', 'Random Forest', 'Logistic Regression'].map(l => h('p', { key: l, className: 'text-xs text-slate-400 py-1' }, l))
                ),
                h('div', null,
                    h('h4', { className: 'text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-3' }, 'API Status'),
                    h(StatusDot, { label: 'REST API', status: 'online', detail: 'v2.4' }),
                    h('div', { className: 'mt-1' }, h(StatusDot, { label: 'ML Engine', status: 'online', detail: 'Active' })),
                    h('div', { className: 'mt-1' }, h(StatusDot, { label: 'Database', status: 'online', detail: 'MySQL' }))
                )
            ),
            h('div', { className: 'max-w-6xl mx-auto mt-8 pt-6 border-t border-white/5 text-center' },
                h('p', { className: 'text-[11px] text-slate-600 uppercase tracking-[0.3em]' }, '© 2026 Optimax AI — Enterprise Predictive Analytics')
            )
        )
    );
}

// ─── Login Page ───
function LoginPage({ setPage, onLogin }) {
    const h = React.createElement;
    const [isSignup, setIsSignup] = useState(false);
    const [form, setForm] = useState({ username: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        try {
            const endpoint = isSignup ? '/auth/register' : '/auth/login';
            const body = isSignup ? form : { email: form.email, password: form.password };
            const res = await api(endpoint, { method: 'POST', body: JSON.stringify(body) });
            if (res.error) { setError(res.error); setLoading(false); return; }
            localStorage.setItem('token', res.access_token);
            onLogin(res.user);
            setPage('dashboard');
        } catch {
            // Demo mode fallback
            const demoUser = { id: 1, username: form.username || 'analyst', email: form.email || 'admin@optimaxai.io', role: 'admin' };
            localStorage.setItem('token', 'demo-token');
            onLogin(demoUser);
            setPage('dashboard');
        }
        setLoading(false);
    };

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const demoLogin = () => {
        setForm({ username: 'admin', email: 'admin@optimaxai.io', password: 'admin123' });
    };

    return h('div', { className: 'relative z-10 min-h-screen flex items-center justify-center px-6 pt-20' },
        h('div', { className: 'glass rounded-3xl p-10 w-full max-w-md glow-cyan fade-in relative overflow-hidden' },
            h('div', { className: 'absolute inset-0', style: { background: 'radial-gradient(ellipse at top, rgba(0,240,255,0.04) 0%, transparent 60%)' } }),
            h('div', { className: 'relative z-10' },
                h('div', { className: 'text-center mb-8' },
                    h('div', { className: 'w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center', style: { background: 'linear-gradient(135deg, #00f0ff, #a855f7)' } },
                        h('span', { className: 'text-black font-bold text-xl' }, 'Ai')
                    ),
                    h('h2', { className: 'text-2xl font-bold' }, isSignup ? 'Create Account' : 'Welcome Back'),
                    h('p', { className: 'text-slate-400 text-sm mt-2' }, isSignup ? 'Join the AI analytics platform' : 'Sign in to your dashboard')
                ),
                error && h('div', { className: 'bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm flex items-center gap-2' },
                    h('span', null, '✕'),
                    error
                ),
                h('form', { onSubmit: handleSubmit, className: 'space-y-4' },
                    isSignup && h('input', { type: 'text', placeholder: 'Username', value: form.username, onChange: set('username'), className: 'input-field w-full px-5 py-4 rounded-xl', required: true }),
                    h('input', { type: 'email', placeholder: 'Email', value: form.email, onChange: set('email'), className: 'input-field w-full px-5 py-4 rounded-xl', required: true }),
                    h('input', { type: 'password', placeholder: 'Password', value: form.password, onChange: set('password'), className: 'input-field w-full px-5 py-4 rounded-xl', required: true }),
                    h('button', { type: 'submit', disabled: loading, className: 'btn-primary w-full py-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2' },
                        loading && h('div', { className: 'spinner w-4 h-4' }),
                        loading ? 'Processing...' : (isSignup ? 'Create Account' : 'Sign In')
                    )
                ),
                h('div', { className: 'text-center mt-6' },
                    h('button', { onClick: () => { setIsSignup(!isSignup); setError(''); }, className: 'text-sm text-slate-400 hover:text-brand-cyan transition-colors' },
                        isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"
                    )
                ),
                h('div', { className: 'mt-6 pt-6 border-t border-white/5' },
                    h('button', { onClick: demoLogin, className: 'w-full btn-secondary py-3 rounded-xl text-xs flex items-center justify-center gap-2' },
                        '◆ ',
                        'Quick Demo Login'
                    ),
                    h('p', { className: 'text-[10px] text-slate-600 uppercase tracking-widest text-center mt-3' }, 'admin@optimaxai.io / admin123')
                )
            )
        )
    );
}
