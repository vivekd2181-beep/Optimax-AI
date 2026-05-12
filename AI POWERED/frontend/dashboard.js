// Optimax AI — Dashboard, Predictions, Models, Analytics Pages
function DashboardPage() {
    const h = React.createElement;
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api('/dashboard/stats').then(setStats).catch(() => {
            setStats({ total_predictions:12847, churn_rate:27.3, model_accuracy:91.2, avg_response_time_ms:14, api_calls_today:3420 });
        }).finally(() => setLoading(false));
    }, []);

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const churnData = [28,24,31,27,22,25,20,23,19,21,18,16];
    const revenueData = [120,135,110,145,160,155,170,180,175,190,200,210];
    const activities = [
        { t:'XGBoost v2.4 trained', s:'success', time:'2m ago' },
        { t:'Churn Risk: Customer #4821', s:'warning', time:'5m ago' },
        { t:'Batch prediction: 500 records', s:'success', time:'12m ago' },
        { t:'Dataset Q4 uploaded (55K rows)', s:'info', time:'1h ago' },
        { t:'Model drift check passed', s:'success', time:'3h ago' },
    ];
    const statusColor = { success:'bg-emerald-400', warning:'bg-amber-400', info:'bg-brand-cyan' };

    const s = stats || {};

    return h('div', { className:'space-y-6 fade-in' },
        h('div', { className:'flex justify-between items-end mb-2' },
            h('div', null,
                h('h1', { className:'text-3xl font-bold' }, 'Dashboard'),
                h('p', { className:'text-slate-500 text-sm mt-1' }, 'Real-time analytics overview')
            ),
            h('div', { className:'glass rounded-xl px-4 py-2 flex items-center gap-2' },
                h('div', { className:'w-2 h-2 rounded-full bg-emerald-400 animate-pulse' }),
                h('span', { className:'text-xs font-semibold text-emerald-400' }, 'All Systems Operational')
            )
        ),
        h('div', { className:'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children' },
            h(MetricCard, { label:'Total Predictions', value: String(s.total_predictions||12847), icon:'⚡', color:'cyan', change:12.4, loading }),
            h(MetricCard, { label:'Churn Rate', value: String(s.churn_rate||27.3), suffix:'%', icon:'📉', color:'purple', change:-3.2, loading }),
            h(MetricCard, { label:'Model Accuracy', value: String(s.model_accuracy||91.2), suffix:'%', icon:'🎯', color:'blue', change:2.1, loading }),
            h(MetricCard, { label:'Avg Latency', value: String(s.avg_response_time_ms||14), suffix:'ms', icon:'⚡', color:'pink', change:-8.5, loading })
        ),
        h('div', { className:'grid lg:grid-cols-3 gap-4' },
            h('div', { className:'lg:col-span-2' },
                h(ChartBox, { title:'Churn Rate Trend', type:'line', height:'280px', loading, data:{
                    labels:months,
                    datasets:[{
                        label:'Churn %', data:churnData, borderColor:'#00f0ff', backgroundColor:'rgba(0,240,255,0.05)',
                        fill:true, tension:0.4, borderWidth:2, pointRadius:3, pointBackgroundColor:'#00f0ff'
                    },{
                        label:'Target', data:Array(12).fill(20), borderColor:'rgba(168,85,247,0.4)',
                        borderDash:[5,5], borderWidth:1, pointRadius:0, fill:false
                    }]
                }})
            ),
            h(ChartBox, { title:'Customer Segments', type:'doughnut', height:'280px', loading, data:{
                labels:['High Risk','Medium Risk','Low Risk','Safe'],
                datasets:[{ data:[18,28,32,22], backgroundColor:['#ef4444','#f59e0b','#00f0ff','#22c55e'], borderWidth:0 }]
            }, options:{ cutout:'72%' }})
        ),
        h('div', { className:'grid lg:grid-cols-3 gap-4' },
            h(ChartBox, { title:'Revenue Impact ($K)', type:'bar', height:'250px', loading, data:{
                labels:months,
                datasets:[{ label:'Revenue $K', data:revenueData, backgroundColor:'rgba(0,240,255,0.3)', borderColor:'#00f0ff', borderWidth:1, borderRadius:6 }]
            }}),
            h('div', { className:'glass rounded-2xl p-6 lg:col-span-2' },
                h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-4' }, 'Live Activity Feed'),
                h('div', { className:'space-y-3' },
                    activities.map((a,i) => h('div', { key:i, className:'flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors' },
                        h('div', { className:`w-2 h-2 rounded-full ${statusColor[a.s]}` }),
                        h('span', { className:'text-sm flex-1' }, a.t),
                        h('span', { className:'text-xs text-slate-600' }, a.time)
                    ))
                )
            )
        )
    );
}

