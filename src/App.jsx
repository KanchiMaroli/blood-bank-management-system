import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertCircle, ArrowDownToLine, ArrowUpRight, Droplet, HeartPulse,
  LayoutDashboard, Users, HandHeart, Package, Building2, UserRound, ClipboardList,
  Syringe, ChartNoAxesCombined, Plus, Search, RefreshCw, Menu, X, Pencil, Trash2,
  CheckCircle2, Clock3, AlertTriangle, ChevronRight, Wifi, WifiOff
} from "lucide-react";
import { api, API_BASE } from "./api";

const NAV = [
  ["Dashboard", LayoutDashboard], ["Donors", Users], ["Donations", HandHeart],
  ["Blood Stock", Package], ["Hospitals", Building2], ["Recipients", UserRound],
  ["Blood Requests", ClipboardList], ["Blood Issues", Syringe], ["Reports", ChartNoAxesCombined],
];
const REPORTS = [
  ["Donations by donor", "/api/reports/donations-by-donor"],
  ["Stock by blood group", "/api/reports/stock-by-group"],
  ["Donors without donations", "/api/reports/donors-without-donations"],
  ["Above-average donations", "/api/reports/above-average-donations"],
  ["Hospital request counts", "/api/reports/hospital-request-counts"],
  ["Request fulfillment", "/api/reports/request-fulfillment"],
  ["Pending requests", "/api/reports/pending-requests"],
  ["Expiring stock (30 days)", "/api/reports/expiring-stock"],
  ["Fulfilled requests", "/api/reports/fulfilled-requests"],
];
const STATUSES = ["Pending", "Approved", "Rejected", "Partially Fulfilled", "Fulfilled", "Cancelled"];
const RESOURCES = {
  Donors: {
    path: "/api/donors", id: "donor_id", fields: [
      ["donor_name","Donor name","text",true],["age","Age","number",true],
      ["gender","Gender","select",true,["Male","Female","Other"]],
      ["blood_group_id","Blood group","bloodGroup",true],
      ["phone_number","Phone number","tel",true],["address","Address","textarea",true]
    ]
  },
  Donations: { path:"/api/donations", fields:[
    ["donor_id","Donor","donor",true],["blood_group_id","Blood group","bloodGroup",true],
    ["quantity_ml","Quantity (ml)","number",true]
  ]},
  "Blood Stock": { path:"/api/blood-stock", fields:[
    ["donation_id","Donation","donation",true],["blood_group_id","Blood group","bloodGroup",true],
    ["available_quantity_ml","Available quantity (ml)","number",true],["expiry_date","Expiry date","date",true]
  ]},
  Hospitals: { path:"/api/hospitals", fields:[
    ["hospital_name","Hospital name","text",true],["phone_number","Phone number","tel",true],["address","Address","textarea",true]
  ]},
  Recipients: { path:"/api/recipients", fields:[
    ["recipient_name","Recipient name","text",true],["age","Age","number",true],
    ["gender","Gender","select",true,["Male","Female","Other"]],["phone_number","Phone number","tel",false]
  ]},
  "Blood Requests": { path:"/api/blood-requests", fields:[
    ["hospital_id","Hospital","hospital",true],["recipient_id","Recipient","recipient",true],
    ["blood_group_id","Blood group","bloodGroup",true],["requested_quantity_ml","Requested quantity (ml)","number",true]
  ]},
  "Blood Issues": { path:"/api/blood-issues", fields:[
    ["request_id","Blood request","request",true],["stock_id","Stock batch","stock",true],
    ["issued_quantity_ml","Issued quantity (ml)","number",true]
  ]},
};
const LIST_ENDPOINTS = {
  Donors:"/api/donors", Donations:"/api/donations", "Blood Stock":"/api/blood-stock",
  Hospitals:"/api/hospitals", Recipients:"/api/recipients",
  "Blood Requests":"/api/blood-requests", "Blood Issues":"/api/blood-issues"
};
const LABELS = {
  donor_id:"Donor ID", donor_name:"Donor", age:"Age", gender:"Gender", phone_number:"Phone",
  address:"Address", blood_group_id:"Blood group ID", blood_group:"Blood group", donation_id:"Donation ID",
  donation_date:"Donation date", quantity_ml:"Quantity (ml)", hospital_id:"Hospital ID",
  hospital_name:"Hospital", recipient_id:"Recipient ID", recipient_name:"Recipient",
  stock_id:"Stock ID", available_quantity_ml:"Available (ml)", storage_date:"Storage date",
  expiry_date:"Expiry date", request_id:"Request ID", requested_quantity_ml:"Requested (ml)",
  request_date:"Request date", request_status:"Status", issue_id:"Issue ID",
  issued_quantity_ml:"Issued (ml)", issue_date:"Issue date", total_donated:"Total donated (ml)",
  total_stock:"Total stock (ml)", total_requests:"Total requests", issued_quantity:"Issued (ml)"
};
const titleCase = s => LABELS[s] || s.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());
const fmt = v => v == null || v === "" ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v);

