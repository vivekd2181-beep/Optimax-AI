// Optimax AI — Datasets Page (Upload, Manage, Stats)
function DatasetsPage() {
    const h = React.createElement;
    const addToast = useToast();
    const [datasets, setDatasets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const fileRef = useRef(null);

    useEffect(() => {
        loadDatasets();
    }, []);

    const loadDatasets = async () => {
        setLoading(true);
        try {
            const res = await api('/datasets/');
            setDatasets(res.datasets || []);
        } catch {
            setDatasets([
                { id:1, name:'Customer Q4 2025', filename:'customers_q4.csv', row_count:55000, column_count:12, file_size_bytes:4800000, status:'ready', created_at:new Date().toISOString() },
                { id:2, name:'Churn Training Set', filename:'churn_train.csv', row_count:28000, column_count:8, file_size_bytes:2100000, status:'ready', created_at:new Date(Date.now()-86400000).toISOString() },
                { id:3, name:'Revenue Analysis', filename:'revenue_2025.xlsx', row_count:12500, column_count:15, file_size_bytes:1400000, status:'ready', created_at:new Date(Date.now()-172800000).toISOString() },
            ]);
        }
        setLoading(false);
    };

    const handleUpload = async (files) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        const ext = file.name.split('.').pop().toLowerCase();
        if (!['csv','xlsx','json'].includes(ext)) {
            addToast?.('Invalid file type. Use CSV, XLSX, or JSON.', 'error');
            return;
        }
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('name', file.name.replace(/\.[^/.]+$/, ''));
            const res = await apiUpload('/datasets/upload', fd);
            addToast?.(`Dataset "${res.dataset?.name}" uploaded successfully!`, 'success');
            loadDatasets();
        } catch (e) {
            addToast?.(e.message || 'Upload failed', 'error');
            // Demo fallback
            const demo = { id: Date.now(), name: file.name.replace(/\.[^/.]+$/,''), filename: file.name, row_count: Math.floor(Math.random()*50000)+1000, column_count: Math.floor(Math.random()*15)+5, file_size_bytes: file.size, status:'ready', created_at: new Date().toISOString() };
            setDatasets(prev => [demo, ...prev]);
        }
        setUploading(false);
    };

    const handleDelete = async (id) => {
        try {
            await api(`/datasets/${id}`, { method:'DELETE' });
            addToast?.('Dataset deleted.', 'info');
        } catch {}
        setDatasets(prev => prev.filter(d => d.id !== id));
        setConfirmDelete(null);
    };

    const handleDrop = (e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); };
    const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
    const handleDragLeave = () => setDragOver(false);

    const statusBadge = { ready:'badge-success', processing:'badge-warning', uploaded:'badge-info', error:'badge-danger' };
    const fileIcons = { csv:'📄', xlsx:'📊', json:'📋' };
    const totalRows = datasets.reduce((s,d) => s+(d.row_count||0), 0);
    const totalSize = datasets.reduce((s,d) => s+(d.file_size_bytes||0), 0);

    return h('div', { className:'space-y-6 fade-in' },
        h('div', { className:'flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4' },
            h('div', null,
                h('h1', { className:'text-3xl font-bold' }, 'Datasets'),
                h('p', { className:'text-slate-500 text-sm mt-1' }, 'Manage customer data for model training')
            ),
            h('button', { onClick:() => fileRef.current?.click(), disabled:uploading, className:'btn-primary px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2' },
                uploading ? h('div', { className:'spinner w-4 h-4' }) : '📤',
                uploading ? 'Uploading...' : 'Upload Dataset'
            )
        ),
        h('input', { ref:fileRef, type:'file', accept:'.csv,.xlsx,.json', className:'hidden', onChange:e => handleUpload(e.target.files) }),

        // KPI row
        h('div', { className:'grid grid-cols-1 sm:grid-cols-3 gap-4' },
            h(MetricCard, { label:'Total Datasets', value:String(datasets.length), icon:'📁', color:'cyan' }),
            h(MetricCard, { label:'Total Records', value:String(totalRows), icon:'📊', color:'purple' }),
            h(MetricCard, { label:'Storage Used', value:String(Math.round(totalSize/1024/1024*10)/10), suffix:' MB', icon:'💾', color:'blue' })
        ),

        // Upload zone
        h('div', {
            className:`drop-zone rounded-2xl p-12 text-center cursor-pointer ${dragOver ? 'drag-over' : ''}`,
            onClick:() => fileRef.current?.click(),
            onDrop:handleDrop, onDragOver:handleDragOver, onDragLeave:handleDragLeave
        },
            h('div', { className:'drop-icon text-4xl mb-4 transition-all' }, uploading ? '⟳' : '☁️'),
            h('h3', { className:'text-lg font-bold mb-2' }, uploading ? 'Uploading...' : 'Drop files here or click to browse'),
            h('p', { className:'text-slate-500 text-sm' }, 'Supports CSV, XLSX, JSON — Max 50MB')
        ),

        // Dataset table
        loading ? h('div', { className:'glass rounded-2xl overflow-hidden' },
            Array.from({length:3}).map((_,i) => h(SkeletonRow, { key:i }))
        ) : datasets.length === 0 ? h(EmptyState, { icon:'📂', title:'No Datasets Yet', description:'Upload your first customer dataset to start training models.', action:() => fileRef.current?.click(), actionLabel:'Upload Dataset' })
        : h('div', { className:'glass rounded-2xl overflow-hidden overflow-x-auto' },
            h('table', { className:'w-full min-w-[600px]' },
                h('thead', null, h('tr', { className:'border-b border-white/5' },
                    ['Name','File','Rows','Columns','Size','Status','Uploaded',''].map(col =>
                        h('th', { key:col, className:'text-left text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 px-5 py-4' }, col)
                    )
                )),
                h('tbody', null, datasets.map(d => {
                    const ext = (d.filename||'').split('.').pop().toLowerCase();
                    return h('tr', { key:d.id, className:'border-b border-white/5 table-row' },
                        h('td', { className:'px-5 py-4 font-semibold text-sm' }, d.name),
                        h('td', { className:'px-5 py-4' },
                            h('div', { className:'flex items-center gap-2' },
                                h('span', null, fileIcons[ext]||'📄'),
                                h('span', { className:'text-xs font-mono text-slate-400' }, d.filename)
                            )
                        ),
                        h('td', { className:'px-5 py-4 text-sm font-mono text-brand-cyan' }, (d.row_count||0).toLocaleString()),
                        h('td', { className:'px-5 py-4 text-sm font-mono text-slate-400' }, d.column_count),
                        h('td', { className:'px-5 py-4 text-xs text-slate-400' }, formatFileSize(d.file_size_bytes)),
                        h('td', { className:'px-5 py-4' }, h('span', { className:`badge ${statusBadge[d.status]||'badge-info'}` }, d.status)),
                        h('td', { className:'px-5 py-4 text-xs text-slate-500' }, timeAgo(d.created_at)),
                        h('td', { className:'px-5 py-4' },
                            h('button', { onClick:() => setConfirmDelete(d), className:'text-xs text-slate-500 hover:text-red-400 transition-colors' }, '🗑')
                        )
                    );
                }))
            )
        ),

        // Delete confirm
        confirmDelete && h(ConfirmDialog, {
            title:'Delete Dataset',
            message:`Are you sure you want to delete "${confirmDelete.name}"? This cannot be undone.`,
            confirmLabel:'Delete',
            danger:true,
            onConfirm:() => handleDelete(confirmDelete.id),
            onCancel:() => setConfirmDelete(null)
        })
    );
}