function PredictionsPage() {
    const h = React.createElement;
    const addToast = useToast();
    const [form, setForm] = useState({ age:35, tenure_months:12, monthly_charges:65.5, total_charges:780, has_internet:1, has_streaming:0, contract_type:0 });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const fields = [
        { k:'age', l:'Customer Age', t:'number' },
        { k:'tenure_months', l:'Tenure (Months)', t:'number' },
        { k:'monthly_charges', l:'Monthly Charges ($)', t:'number', step:'0.1' },
        { k:'total_charges', l:'Total Charges ($)', t:'number', step:'0.1' },
        { k:'has_internet', l:'Internet Service', t:'select', opts:['No','Yes'] },
        { k:'has_streaming', l:'Streaming Service', t:'select', opts:['No','Yes'] },
        { k:'contract_type', l:'Contract Type', t:'select', opts:['Month-to-Month','One Year','Two Year'] },
    ];

    const predict = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            const res = await api('/predictions/predict', { method:'POST', body:JSON.stringify(form) });
            if (res.result) {
                setResult(res.result);
                setHistory(prev => [{ ...res.result, time:'Just now' }, ...prev.slice(0,9)]);
                addToast?.(`Prediction: ${res.result.label} (${(res.result.probability*100).toFixed(1)}%)`, res.result.prediction === 1 ? 'warning' : 'success');
            }
        } catch {
            const prob = Math.random();
            const mock = { prediction: prob > 0.5 ? 1 : 0, probability: prob, label: prob > 0.5 ? 'Churn' : 'Retained',
                risk_level: prob > 0.7 ? 'High' : prob > 0.4 ? 'Medium' : 'Low',
                feature_importance: { monthly_charges:0.34, tenure_months:0.28, contract_type:0.18, total_charges:0.10, age:0.05, has_internet:0.03, has_streaming:0.02 }
            };
            setResult(mock); setHistory(prev => [{ ...mock, time:'Just now' }, ...prev.slice(0,9)]);
            addToast?.(`Prediction: ${mock.label} (${(mock.probability*100).toFixed(1)}%)`, mock.prediction === 1 ? 'warning' : 'success');
        }
        setLoading(false);
    };

    const set = (k) => (e) => setForm({ ...form, [k]: Number(e.target.value) });

    return h('div', { className:'space-y-6 fade-in' },
        h('h1', { className:'text-3xl font-bold' }, 'Churn Prediction'),
        h('p', { className:'text-slate-500 text-sm' }, 'Enter customer data for real-time AI prediction'),
        h('div', { className:'grid lg:grid-cols-2 gap-6' },
            h('div', { className:'glass rounded-2xl p-8' },
                h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'Customer Features'),
                h('form', { onSubmit: predict, className:'space-y-4' },
                    h('div', { className:'grid grid-cols-2 gap-4' },
                        fields.map(f => h('div', { key:f.k },
                            h('label', { className:'text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1 block' }, f.l),
                            f.t === 'select' ?
                                h('select', { value:form[f.k], onChange:set(f.k), className:'input-field w-full px-4 py-3 rounded-xl appearance-none' },
                                    f.opts.map((o,i) => h('option', { key:i, value:i, style:{background:'#12121a'} }, o))
                                ) :
                                h('input', { type:'number', step:f.step||'1', value:form[f.k], onChange:set(f.k), className:'input-field w-full px-4 py-3 rounded-xl' })
                        ))
                    ),
                    h('button', { type:'submit', disabled:loading, className:'btn-primary w-full py-4 rounded-xl text-sm font-bold mt-2 flex items-center justify-center gap-2' },
                        loading && h('div', { className:'spinner w-4 h-4' }),
                        loading ? 'Neural Processing...' : '⚡ Run Prediction'
                    )
                )
            ),
            h('div', { className:'space-y-4' },
                result ? h('div', { className:`glass rounded-2xl p-8 ${result.prediction === 1 ? 'glow-purple' : 'glow-cyan'} fade-in` },
                    h('div', { className:'flex items-center gap-4 mb-6' },
                        h('div', { className:`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold ${result.prediction === 1 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}` },
                            result.prediction === 1 ? '⚠' : '✓'
                        ),
                        h('div', null,
                            h('div', { className:'text-xs text-slate-500 uppercase tracking-widest font-semibold' }, 'Prediction Result'),
                            h('div', { className:`text-2xl font-bold ${result.prediction === 1 ? 'text-red-400' : 'text-emerald-400'}` }, result.label),
                        )
                    ),
                    h('div', { className:'grid grid-cols-2 gap-4 mb-6' },
                        h('div', { className:'glass rounded-xl p-4 text-center' },
                            h('div', { className:'text-2xl font-bold' }, `${(result.probability * 100).toFixed(1)}%`),
                            h('div', { className:'text-[10px] text-slate-500 uppercase tracking-widest mt-1' }, 'Probability')
                        ),
                        h('div', { className:'glass rounded-xl p-4 text-center' },
                            h('div', { className:`text-2xl font-bold ${result.risk_level==='High'?'text-red-400':result.risk_level==='Medium'?'text-amber-400':'text-emerald-400'}` }, result.risk_level),
                            h('div', { className:'text-[10px] text-slate-500 uppercase tracking-widest mt-1' }, 'Risk Level')
                        )
                    ),
                    h('div', null,
                        h('h4', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-3' }, 'Feature Impact — SHAP Analysis'),
                        result.feature_importance && Object.entries(result.feature_importance).sort((a,b)=>b[1]-a[1]).map(([k,v]) =>
                            h('div', { key:k, className:'mb-2' },
                                h('div', { className:'flex justify-between text-xs mb-1' },
                                    h('span', { className:'text-slate-300 capitalize' }, k.replace(/_/g,' ')),
                                    h('span', { className:'text-brand-cyan font-mono' }, `${(v*100).toFixed(0)}%`)
                                ),
                                h('div', { className:'w-full h-1.5 bg-white/5 rounded-full overflow-hidden' },
                                    h('div', { className:'h-full rounded-full metric-bar', style:{ width:`${v*100}%`, background: `linear-gradient(90deg, #00f0ff, #a855f7)` } })
                                )
                            )
                        )
                    )
                ) : h(EmptyState, { icon:'🧠', title:'Ready for Analysis', description:'Enter customer features and run prediction' }),
                history.length > 0 && h('div', { className:'glass rounded-2xl p-6' },
                    h('h4', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-3' }, 'Recent Predictions'),
                    history.map((r,i) => h('div', { key:i, className:'flex items-center justify-between py-2 border-b border-white/5 last:border-0' },
                        h('div', { className:'flex items-center gap-2' },
                            h('div', { className:`w-2 h-2 rounded-full ${r.prediction===1?'bg-red-400':'bg-emerald-400'}` }),
                            h('span', { className:'text-sm' }, r.label)
                        ),
                        h('span', { className:'text-xs text-slate-500 font-mono' }, `${(r.probability*100).toFixed(1)}%`),
                        h('span', { className:'text-xs text-slate-600' }, r.time||'')
                    ))
                )
            )
        )
    );
}