function App() {
  const [page,setPage] = useState("Dashboard");
  const [mobileOpen,setMobileOpen] = useState(false);
  const [toast,setToast] = useState(null);
  const [online,setOnline] = useState(null);
  const [refreshKey,setRefreshKey] = useState(0);
  const notify = (message,type="success") => { setToast({message,type}); window.setTimeout(()=>setToast(null),4200); };
  const refresh = () => setRefreshKey(v=>v+1);
  const navigate = p => {setPage(p);setMobileOpen(false);};

  useEffect(()=>{api("/api/health").then(()=>setOnline(true)).catch(()=>setOnline(false));},[refreshKey]);

  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Close menu"/>}
    <aside className={`sidebar ${mobileOpen?"open":""}`}>
      <div className="brand"><div className="brand-mark"><Droplet size={24}/></div><div><strong>LifeLine</strong><span>Blood Bank System</span></div><button className="close-nav" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{NAV.map(([name,Icon])=><button key={name} className={`nav-link ${page===name?"active":""}`} onClick={()=>navigate(name)}><Icon size={18}/><span>{name}</span>{page===name&&<ChevronRight size={15} className="nav-arrow"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="api-state"><span className={`state-dot ${online===true?"good":online===false?"bad":""}`}/><div><b>API connection</b><small>{online===true?"Connected":online===false?"Unavailable":"Checking…"}</small></div></div><small className="api-url">{API_BASE}</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="menu-toggle" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><span className={`connection ${online===true?"connected":online===false?"disconnected":""}`}>{online===true?<Wifi size={15}/>:<WifiOff size={15}/>} {online===true?"Live API":online===false?"API offline":"Connecting"}</span><button className="icon-button" onClick={refresh} title="Refresh data"><RefreshCw size={17}/></button><div className="avatar">BB</div></div></header>
      <div className="content">
        {page==="Dashboard" ? <Dashboard key={refreshKey} go={navigate}/> :
          page==="Reports" ? <Reports key={refreshKey} notify={notify}/> :
          <ResourcePage key={page+refreshKey} name={page} notify={notify} refresh={refresh}/>}
      </div>
      <footer>Blood Bank Management <span>·</span> Connected to existing Flask API</footer>
    </main>
    {toast&&<div className={`toast ${toast.type}`}><CheckCircle2 size={18}/>{toast.message}</div>}
  </div>;
}

function PageHeading({eyebrow,title,description,action}) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function useLoad(path) {
  const [data,setData]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const load=useCallback(()=>{setLoading(true);api(path).then(d=>{setData(Array.isArray(d)?d:[]);setError("");}).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[path]);
  useEffect(()=>{load();},[load]);
  return {data,loading,error,reload:load};
}
function Metric({label,value,detail,Icon,tone="red"}) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={19}/></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></div>;
}
function Dashboard({go}) {
  const [reports,setReports]=useState({});
  const [loading,setLoading]=useState(true);
  useEffect(()=>{Promise.all(REPORTS.map(async([label,path])=>[label,await api(path).catch(()=>[])]))
    .then(entries=>setReports(Object.fromEntries(entries))).finally(()=>setLoading(false));},[]);
  const stock=reports["Stock by blood group"]||[];
  const donors=reports["Donations by donor"]||[];
  const pending=reports["Pending requests"]||[];
  const expiring=reports["Expiring stock (30 days)"]||[];
  const fulfilled=reports["Fulfilled requests"]||[];
  const hospital=reports["Hospital request counts"]||[];
  const totalStock=stock.reduce((n,r)=>n+Number(r.total_stock||0),0);
  const totalDonated=donors.reduce((n,r)=>n+Number(r.total_donated||0),0);
  return <>
    <PageHeading eyebrow="OVERVIEW" title="Dashboard" description="A live overview of blood donations, inventory and requests." action={<button className="btn btn-secondary" onClick={()=>window.location.reload()}><RefreshCw size={16}/> Refresh overview</button>}/>
    <div className="welcome-strip"><div className="welcome-icon"><HeartPulse size={23}/></div><div><b>Every donation makes a difference.</b><span>Monitor the blood bank's activity and keep essential supplies visible.</span></div><div className="welcome-tag"><Activity size={15}/> System overview</div></div>
    <div className="metric-grid">
      <Metric label="Available blood stock" value={loading?"—":`${totalStock.toLocaleString()} ml`} detail={`${stock.length} blood groups represented`} Icon={Droplet}/>
      <Metric label="Total donated" value={loading?"—":`${totalDonated.toLocaleString()} ml`} detail={`${donors.length} donors with donations`} Icon={HandHeart} tone="purple"/>
      <Metric label="Pending requests" value={loading?"—":pending.length} detail="Awaiting request processing" Icon={Clock3} tone="amber"/>
      <Metric label="Expiring stock" value={loading?"—":expiring.length} detail="Batches expiring within 30 days" Icon={AlertTriangle} tone="green"/>
    </div>
    <div className="dashboard-grid">
      <section className="panel"><div className="panel-heading"><div><h3>Stock by blood group</h3><p>Available quantity from the stock report</p></div><button className="text-action" onClick={()=>go("Reports")}>View report <ArrowUpRight size={15}/></button></div>
        {loading?<Loading/>:stock.length?<div className="stock-bars">{stock.map(r=><div className="bar-row" key={r.blood_group}><div className="bar-label">{r.blood_group}</div><div className="bar-track"><div className="bar-fill" style={{width:`${Math.max(2,totalStock?Number(r.total_stock||0)/totalStock*100:0)}%`}}/></div><b>{Number(r.total_stock||0).toLocaleString()} ml</b></div>)}</div>:<Empty text="No stock report data available."/>}
      </section>
      <section className="panel"><div className="panel-heading"><div><h3>Request snapshot</h3><p>Current request and fulfillment reports</p></div><button className="text-action" onClick={()=>go("Blood Requests")}>Open requests <ArrowUpRight size={15}/></button></div>
        <div className="snapshot-row"><div className="snapshot-icon amber"><Clock3/></div><div><b>{pending.length}</b><span>Pending requests</span></div></div>
        <div className="snapshot-row"><div className="snapshot-icon green"><CheckCircle2/></div><div><b>{fulfilled.length}</b><span>Fully fulfilled requests</span></div></div>
        <div className="snapshot-row"><div className="snapshot-icon purple"><Building2/></div><div><b>{hospital.length}</b><span>Hospitals in request count report</span></div></div>
      </section>
    </div>
    <div className="dashboard-bottom"><section className="panel"><div className="panel-heading"><div><h3>Highest donation totals</h3><p>Ranked by total quantity donated</p></div></div>{loading?<Loading/>:donors.slice(0,5).length?<DataTable rows={donors.slice(0,5)} />:<Empty text="No donation records found."/>}</section>
    <section className="panel attention"><div className="panel-heading"><div><h3>Expiring stock</h3><p>Stock batches expiring in the next 30 days</p></div><AlertTriangle size={19} className="warning-icon"/></div>{loading?<Loading/>:expiring.length?<DataTable rows={expiring.slice(0,5)}/>:<Empty text="No stock batches expiring in the next 30 days."/>}</section></div>
  </>;
}
function Loading(){return <div className="loading"><span className="spinner"/> Loading data…</div>}
function Empty({text}){return <div className="empty"><div className="empty-icon"><Search size={19}/></div>{text}</div>}
function ErrorBox({text}){return <div className="error-box"><AlertCircle size={17}/>{text}</div>}
function DataTable({rows,search=""}) {
  if(!rows?.length)return <Empty text="No records found." />;
  const keys=Object.keys(rows[0]);
  const filtered=rows.filter(row=>JSON.stringify(row).toLowerCase().includes(search.toLowerCase()));
  return <div className="table-wrap"><table><thead><tr>{keys.map(k=><th key={k}>{titleCase(k)}</th>)}</tr></thead><tbody>{filtered.map((r,i)=><tr key={r.donor_id||r.request_id||r.stock_id||r.issue_id||r.donation_id||i}>{keys.map(k=><td key={k}>{k==="request_status"?<Status value={r[k]}/>:fmt(r[k])}</td>)}</tr>)}</tbody></table>{!filtered.length&&<Empty text="No matching records."/>}</div>;
}
function Status({value}){const cls=String(value||"").toLowerCase().replaceAll(" ","-");return <span className={`status ${cls}`}>{value||"—"}</span>}

function ResourcePage({name,notify,refresh}) {
  const config=RESOURCES[name],{data,loading,error,reload}=useLoad(LIST_ENDPOINTS[name]);
  const [lookups,setLookups]=useState({}),[search,setSearch]=useState(""),[formOpen,setFormOpen]=useState(false),[edit,setEdit]=useState(null),[statusEdit,setStatusEdit]=useState(null);
  useEffect(()=>{
    const endpoints={bloodGroup:"/api/blood-groups",donor:"/api/donors",donation:"/api/donations",hospital:"/api/hospitals",recipient:"/api/recipients",request:"/api/blood-requests",stock:"/api/blood-stock"};
    const needed=[...new Set(config.fields.map(f=>f[2]).filter(t=>endpoints[t]))];
    Promise.all(needed.map(async t=>[t,await api(endpoints[t]).catch(()=>[])] )).then(a=>setLookups(Object.fromEntries(a)));
  },[name]);
  const submit=async values=>{
    try {
      if(edit) await api(`${config.path}/${edit[config.id]}`,{method:"PUT",body:JSON.stringify(values)});
      else await api(config.path,{method:"POST",body:JSON.stringify(values)});
      notify(edit?"Record updated successfully.":"Record added successfully.");
      setFormOpen(false);setEdit(null);reload();refresh();
    } catch(e){notify(e.message,"error");}
  };
  const remove=async row=>{
    if(!window.confirm(`Delete donor "${row.donor_name}"?`))return;
    try{await api(`${config.path}/${row.donor_id}`,{method:"DELETE"});notify("Donor deleted successfully.");reload();refresh();}
    catch(e){notify(e.message,"error");}
  };
  const updateStatus=async()=>{
    try{await api(`/api/blood-requests/${statusEdit.request_id}/status`,{method:"PUT",body:JSON.stringify({request_status:statusEdit.request_status})});notify("Request status updated.");setStatusEdit(null);reload();refresh();}
    catch(e){notify(e.message,"error");}
  };
  const rows=data.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));
  return <>
    <PageHeading eyebrow="MANAGEMENT" title={name} description={descriptions[name]} action={<button className="btn btn-primary" onClick={()=>{setEdit(null);setFormOpen(true)}}><Plus size={17}/> Add {singular[name]}</button>}/>
    <div className="resource-summary"><div className="summary-icon"><ClipboardList size={18}/></div><div><b>{data.length}</b><span>records returned by {config.path}</span></div><div className="summary-spacer"/><button className="btn btn-ghost" onClick={reload}><RefreshCw size={15}/> Refresh</button></div>
    <section className="panel table-panel"><div className="table-toolbar"><div><h3>{name} records</h3><p>Data retrieved directly from the existing API.</p></div><div className="search-box"><Search size={16}/><input placeholder="Search records…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
      {loading?<Loading/>:error?<ErrorBox text={error}/>:<div className="table-wrap"><table><thead><tr>{data[0]?Object.keys(data[0]).map(k=><th key={k}>{titleCase(k)}</th>):<th>Records</th>}<th>Actions</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r[config.id]||i}>{Object.keys(r).map(k=><td key={k}>{k==="request_status"?<Status value={r[k]}/>:fmt(r[k])}</td>)}<td><div className="row-actions">
        {name==="Donors"&&<><button className="small-action" title="Edit donor" onClick={()=>{setEdit(r);setFormOpen(true)}}><Pencil size={15}/></button><button className="small-action danger" title="Delete donor" onClick={()=>remove(r)}><Trash2 size={15}/></button></>}
        {name==="Blood Requests"&&<button className="small-action" title="Update request status" onClick={()=>setStatusEdit({request_id:r.request_id,request_status:r.request_status})}><Pencil size={15}/></button>}
        {name!=="Donors"&&name!=="Blood Requests"&&<span className="muted">—</span>}
      </div></td></tr>)}</tbody></table>{!rows.length&&<Empty text="No matching records."/>}</div>}
    </section>
    {formOpen&&<Modal title={`${edit?"Edit":"Add"} ${singular[name]}`} onClose={()=>{setFormOpen(false);setEdit(null)}}><RecordForm fields={config.fields} lookups={lookups} initial={edit} onSubmit={submit} onCancel={()=>{setFormOpen(false);setEdit(null)}}/></Modal>}
    {statusEdit&&<Modal title="Update request status" onClose={()=>setStatusEdit(null)}><div className="form-grid"><Field field={["request_status","Request status","select",true,STATUSES]} value={statusEdit.request_status} onChange={v=>setStatusEdit(s=>({...s,request_status:v}))}/></div><div className="form-actions"><button className="btn btn-secondary" onClick={()=>setStatusEdit(null)}>Cancel</button><button className="btn btn-primary" onClick={updateStatus}>Save status</button></div></Modal>}
  </>;
}
const descriptions={
 Donors:"Manage donor details, contact information and blood group records.",
 Donations:"View donation history and record new donations.",
 "Blood Stock":"Track stock batches, available quantities and expiry dates.",
 Hospitals:"Maintain hospital records used when creating blood requests.",
 Recipients:"View and register recipients in the blood bank system.",
 "Blood Requests":"Review incoming requests and update their current status.",
 "Blood Issues":"Record blood issued against approved requests and eligible stock batches."
};
const singular={Donors:"Donor",Donations:"Donation","Blood Stock":"Blood stock batch",Hospitals:"Hospital",Recipients:"Recipient","Blood Requests":"Blood request","Blood Issues":"Blood issue"};
function Modal({title,children,onClose}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal"><div className="modal-head"><div><div className="eyebrow">RECORD DETAILS</div><h2>{title}</h2></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div>{children}</div></div>}
function Field({field,value,onChange,lookups={}}) {
 const [key,label,type,required,choices]=field;
 const options=type==="bloodGroup"?(lookups.bloodGroup||[]).map(x=>({value:x.blood_group_id,label:x.blood_group})):
 type==="donor"?(lookups.donor||[]).map(x=>({value:x.donor_id,label:`${x.donor_name} (#${x.donor_id})` })):
 type==="donation"?(lookups.donation||[]).map(x=>({value:x.donation_id,label:`Donation #${x.donation_id} — ${x.donor_name}` })):
 type==="hospital"?(lookups.hospital||[]).map(x=>({value:x.hospital_id,label:x.hospital_name})):
 type==="recipient"?(lookups.recipient||[]).map(x=>({value:x.recipient_id,label:x.recipient_name})):
 type==="request"?(lookups.request||[]).map(x=>({value:x.request_id,label:`Request #${x.request_id} — ${x.recipient_name} (${x.request_status})`})):
 type==="stock"?(lookups.stock||[]).map(x=>({value:x.stock_id,label:`Batch #${x.stock_id} — ${x.blood_group}, ${x.available_quantity_ml} ml`})):null;
 const select=type==="select"||options;
 return <label className="field"><span>{label}{required&&<i> *</i>}</span>
 {select?<select required={required} value={value??""} onChange={e=>onChange(e.target.value)}><option value="">Select {label.toLowerCase()}</option>{(options||choices.map(x=>({value:x,label:x}))).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
 type==="textarea"?<textarea required={required} rows="3" value={value??""} onChange={e=>onChange(e.target.value)}/>:
 <input required={required} type={type} min={type==="number"?1:undefined} value={value??""} onChange={e=>onChange(e.target.value)}/>}
 </label>;
}
function RecordForm({fields,lookups,initial,onSubmit,onCancel}) {
 const [values,setValues]=useState(()=>Object.fromEntries(fields.map(([k])=>[k,initial?.[k]??""])));
 const [busy,setBusy]=useState(false);
 const change=(k,v)=>setValues(s=>({...s,[k]:v}));
 const submit=async e=>{e.preventDefault();setBusy(true);const payload={};fields.forEach(([k,,type])=>{if(values[k]!==""&&values[k]!=null)payload[k]=type==="number"||["bloodGroup","donor","donation","hospital","recipient","request","stock"].includes(type)?Number(values[k]):values[k];});await onSubmit(payload);setBusy(false);};
 return <form onSubmit={submit}><div className="form-grid">{fields.map(f=><Field key={f[0]} field={f} value={values[f[0]]} onChange={v=>change(f[0],v)} lookups={lookups}/>)}</div><div className="form-note">Fields marked * are required by the API or database.</div><div className="form-actions"><button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy?"Saving…":"Save record"}</button></div></form>;
}

function Reports() {
 const [active,setActive]=useState(REPORTS[0][1]);
 const {data,loading,error,reload}=useLoad(active);
 const current=REPORTS.find(r=>r[1]===active);
 return <>
  <PageHeading eyebrow="ANALYTICS" title="Reports" description="Run the reporting queries exposed by the Flask API." action={<button className="btn btn-secondary" onClick={reload}><RefreshCw size={16}/> Refresh report</button>}/>
  <div className="reports-layout"><aside className="report-list"><div className="report-list-title">AVAILABLE REPORTS <span>{REPORTS.length}</span></div>{REPORTS.map(([label,path],i)=><button key={path} className={active===path?"selected":""} onClick={()=>setActive(path)}><span className="report-number">{String(i+1).padStart(2,"0")}</span>{label}<ChevronRight size={15}/></button>)}</aside>
   <section className="panel report-result"><div className="panel-heading"><div><div className="eyebrow">REPORT RESULT</div><h3>{current?.[0]}</h3><p>{active}</p></div><span className="report-live"><Activity size={14}/> API report</span></div>{loading?<Loading/>:error?<ErrorBox text={error}/>:<><div className="result-count">{data.length} {data.length===1?"record":"records"} returned</div><DataTable rows={data}/></>}</section>
  </div>
 </>;
}

export default App;
