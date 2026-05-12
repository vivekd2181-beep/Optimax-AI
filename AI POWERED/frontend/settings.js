// Optimax AI — Settings & Profile Page
function SettingsPage({ user, onLogout }) {
    const h = React.createElement;
    const addToast = useToast();
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState({ username: user?.username||'', email: user?.email||'', avatar_url:'' });
    const [saving, setSaving] = useState(false);
    const [notifications, setNotifications] = useState([
        { id:1, title:'XGBoost v2.4 trained successfully', message:'91.24% accuracy achieved', type:'success', is_read:false, created_at:new Date().toISOString() },
        { id:2, title:'High churn cluster detected', message:'Segment B shows 15% increase in churn risk', type:'warning', is_read:false, created_at:new Date(Date.now()-3600000).toISOString() },
        { id:3, title:'Dataset Q4 processed', message:'55,000 records analyzed, 12 features detected', type:'info', is_read:true, created_at:new Date(Date.now()-7200000).toISOString() },
        { id:4, title:'Model drift alert', message:'Prediction accuracy dropped below threshold', type:'error', is_read:true, created_at:new Date(Date.now()-86400000).toISOString() },
    ]);
    const [prefs, setPrefs] = useState({ emailNotifs:true, modelAlerts:true, darkMode:true, animatedBg:true, autoTrain:false, batchSize:'1000' });

    const tabs = [
        { id:'profile', label:'Profile', icon:'👤' },
        { id:'notifications', label:'Notifications', icon:'🔔' },
        { id:'preferences', label:'Preferences', icon:'⚙' },
        { id:'api', label:'API Keys', icon:'🔑' },
    ];

    const saveProfile = async () => {
        setSaving(true);
        try {
            await api('/auth/profile', { method:'PUT', body:JSON.stringify(profile) });
            addToast?.('Profile updated successfully!', 'success');
        } catch { addToast?.('Profile saved (demo)', 'info'); }
        setSaving(false);
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, is_read:true })));
        addToast?.('All notifications marked as read', 'info');
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;
    const notifIcons = { success:'✓', error:'✕', warning:'⚠', info:'ℹ' };
    const notifColors = { success:'text-emerald-400', error:'text-red-400', warning:'text-amber-400', info:'text-brand-cyan' };
    const notifBg = { success:'bg-emerald-500/10', error:'bg-red-500/10', warning:'bg-amber-500/10', info:'bg-cyan-500/10' };

    return h('div', { className:'space-y-6 fade-in' },
        h('h1', { className:'text-3xl font-bold' }, 'Settings'),
        h('p', { className:'text-slate-500 text-sm' }, 'Manage your account and preferences'),

        h('div', { className:'grid lg:grid-cols-4 gap-6' },
            // Sidebar tabs
            h('div', { className:'glass rounded-2xl p-4 space-y-1 lg:col-span-1' },
                tabs.map(t => h('button', {
                    key:t.id, onClick:() => setActiveTab(t.id),
                    className:`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab===t.id ? 'bg-brand-cyan/10 text-brand-cyan' : 'text-slate-400 hover:text-white hover:bg-white/[0.02]'}`
                }, h('span', null, t.icon), t.label,
                    t.id==='notifications' && unreadCount>0 && h('span', { className:'ml-auto badge badge-danger text-[9px]' }, unreadCount)
                ))
            ),

            // Content
            h('div', { className:'lg:col-span-3 space-y-6' },

                // ─── Profile Tab ───
                activeTab === 'profile' && h('div', { className:'space-y-6 fade-in' },
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'Profile Information'),
                        h('div', { className:'flex items-center gap-6 mb-8' },
                            h('div', { className:'w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold', style:{ background:'linear-gradient(135deg, #00f0ff, #a855f7)' } },
                                (user?.username||'U').charAt(0).toUpperCase()
                            ),
                            h('div', null,
                                h('h3', { className:'text-lg font-bold' }, user?.username),
                                h('p', { className:'text-sm text-slate-400' }, user?.email),
                                h('span', { className:'badge badge-info mt-2 inline-block' }, user?.role || 'viewer')
                            )
                        ),
                        h('div', { className:'grid md:grid-cols-2 gap-4' },
                            h('div', null,
                                h('label', { className:'text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1 block' }, 'Username'),
                                h('input', { type:'text', value:profile.username, onChange:e=>setProfile({...profile, username:e.target.value}), className:'input-field w-full px-4 py-3 rounded-xl' })
                            ),
                            h('div', null,
                                h('label', { className:'text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1 block' }, 'Email'),
                                h('input', { type:'email', value:profile.email, onChange:e=>setProfile({...profile, email:e.target.value}), className:'input-field w-full px-4 py-3 rounded-xl' })
                            )
                        ),
                        h('div', { className:'flex gap-3 mt-6' },
                            h('button', { onClick:saveProfile, disabled:saving, className:'btn-primary px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2' },
                                saving && h('div', { className:'spinner w-4 h-4' }),
                                saving ? 'Saving...' : 'Save Changes'
                            ),
                            h('button', { className:'btn-secondary px-6 py-3 rounded-xl text-xs' }, 'Cancel')
                        )
                    ),
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-4' }, 'Account Stats'),
                        h('div', { className:'grid grid-cols-2 md:grid-cols-4 gap-4' },
                            [['Member Since','May 2026'],['Predictions','1,284'],['Models Trained','12'],['Datasets','5']].map(([l,v]) =>
                                h('div', { key:l, className:'glass-subtle rounded-xl p-4 text-center' },
                                    h('div', { className:'text-lg font-bold text-white' }, v),
                                    h('div', { className:'text-[10px] text-slate-500 uppercase tracking-widest mt-1' }, l)
                                )
                            )
                        )
                    ),
                    h('div', { className:'glass rounded-2xl p-8 border border-red-500/10' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-red-400 mb-2' }, 'Danger Zone'),
                        h('p', { className:'text-sm text-slate-400 mb-4' }, 'Irreversible actions for your account.'),
                        h('div', { className:'flex gap-3' },
                            h('button', { onClick:onLogout, className:'btn-danger px-6 py-3 rounded-xl text-xs font-bold' }, 'Sign Out'),
                            h('button', { className:'btn-danger px-6 py-3 rounded-xl text-xs font-bold opacity-50 cursor-not-allowed' }, 'Delete Account')
                        )
                    )
                ),

                // ─── Notifications Tab ───
                activeTab === 'notifications' && h('div', { className:'space-y-4 fade-in' },
                    h('div', { className:'flex justify-between items-center' },
                        h('h3', { className:'text-sm font-bold' }, `Notifications (${unreadCount} unread)`),
                        h('button', { onClick:markAllRead, className:'btn-secondary px-4 py-2 rounded-lg text-xs' }, 'Mark all read')
                    ),
                    notifications.length === 0 ? h(EmptyState, { icon:'🔔', title:'No Notifications', description:'You\'re all caught up!' })
                    : notifications.map(n => h('div', { key:n.id, className:`glass rounded-xl p-5 flex items-start gap-4 transition-all ${n.is_read ? 'opacity-60' : ''} hover:opacity-100`, onClick:() => setNotifications(prev => prev.map(x => x.id===n.id ? {...x, is_read:true} : x)) },
                        h('div', { className:`w-10 h-10 rounded-xl flex items-center justify-center text-sm ${notifBg[n.type]}` },
                            h('span', { className:notifColors[n.type] }, notifIcons[n.type])
                        ),
                        h('div', { className:'flex-1 min-w-0' },
                            h('div', { className:'flex items-center gap-2' },
                                h('h4', { className:'text-sm font-semibold' }, n.title),
                                !n.is_read && h('div', { className:'w-2 h-2 rounded-full bg-brand-cyan' })
                            ),
                            h('p', { className:'text-xs text-slate-400 mt-0.5' }, n.message),
                            h('span', { className:'text-[10px] text-slate-600 mt-1 block' }, timeAgo(n.created_at))
                        )
                    ))
                ),

                // ─── Preferences Tab ───
                activeTab === 'preferences' && h('div', { className:'space-y-6 fade-in' },
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'Notification Preferences'),
                        h('div', { className:'space-y-5' },
                            h(Toggle, { label:'Email notifications', active:prefs.emailNotifs, onToggle:() => setPrefs({...prefs, emailNotifs:!prefs.emailNotifs}) }),
                            h(Toggle, { label:'Model training alerts', active:prefs.modelAlerts, onToggle:() => setPrefs({...prefs, modelAlerts:!prefs.modelAlerts}) }),
                            h(Toggle, { label:'Auto-retrain on drift', active:prefs.autoTrain, onToggle:() => setPrefs({...prefs, autoTrain:!prefs.autoTrain}) })
                        )
                    ),
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'Display'),
                        h('div', { className:'space-y-5' },
                            h(Toggle, { label:'Dark mode', active:prefs.darkMode, onToggle:() => setPrefs({...prefs, darkMode:!prefs.darkMode}) }),
                            h(Toggle, { label:'Animated background (Three.js)', active:prefs.animatedBg, onToggle:() => setPrefs({...prefs, animatedBg:!prefs.animatedBg}) })
                        )
                    ),
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'ML Pipeline'),
                        h('div', null,
                            h('label', { className:'text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1 block' }, 'Default Batch Size'),
                            h('input', { type:'number', value:prefs.batchSize, onChange:e=>setPrefs({...prefs, batchSize:e.target.value}), className:'input-field w-full max-w-xs px-4 py-3 rounded-xl' })
                        ),
                        h('button', { onClick:() => addToast?.('Preferences saved!', 'success'), className:'btn-primary px-6 py-3 rounded-xl text-xs font-bold mt-6' }, 'Save Preferences')
                    )
                ),

                // ─── API Keys Tab ───
                activeTab === 'api' && h('div', { className:'space-y-6 fade-in' },
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'API Access'),
                        h('div', { className:'space-y-4' },
                            h('div', null,
                                h('label', { className:'text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1 block' }, 'API Endpoint'),
                                h('div', { className:'input-field px-4 py-3 rounded-xl font-mono text-xs text-brand-cyan select-all' }, 'http://localhost:5000/api')
                            ),
                            h('div', null,
                                h('label', { className:'text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1 block' }, 'Bearer Token'),
                                h('div', { className:'input-field px-4 py-3 rounded-xl font-mono text-xs text-slate-400 flex items-center justify-between' },
                                    h('span', null, '••••••••••••••••••••••••'),
                                    h('button', { onClick:() => { navigator.clipboard?.writeText(localStorage.getItem('token')||'demo-token'); addToast?.('Token copied!', 'success'); }, className:'text-brand-cyan text-xs hover:underline ml-3' }, 'Copy')
                                )
                            )
                        )
                    ),
                    h('div', { className:'glass rounded-2xl p-8' },
                        h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'Quick Examples'),
                        h('div', { className:'space-y-4' },
                            h('div', null,
                                h('p', { className:'text-xs text-slate-400 mb-2' }, 'Single Prediction'),
                                h('pre', { className:'input-field p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre' },
`curl -X POST http://localhost:5000/api/predictions/predict \\
  -H "Authorization: Bearer <token>" \\
  -H "Content-Type: application/json" \\
  -d '{"age":35,"tenure_months":12,"monthly_charges":65}'`)
                            ),
                            h('div', null,
                                h('p', { className:'text-xs text-slate-400 mb-2' }, 'Health Check'),
                                h('pre', { className:'input-field p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre' },
`curl http://localhost:5000/api/health`)
                            )
                        )
                    )
                )
            )
        )
    );
}