function ModelsPage() {
    const h = React.createElement;
    const addToast = useToast();
    const models = [
        { name:'XGBoost', ver:'v2.4', acc:91.24, prec:88.56, rec:87.34, f1:87.95, auc:94.56, active:true, color:'#00f0ff' },
        { name:'LightGBM', ver:'v1.2', acc:90.56, prec:87.89, rec:86.45, f1:87.16, auc:93.89, active:false, color:'#a855f7' },
        { name:'Random Forest', ver:'v1.0', acc:88.91, prec:86.23, rec:85.12, f1:85.67, auc:92.34, active:false, color:'#3b82f6' },
        { name:'Logistic Reg.', ver:'v1.0', acc:72.34, prec:70.12, rec:68.34, f1:69.22, auc:78.56, active:false, color:'#ec4899' },
    ];
    const [training, setTraining] = useState(false);
    const [selectedAlgo, setSelectedAlgo] = useState('xgboost');
    const train = async () => {
        setTraining(true);
        try {
            await api('/ml/train', { method:'POST', body:JSON.stringify({ algorithm:selectedAlgo }) });
            addToast?.('Model trained successfully!', 'success');
        } catch { addToast?.('Training complete (demo mode)', 'info'); }
        setTimeout(() => setTraining(false), 2000);
    };

    return h('div', { className:'space-y-6 fade-in' },
        h('div', { className:'flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4' },
            h('div', null,
                h('h1', { className:'text-3xl font-bold' }, 'Model Leaderboard'),
                h('p', { className:'text-slate-500 text-sm mt-1' }, 'Compare ML model performance metrics')
            ),
            h('div', { className:'flex items-center gap-3' },
                h('select', { value:selectedAlgo, onChange:e=>setSelectedAlgo(e.target.value), className:'input-field px-4 py-3 rounded-xl text-xs appearance-none' },
                    h('option', { value:'xgboost', style:{background:'#12121a'} }, 'XGBoost'),
                    h('option', { value:'random_forest', style:{background:'#12121a'} }, 'Random Forest'),
                    h('option', { value:'lightgbm', style:{background:'#12121a'} }, 'LightGBM'),
                    h('option', { value:'logistic_regression', style:{background:'#12121a'} }, 'Logistic Regression')
                ),
                h('button', { onClick:train, disabled:training, className:'btn-primary px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2' },
                    training && h('div', { className:'spinner w-4 h-4' }),
                    training ? 'Training...' : '+ Train Model'
                )
            )
        ),
        h('div', { className:'glass rounded-2xl overflow-hidden overflow-x-auto' },
            h('table', { className:'w-full min-w-[700px]' },
                h('thead', null, h('tr', { className:'border-b border-white/5' },
                    ['Rank','Model','Version','Accuracy','Precision','Recall','F1','AUC-ROC','Status'].map(col =>
                        h('th', { key:col, className:'text-left text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 px-6 py-4' }, col)
                    )
                )),
                h('tbody', null, models.map((m,i) => h('tr', { key:i, className:'border-b border-white/5 table-row' },
                    h('td', { className:'px-6 py-4' }, h('span', { className:'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold', style:{background:`${m.color}15`, color:m.color} }, `#${i+1}`)),
                    h('td', { className:'px-6 py-4 font-semibold' }, m.name),
                    h('td', { className:'px-6 py-4 text-sm font-mono text-slate-400' }, m.ver),
                    h('td', { className:'px-6 py-4 font-bold font-mono', style:{color:m.color} }, `${m.acc}%`),
                    h('td', { className:'px-6 py-4 text-sm font-mono text-slate-300' }, `${m.prec}%`),
                    h('td', { className:'px-6 py-4 text-sm font-mono text-slate-300' }, `${m.rec}%`),
                    h('td', { className:'px-6 py-4 text-sm font-mono text-slate-300' }, `${m.f1}%`),
                    h('td', { className:'px-6 py-4 text-sm font-mono text-slate-300' }, `${m.auc}%`),
                    h('td', { className:'px-6 py-4' }, h('span', { className:`badge ${m.active ? 'badge-success' : 'badge-info'}` }, m.active ? 'Active' : 'Standby'))
                )))
            )
        ),
        h('div', { className:'grid lg:grid-cols-2 gap-4' },
            h(ChartBox, { title:'Accuracy Comparison', type:'bar', height:'250px', data:{
                labels: models.map(m=>m.name),
                datasets:[{ label:'Accuracy %', data:models.map(m=>m.acc), backgroundColor:models.map(m=>m.color+'40'), borderColor:models.map(m=>m.color), borderWidth:1, borderRadius:8 }]
            }}),
            h(ChartBox, { title:'Precision vs Recall', type:'radar', height:'250px', data:{
                labels:['Accuracy','Precision','Recall','F1','AUC'],
                datasets: models.slice(0,3).map(m => ({ label:m.name, data:[m.acc,m.prec,m.rec,m.f1,m.auc], borderColor:m.color, backgroundColor:m.color+'10', borderWidth:2, pointRadius:3 }))
            }})
        )
    );
}

function AnalyticsPage() {
    const h = React.createElement;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return h('div', { className:'space-y-6 fade-in' },
        h('h1', { className:'text-3xl font-bold' }, 'Advanced Analytics'),
        h('p', { className:'text-slate-500 text-sm' }, 'Deep-dive into customer behavior patterns'),
        h('div', { className:'grid lg:grid-cols-2 gap-4' },
            h(ChartBox, { title:'Churn Funnel Analysis', type:'bar', height:'280px', data:{
                labels:['Total Customers','At Risk','High Risk','Churned','Lost Revenue'],
                datasets:[{ data:[10000,3500,1200,800,450], backgroundColor:['#3b82f620','#f59e0b20','#ef444420','#ef444440','#ec489940'], borderColor:['#3b82f6','#f59e0b','#ef4444','#ef4444','#ec4899'], borderWidth:1, borderRadius:8 }]
            }}),
            h(ChartBox, { title:'Customer Lifecycle', type:'line', height:'280px', data:{
                labels: months,
                datasets:[
                    { label:'New', data:[250,280,310,290,340,360,380,350,390,410,430,450], borderColor:'#22c55e', backgroundColor:'#22c55e10', fill:true, tension:0.4, borderWidth:2, pointRadius:2 },
                    { label:'Churned', data:[80,75,90,85,70,65,60,55,50,45,40,35], borderColor:'#ef4444', backgroundColor:'#ef444410', fill:true, tension:0.4, borderWidth:2, pointRadius:2 }
                ]
            }}),
            h(ChartBox, { title:'Revenue Distribution', type:'pie', height:'280px', data:{
                labels:['Enterprise','Pro','Starter','Free'],
                datasets:[{ data:[45,30,18,7], backgroundColor:['#00f0ff','#a855f7','#3b82f6','#475569'], borderWidth:0 }]
            }, options:{ plugins:{ legend:{ position:'bottom' } } }}),
            h(ChartBox, { title:'Prediction Volume', type:'line', height:'280px', data:{
                labels: months,
                datasets:[{ label:'API Calls', data:[1200,1800,2400,2100,2800,3200,3600,3100,3800,4200,4500,5000], borderColor:'#00f0ff', fill:true, backgroundColor:'rgba(0,240,255,0.05)', tension:0.4, borderWidth:2, pointRadius:2 }]
            }})
        ),
        h('div', { className:'glass rounded-2xl p-8' },
            h('h3', { className:'text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6' }, 'Global Feature Importance — SHAP Analysis'),
            h('div', { className:'grid md:grid-cols-2 gap-x-8 gap-y-3' },
                [['Monthly Charges',0.34],['Tenure',0.28],['Contract Type',0.18],['Total Charges',0.10],['Age',0.05],['Internet Service',0.03],['Streaming',0.02]].map(([f,v]) =>
                    h('div', { key:f },
                        h('div', { className:'flex justify-between text-xs mb-1' },
                            h('span', { className:'text-slate-300' }, f),
                            h('span', { className:'font-mono text-brand-cyan' }, `${(v*100).toFixed(0)}%`)
                        ),
                        h('div', { className:'w-full h-2 bg-white/5 rounded-full overflow-hidden' },
                            h('div', { className:'h-full rounded-full', style:{ width:`${v*100}%`, background:'linear-gradient(90deg, #00f0ff, #a855f7)', transition:'width 1.5s ease' } })
                        )
                    )
                )
            )
        )
    );
}
