import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

// ─── Light Theme Tokens ───────────────────────────────────────────────────────
const LT = {
  bg: '#f8fafc', white: '#ffffff', border: '#e2e8f0', text: '#0f172a', muted: '#64748b',
  green: '#10b981', greenDark: '#047857', greenBg: '#ecfdf5', greenBorder: '#a7f3d0',
  orange: '#f59e0b', orangeBg: '#fef3c7', orangeDark: '#d97706',
  blue: '#0284c7', blueBg: '#e0f2fe',
  purple: '#8b5cf6', purpleBg: '#ede9fe',
  red: '#ef4444', redBg: '#fee2e2', redBorder: '#fca5a5',
  shadow: '0 1px 4px rgba(0,0,0,0.07)', radius: '16px',
};

function badge(status) {
  const m = {
    PENDING: [LT.orangeBg, LT.orangeDark], ACCEPTED: [LT.greenBg, LT.green],
    REJECTED: [LT.redBg, LT.red], SCHEDULED: [LT.blueBg, LT.blue],
    IN_PROGRESS: [LT.orangeBg, LT.orangeDark], COMPLETED: [LT.greenBg, LT.green],
    OPEN: [LT.redBg, LT.red], ASSIGNED: [LT.purpleBg, LT.purple],
    CLOSED: ['#f1f5f9', LT.muted], APPROVED: [LT.greenBg, LT.green],
    UNPAID: [LT.redBg, LT.red], PAID: [LT.greenBg, LT.green],
    SICK: ['#fce7f3', '#db2777'], CASUAL: [LT.blueBg, LT.blue],
    ANNUAL: [LT.purpleBg, LT.purple],
  };
  const [bg, color] = m[status] || ['#f1f5f9', LT.muted];
  return (
    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700, background: bg, color, display: 'inline-block', whiteSpace: 'nowrap' }}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

const td = { padding: '0.85rem 1rem', borderBottom: `1px solid ${LT.border}`, verticalAlign: 'middle' };
const th = { padding: '0.75rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', background: '#f8fafc', borderBottom: `2px solid ${LT.border}` };
const inputSt = { width: '100%', padding: '8px 10px', borderRadius: '8px', border: `1px solid ${LT.border}`, fontSize: '0.83rem', outline: 'none', background: LT.bg, color: LT.text };
const labelSt = { fontSize: '0.73rem', fontWeight: 600, color: LT.muted, display: 'block', marginBottom: '0.3rem' };

function Msg({ msg, onClear }) {
  if (!msg) return null;
  const isErr = /fail|error|only|please|invalid|cannot/i.test(msg);
  return (
    <div style={{ padding: '0.8rem 1.25rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isErr ? LT.redBg : LT.greenBg, color: isErr ? LT.red : LT.greenDark, border: `1px solid ${isErr ? LT.redBorder : LT.greenBorder}` }}>
      <span>{msg}</span>
      {onClear && <button onClick={onClear} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>}
    </div>
  );
}

function Card({ id, title, icon, children, noPad }) {
  return (
    <section id={id} style={{ background: LT.white, borderRadius: LT.radius, border: `1px solid ${LT.border}`, boxShadow: LT.shadow, marginBottom: '1.75rem', overflow: 'hidden' }}>
      <div style={{ padding: '1rem 1.5rem', borderBottom: `1px solid ${LT.border}`, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {icon && <span style={{ fontSize: '1rem' }}>{icon}</span>}
        <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: LT.text }}>{title}</h3>
      </div>
      <div style={noPad ? {} : { padding: '1.5rem' }}>{children}</div>
    </section>
  );
}

function Table({ cols, rows, emptyMsg }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead><tr>{cols.map(c => <th key={c} style={th}>{c}</th>)}</tr></thead>
        <tbody style={{ fontSize: '0.84rem', color: '#334155' }}>
          {rows.length === 0
            ? <tr><td colSpan={cols.length} style={{ ...td, textAlign: 'center', color: LT.muted }}>{emptyMsg || 'No data found.'}</td></tr>
            : rows}
        </tbody>
      </table>
    </div>
  );
}

function Sidebar({ user, logout, active, setActive, items }) {
  return (
    <aside style={{ width: '240px', minWidth: '240px', background: LT.white, borderRight: `1px solid ${LT.border}`, display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', padding: '1.25rem', zIndex: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.75rem' }}>
        <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg,#10b981,#047857)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.1rem' }}>☼</span>
        </div>
        <div>
          <h2 style={{ fontSize: '0.95rem', color: LT.text, margin: 0, fontWeight: 800 }}>Solar ERP</h2>
          <span style={{ fontSize: '0.62rem', color: LT.muted }}>Smart. Efficient. Sustainable.</span>
        </div>
      </div>
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.2rem', overflowY: 'auto' }}>
        {items.map(item => (
          <button key={item.id} onClick={() => { setActive(item.id); document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.85rem', border: 'none', background: active === item.id ? LT.greenBg : 'transparent', color: active === item.id ? LT.greenDark : '#475569', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.15s' }}>
            <span>{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>
      <div style={{ background: 'linear-gradient(135deg,#10b981,#059669)', padding: '1rem', borderRadius: '14px', color: 'white', margin: '1rem 0' }}>
        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.3rem' }}>Need Help?</div>
        <p style={{ margin: 0, fontSize: '0.7rem', opacity: 0.9, lineHeight: 1.4 }}>We are here to support your solar operation 24/7.</p>
      </div>
      <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.65rem 0.85rem', border: 'none', background: 'transparent', color: LT.red, fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', textAlign: 'left', width: '100%', borderTop: `1px solid ${LT.border}` }}>
        <svg style={{ width: '15px', height: '15px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
        Logout
      </button>
    </aside>
  );
}

function Topbar({ user, title }) {
  const initials = (user?.username || 'U').slice(0, 2).toUpperCase();
  return (
    <header style={{ height: '62px', background: LT.white, borderBottom: `1px solid ${LT.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2rem', position: 'sticky', top: 0, zIndex: 40 }}>
      <span style={{ fontWeight: 700, color: LT.text, fontSize: '0.95rem' }}>{title}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: LT.orangeBg, padding: '4px 10px', borderRadius: '10px', fontSize: '0.75rem', color: '#b45309', fontWeight: 600 }}>
          <span>☀️</span><span>26°C Sunny</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div style={{ width: '32px', height: '32px', background: LT.green, color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem' }}>{initials}</div>
          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ fontWeight: 700, color: LT.text, lineHeight: 1.2 }}>{user?.username}</div>
            <div style={{ color: LT.muted, fontSize: '0.7rem' }}>{user?.role?.replace(/_/g, ' ')}</div>
          </div>
        </div>
      </div>
    </header>
  );
}

function EmployeeAttLeave({ api }) {
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState('');
  const [attMsg, setAttMsg] = useState('');
  const [leaveMsg, setLeaveMsg] = useState('');
  const [leaveForm, setLeaveForm] = useState({ from_date: '', to_date: '', leave_type: 'SICK', subject: '', reason: '' });

  const today = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  };

  const fetchAtt = async () => {
    try {
      const res = await api.get('attendance/');
      setAttendance(res.data);
      const rec = res.data.find(r => r.date === today());
      if (rec) { setCheckedIn(true); setCheckInTime(rec.check_in_time); }
    } catch {}
  };

  const fetchLeaves = async () => {
    try { const res = await api.get('leaves/'); setLeaves(res.data); } catch {}
  };

  useEffect(() => { fetchAtt(); fetchLeaves(); }, []);

  const handleCheckIn = async () => {
    try {
      const res = await api.post('attendance/', { date: today() });
      setAttMsg('Checked in successfully!'); setCheckedIn(true); setCheckInTime(res.data.check_in_time); fetchAtt();
    } catch { setAttMsg('Already checked in or failed.'); }
  };

  const handleLeave = async (e) => {
    e.preventDefault();
    if (leaveForm.from_date > leaveForm.to_date) { setLeaveMsg('From date cannot be after To date.'); return; }
    try {
      await api.post('leaves/', leaveForm);
      setLeaveMsg('Leave request submitted!');
      setLeaveForm({ from_date: '', to_date: '', leave_type: 'SICK', subject: '', reason: '' });
      fetchLeaves();
    } catch { setLeaveMsg('Failed to submit leave request.'); }
  };

  return (
    <>
      <Card id="attendance-section" title="Attendance" icon="📅">
        <Msg msg={attMsg} onClear={() => setAttMsg('')} />
        {checkedIn ? (
          <div style={{ padding: '0.85rem 1.25rem', background: LT.greenBg, border: `1px solid ${LT.greenBorder}`, borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.3rem' }}>✅</span>
            <div>
              <div style={{ fontWeight: 700, color: LT.greenDark, fontSize: '0.9rem' }}>Checked In for Today</div>
              <div style={{ fontSize: '0.8rem', color: LT.muted }}>Check-in time: <strong>{checkInTime}</strong></div>
            </div>
          </div>
        ) : (
          <button onClick={handleCheckIn} style={{ background: LT.green, color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', width: '100%' }}>
            ✅ Mark Attendance (Check In)
          </button>
        )}
        {attendance.slice(0, 5).length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: LT.muted, marginBottom: '0.4rem', textTransform: 'uppercase' }}>Recent Check-ins</div>
            {attendance.slice(0, 5).map(a => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: `1px solid ${LT.border}`, fontSize: '0.82rem' }}>
                <span style={{ color: LT.text }}>{a.date}</span><span style={{ color: LT.muted }}>{a.check_in_time}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card id="leave-apply-section" title="Apply for Leave" icon="🌤️">
        <Msg msg={leaveMsg} onClear={() => setLeaveMsg('')} />
        <form onSubmit={handleLeave} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}><label style={labelSt}>From Date</label><input type="date" required style={inputSt} value={leaveForm.from_date} onChange={e => setLeaveForm({ ...leaveForm, from_date: e.target.value })} /></div>
            <div style={{ flex: 1 }}><label style={labelSt}>To Date</label><input type="date" required style={inputSt} value={leaveForm.to_date} onChange={e => setLeaveForm({ ...leaveForm, to_date: e.target.value })} /></div>
          </div>
          <div>
            <label style={labelSt}>Leave Type</label>
            <select required style={inputSt} value={leaveForm.leave_type} onChange={e => setLeaveForm({ ...leaveForm, leave_type: e.target.value })}>
              <option value="SICK">Sick Leave</option><option value="CASUAL">Casual Leave</option><option value="ANNUAL">Annual Leave</option>
            </select>
          </div>
          <div><label style={labelSt}>Subject</label><input type="text" required style={inputSt} placeholder="Brief subject / title" value={leaveForm.subject} onChange={e => setLeaveForm({ ...leaveForm, subject: e.target.value })} /></div>
          <div><label style={labelSt}>Reason / Remarks</label><textarea required style={{ ...inputSt, resize: 'vertical' }} rows={2} placeholder="Describe your reason..." value={leaveForm.reason} onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })} /></div>
          <button type="submit" style={{ background: LT.green, color: 'white', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>Submit Leave Request</button>
        </form>
      </Card>

      <Card id="leaves-section" title="My Leave Requests" icon="📋" noPad>
        <Table
          cols={['Dates', 'Type', 'Subject / Reason', 'Status', 'Admin Remarks']}
          emptyMsg="No leave requests submitted yet."
          rows={leaves.map(l => (
            <tr key={l.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
              <td style={td}>{l.from_date} → {l.to_date}</td>
              <td style={td}>{badge(l.leave_type)}</td>
              <td style={td}><div style={{ fontWeight: 600 }}>{l.subject}</div><div style={{ fontSize: '0.78rem', color: LT.muted }}>{l.reason}</div></td>
              <td style={td}>{badge(l.status)}</td>
              <td style={{ ...td, color: LT.muted, fontStyle: 'italic' }}>{l.admin_remarks || '—'}</td>
            </tr>
          ))}
        />
      </Card>
    </>
  );
}

// ─── Main Dashboard Router ────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };
  if (!user) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (user.role === 'ADMIN') return <AdminDashboardView logout={handleLogout} />;
  if (user.role === 'SALES_EXECUTIVE') return <SalesExecutiveDashboardView user={user} logout={handleLogout} navigate={navigate} />;
  if (user.role === 'TECHNICIAN') return <TechnicianDashboardView user={user} logout={handleLogout} />;
  if (user.role === 'CUSTOMER_CARE') return <CustomerCareDashboardView user={user} logout={handleLogout} />;
  if (user.role === 'CUSTOMER') return <CustomerDashboardView user={user} logout={handleLogout} navigate={navigate} />;
  return <div style={{ padding: '2rem' }}>Unknown role.</div>;
}

// ─── Sales Executive Dashboard ────────────────────────────────────────────────
function SalesExecutiveDashboardView({ user, logout, navigate }) {
  const { api } = useContext(AuthContext);
  const [leads, setLeads] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [quoteData, setQuoteData] = useState({ items_description: '', total_amount: '' });
  const [msg, setMsg] = useState('');
  const [active, setActive] = useState('leads-section');

  const fetchAll = async () => {
    try {
      const [lr, qr, pr] = await Promise.all([api.get('leads/'), api.get('quotations/'), api.get('projects/')]);
      setLeads(lr.data); setQuotations(qr.data); setProjects(pr.data);
    } catch {}
  };
  useEffect(() => { fetchAll(); }, []);

  const handleGenerateQuote = async (e) => {
    e.preventDefault();
    try {
      await api.post('quotations/', { lead: selectedLead.id, items_description: quoteData.items_description, total_amount: quoteData.total_amount });
      setMsg('Quotation generated successfully!');
      setSelectedLead(null); setQuoteData({ items_description: '', total_amount: '' }); fetchAll();
    } catch { setMsg('Error generating quotation.'); }
  };

  const navItems = [
    { id: 'leads-section', icon: '👥', label: 'Assigned Leads' },
    { id: 'quotations-section', icon: '📄', label: 'My Quotations' },
    { id: 'projects-section', icon: '🏗️', label: 'Projects' },
    { id: 'attendance-section', icon: '📅', label: 'Attendance' },
    { id: 'leave-apply-section', icon: '🌤️', label: 'Apply Leave' },
    { id: 'leaves-section', icon: '📋', label: 'Leave Requests' },
  ];

  const pendingLeads = leads.filter(l => !quotations.find(q => q.lead === l.id));

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: LT.bg, color: LT.text, fontFamily: "'Inter', sans-serif" }}>
      <Sidebar user={user} logout={logout} active={active} setActive={setActive} items={navItems} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        <Topbar user={user} title="Sales Executive Dashboard" />
        <main style={{ flex: 1, padding: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: LT.text, margin: '0 0 0.25rem 0' }}>Dashboard</h1>
            <p style={{ color: LT.muted, margin: 0, fontSize: '0.875rem' }}>Welcome back, {user.username}. Manage your leads and quotations.</p>
          </div>
          <Msg msg={msg} onClear={() => setMsg('')} />

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            {[
              { label: 'My Leads', value: leads.length, color: LT.green, bg: LT.greenBg, icon: '👥' },
              { label: 'Quotations Sent', value: quotations.length, color: LT.blue, bg: LT.blueBg, icon: '📄' },
              { label: 'Active Projects', value: projects.filter(p => p.status !== 'COMPLETED').length, color: LT.orange, bg: LT.orangeBg, icon: '🏗️' },
              { label: 'Completed', value: projects.filter(p => p.status === 'COMPLETED').length, color: LT.purple, bg: LT.purpleBg, icon: '✅' },
            ].map(c => (
              <div key={c.label} style={{ background: LT.white, padding: '1.25rem', borderRadius: LT.radius, border: `1px solid ${LT.border}`, boxShadow: LT.shadow }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ width: '36px', height: '36px', background: c.bg, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>{c.icon}</div>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: LT.text }}>{c.value}</div>
                <div style={{ fontSize: '0.8rem', color: LT.muted, marginTop: '0.25rem' }}>{c.label}</div>
                <div style={{ height: '3px', background: c.bg, borderRadius: '2px', marginTop: '0.75rem' }}><div style={{ width: '60%', height: '100%', background: c.color, borderRadius: '2px' }} /></div>
              </div>
            ))}
          </div>

          {/* Assigned Leads */}
          <Card id="leads-section" title="My Assigned Leads" icon="👥" noPad>
            <Table
              cols={['ID', 'Lead Name', 'Email', 'Phone', 'Interest', 'Action']}
              emptyMsg="No leads assigned yet."
              rows={leads.map(lead => (
                <tr key={lead.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={td}><span style={{ color: LT.muted }}>#{lead.id}</span></td>
                  <td style={td}><strong>{lead.name}</strong></td>
                  <td style={td}>{lead.email}</td>
                  <td style={td}>{lead.phone || '—'}</td>
                  <td style={{ ...td, maxWidth: '200px' }}><span style={{ fontSize: '0.8rem', color: LT.muted }}>{lead.interest_details}</span></td>
                  <td style={td}>
                    {selectedLead?.id === lead.id ? (
                      <div style={{ background: LT.greenBg, border: `1px solid ${LT.greenBorder}`, borderRadius: '10px', padding: '1rem', minWidth: '280px' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: LT.greenDark, marginBottom: '0.75rem' }}>Generate Quotation</div>
                        <form onSubmit={handleGenerateQuote} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          <div><label style={labelSt}>System Description</label><textarea required style={inputSt} rows={2} placeholder="Items / System Description" value={quoteData.items_description} onChange={e => setQuoteData({ ...quoteData, items_description: e.target.value })} /></div>
                          <div><label style={labelSt}>Total Amount (₹)</label><input required type="number" step="0.01" style={inputSt} placeholder="Enter amount" value={quoteData.total_amount} onChange={e => setQuoteData({ ...quoteData, total_amount: e.target.value })} /></div>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="submit" style={{ flex: 1, background: LT.green, color: 'white', border: 'none', padding: '8px', borderRadius: '8px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}>Send Quote</button>
                            <button type="button" onClick={() => setSelectedLead(null)} style={{ flex: 1, background: LT.white, color: LT.muted, border: `1px solid ${LT.border}`, padding: '8px', borderRadius: '8px', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}>Cancel</button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <button onClick={() => setSelectedLead(lead)} style={{ background: LT.green, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                        Generate Quotation
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            />
          </Card>

          {/* My Quotations */}
          <Card id="quotations-section" title="My Generated Quotations" icon="📄" noPad>
            <Table
              cols={['ID', 'Lead Name', 'Description', 'Amount', 'Status']}
              emptyMsg="No quotations generated yet."
              rows={quotations.map(q => (
                <tr key={q.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{q.id}</td>
                  <td style={td}><strong>{q.lead_name || `Lead #${q.lead}`}</strong></td>
                  <td style={td}>{q.items_description}</td>
                  <td style={td}><strong>₹{parseFloat(q.total_amount).toLocaleString()}</strong></td>
                  <td style={td}>{badge(q.status)}</td>
                </tr>
              ))}
            />
          </Card>

          {/* Assigned Projects */}
          <Card id="projects-section" title="Assigned Projects" icon="🏗️" noPad>
            <Table
              cols={['ID', 'Customer', 'Technician', 'Description', 'Status']}
              emptyMsg="No active projects yet."
              rows={projects.map(p => (
                <tr key={p.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{p.id}</td>
                  <td style={td}><strong>{p.customer_name}</strong></td>
                  <td style={td}>{p.technician_name || <span style={{ color: LT.muted }}>Unassigned</span>}</td>
                  <td style={td}>{p.quotation_description}</td>
                  <td style={td}>{badge(p.status)}</td>
                </tr>
              ))}
            />
          </Card>

          <EmployeeAttLeave api={api} />
        </main>
      </div>
    </div>
  );
}

// ─── Technician Dashboard ─────────────────────────────────────────────────────
function TechnicianDashboardView({ user, logout }) {
  const { api } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [msg, setMsg] = useState('');
  const [active, setActive] = useState('projects-section');

  const fetchAll = async () => {
    try {
      const [pr, tr] = await Promise.all([api.get('projects/'), api.get('tickets/')]);
      setProjects(pr.data); setTickets(tr.data);
    } catch {}
  };
  useEffect(() => { fetchAll(); }, []);

  const updateProjectStatus = async (id, status) => {
    try { await api.patch(`projects/${id}/`, { status }); setMsg(`Project status updated to ${status}!`); fetchAll(); }
    catch { setMsg('Failed to update project status.'); }
  };

  const updateTicketStatus = async (id, status) => {
    try { await api.patch(`tickets/${id}/`, { status }); setMsg(`Ticket status updated to ${status}!`); fetchAll(); }
    catch { setMsg('Failed to update ticket status.'); }
  };

  const navItems = [
    { id: 'projects-section', icon: '🏗️', label: 'My Projects' },
    { id: 'tickets-section', icon: '🎫', label: 'Support Tickets' },
    { id: 'attendance-section', icon: '📅', label: 'Attendance' },
    { id: 'leave-apply-section', icon: '🌤️', label: 'Apply Leave' },
    { id: 'leaves-section', icon: '📋', label: 'Leave Requests' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: LT.bg, color: LT.text, fontFamily: "'Inter', sans-serif" }}>
      <Sidebar user={user} logout={logout} active={active} setActive={setActive} items={navItems} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        <Topbar user={user} title="Technician Dashboard" />
        <main style={{ flex: 1, padding: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: LT.text, margin: '0 0 0.25rem 0' }}>Dashboard</h1>
            <p style={{ color: LT.muted, margin: 0, fontSize: '0.875rem' }}>Welcome, {user.username}. View and manage your assigned projects and support tickets.</p>
          </div>
          <Msg msg={msg} onClear={() => setMsg('')} />

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Projects', value: projects.length, color: LT.blue, bg: LT.blueBg, icon: '🏗️' },
              { label: 'In Progress', value: projects.filter(p => p.status === 'IN_PROGRESS').length, color: LT.orange, bg: LT.orangeBg, icon: '⚙️' },
              { label: 'Completed', value: projects.filter(p => p.status === 'COMPLETED').length, color: LT.green, bg: LT.greenBg, icon: '✅' },
              { label: 'Open Tickets', value: tickets.filter(t => t.status !== 'COMPLETED' && t.status !== 'CLOSED').length, color: LT.purple, bg: LT.purpleBg, icon: '🎫' },
            ].map(c => (
              <div key={c.label} style={{ background: LT.white, padding: '1.25rem', borderRadius: LT.radius, border: `1px solid ${LT.border}`, boxShadow: LT.shadow }}>
                <div style={{ width: '36px', height: '36px', background: c.bg, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', marginBottom: '0.75rem' }}>{c.icon}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: LT.text }}>{c.value}</div>
                <div style={{ fontSize: '0.8rem', color: LT.muted, marginTop: '0.25rem' }}>{c.label}</div>
                <div style={{ height: '3px', background: c.bg, borderRadius: '2px', marginTop: '0.75rem' }}><div style={{ width: '60%', height: '100%', background: c.color }} /></div>
              </div>
            ))}
          </div>

          {/* Projects */}
          <Card id="projects-section" title="My Assigned Projects" icon="🏗️" noPad>
            <Table
              cols={['ID', 'Customer', 'Description', 'Status', 'Action']}
              emptyMsg="No projects assigned yet."
              rows={projects.map(p => (
                <tr key={p.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{p.id}</td>
                  <td style={td}><strong>{p.customer_name}</strong></td>
                  <td style={td}>{p.quotation_description}</td>
                  <td style={td}>{badge(p.status)}</td>
                  <td style={td}>
                    {p.status === 'SCHEDULED' && (
                      <button onClick={() => updateProjectStatus(p.id, 'IN_PROGRESS')} style={{ background: LT.orange, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Start Install</button>
                    )}
                    {p.status === 'IN_PROGRESS' && (
                      <button onClick={() => updateProjectStatus(p.id, 'COMPLETED')} style={{ background: LT.green, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Mark Complete</button>
                    )}
                    {p.status === 'COMPLETED' && <span style={{ color: LT.muted, fontSize: '0.82rem' }}>Project Completed</span>}
                  </td>
                </tr>
              ))}
            />
          </Card>

          {/* Support Tickets */}
          <Card id="tickets-section" title="My Support Tickets" icon="🎫" noPad>
            <Table
              cols={['ID', 'Customer', 'Subject / Issue', 'Status', 'Action']}
              emptyMsg="No support tickets assigned yet."
              rows={tickets.map(t => (
                <tr key={t.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{t.id}</td>
                  <td style={td}><strong>{t.customer_name}</strong></td>
                  <td style={td}><div style={{ fontWeight: 600 }}>{t.subject}</div><div style={{ fontSize: '0.78rem', color: LT.muted }}>{t.description}</div></td>
                  <td style={td}>{badge(t.status)}</td>
                  <td style={td}>
                    {t.status === 'ASSIGNED' && <button onClick={() => updateTicketStatus(t.id, 'IN_PROGRESS')} style={{ background: LT.blue, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Start Work</button>}
                    {t.status === 'IN_PROGRESS' && <button onClick={() => updateTicketStatus(t.id, 'COMPLETED')} style={{ background: LT.green, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Complete Ticket</button>}
                    {t.status === 'COMPLETED' && <span style={{ color: LT.muted, fontSize: '0.82rem' }}>Awaiting closure</span>}
                    {t.status === 'CLOSED' && <span style={{ color: LT.muted, fontSize: '0.82rem' }}>Ticket Closed</span>}
                  </td>
                </tr>
              ))}
            />
          </Card>

          <EmployeeAttLeave api={api} />
        </main>
      </div>
    </div>
  );
}

// ─── Customer Care Dashboard ──────────────────────────────────────────────────
function CustomerCareDashboardView({ user, logout }) {
  const { api } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [msg, setMsg] = useState('');
  const [active, setActive] = useState('tickets-section');

  const fetchAll = async () => {
    try {
      const [tr, pr] = await Promise.all([api.get('tickets/'), api.get('projects/')]);
      setTickets(tr.data); setProjects(pr.data);
    } catch {}
  };
  useEffect(() => { fetchAll(); }, []);

  const handleAssignTicket = async (ticketId, projectId) => {
    const proj = projects.find(p => p.id === projectId);
    if (!proj || !proj.technician) { setMsg('Error: No installer is assigned to this project yet.'); return; }
    try {
      await api.patch(`tickets/${ticketId}/`, { assigned_tech: proj.technician, status: 'ASSIGNED' });
      setMsg(`Ticket assigned to ${proj.technician_name} successfully!`); fetchAll();
    } catch { setMsg('Failed to assign ticket.'); }
  };

  const handleCloseTicket = async (ticketId) => {
    try { await api.patch(`tickets/${ticketId}/`, { status: 'CLOSED' }); setMsg('Ticket verified and closed!'); fetchAll(); }
    catch { setMsg('Failed to close ticket.'); }
  };

  const navItems = [
    { id: 'tickets-section', icon: '🎫', label: 'Support Tickets' },
    { id: 'attendance-section', icon: '📅', label: 'Attendance' },
    { id: 'leave-apply-section', icon: '🌤️', label: 'Apply Leave' },
    { id: 'leaves-section', icon: '📋', label: 'Leave Requests' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: LT.bg, color: LT.text, fontFamily: "'Inter', sans-serif" }}>
      <Sidebar user={user} logout={logout} active={active} setActive={setActive} items={navItems} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        <Topbar user={user} title="Customer Care Dashboard" />
        <main style={{ flex: 1, padding: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: LT.text, margin: '0 0 0.25rem 0' }}>Dashboard</h1>
            <p style={{ color: LT.muted, margin: 0, fontSize: '0.875rem' }}>Welcome, {user.username}. Manage and resolve customer support tickets.</p>
          </div>
          <Msg msg={msg} onClear={() => setMsg('')} />

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            {[
              { label: 'Open Tickets', value: tickets.filter(t => t.status === 'OPEN').length, color: LT.red, bg: LT.redBg, icon: '🔴' },
              { label: 'Assigned', value: tickets.filter(t => t.status === 'ASSIGNED').length, color: LT.purple, bg: LT.purpleBg, icon: '🎫' },
              { label: 'In Progress', value: tickets.filter(t => t.status === 'IN_PROGRESS').length, color: LT.orange, bg: LT.orangeBg, icon: '⚙️' },
              { label: 'Completed', value: tickets.filter(t => t.status === 'COMPLETED' || t.status === 'CLOSED').length, color: LT.green, bg: LT.greenBg, icon: '✅' },
            ].map(c => (
              <div key={c.label} style={{ background: LT.white, padding: '1.25rem', borderRadius: LT.radius, border: `1px solid ${LT.border}`, boxShadow: LT.shadow }}>
                <div style={{ width: '36px', height: '36px', background: c.bg, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', marginBottom: '0.75rem' }}>{c.icon}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: LT.text }}>{c.value}</div>
                <div style={{ fontSize: '0.8rem', color: LT.muted, marginTop: '0.25rem' }}>{c.label}</div>
                <div style={{ height: '3px', background: c.bg, borderRadius: '2px', marginTop: '0.75rem' }}><div style={{ width: '60%', height: '100%', background: c.color }} /></div>
              </div>
            ))}
          </div>

          {/* Support Tickets */}
          <Card id="tickets-section" title="Support Tickets Workspace" icon="🎫" noPad>
            <Table
              cols={['ID', 'Customer', 'Subject / Description', 'Status', 'Installer', 'Actions']}
              emptyMsg="No tickets in system."
              rows={tickets.map(t => (
                <tr key={t.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{t.id}</td>
                  <td style={td}><strong>{t.customer_name}</strong></td>
                  <td style={td}><div style={{ fontWeight: 600 }}>{t.subject}</div><div style={{ fontSize: '0.78rem', color: LT.muted }}>{t.description}</div></td>
                  <td style={td}>{badge(t.status)}</td>
                  <td style={td}>{t.assigned_tech_name || <span style={{ color: LT.muted }}>Unassigned</span>}</td>
                  <td style={td}>
                    {t.status === 'OPEN' && (
                      <button onClick={() => handleAssignTicket(t.id, t.project)} style={{ background: LT.blue, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Assign Installer</button>
                    )}
                    {t.status === 'COMPLETED' && (
                      <button onClick={() => handleCloseTicket(t.id)} style={{ background: LT.green, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Verify & Close</button>
                    )}
                    {t.status === 'ASSIGNED' && <span style={{ color: LT.muted, fontSize: '0.82rem' }}>Awaiting start</span>}
                    {t.status === 'IN_PROGRESS' && <span style={{ color: LT.orange, fontSize: '0.82rem', fontWeight: 600 }}>Work in progress</span>}
                    {t.status === 'CLOSED' && <span style={{ color: LT.muted, fontSize: '0.82rem' }}>Closed</span>}
                  </td>
                </tr>
              ))}
            />
          </Card>

          <EmployeeAttLeave api={api} />
        </main>
      </div>
    </div>
  );
}

// ─── Customer Dashboard ───────────────────────────────────────────────────────
function CustomerDashboardView({ user, logout, navigate }) {
  const { api } = useContext(AuthContext);
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [msg, setMsg] = useState('');
  const [ticketProj, setTicketProj] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [active, setActive] = useState('quotations-section');

  const fetchAll = async () => {
    try {
      const [qr, pr, ir, tr] = await Promise.all([api.get('quotations/'), api.get('projects/'), api.get('invoices/'), api.get('tickets/')]);
      setQuotations(qr.data); setProjects(pr.data); setInvoices(ir.data); setTickets(tr.data);
    } catch {}
  };
  useEffect(() => { fetchAll(); }, []);

  const handleQuotationAction = async (id, status) => {
    try { await api.patch(`quotations/${id}/`, { status }); setMsg(`Quotation ${status.toLowerCase()}!`); fetchAll(); }
    catch { setMsg('Failed to update quotation.'); }
  };

  const handlePayInvoice = async (id) => {
    try { await api.patch(`invoices/${id}/`, { status: 'PAID' }); setMsg('Invoice paid successfully!'); fetchAll(); }
    catch { setMsg('Failed to pay invoice.'); }
  };

  const handleRaiseTicket = async (e) => {
    e.preventDefault();
    if (!ticketProj) { setMsg('Please select a completed project.'); return; }
    try {
      await api.post('tickets/', { project: ticketProj, subject: ticketSubject, description: ticketDesc });
      setMsg('Support ticket raised successfully!');
      setTicketProj(''); setTicketSubject(''); setTicketDesc(''); fetchAll();
    } catch (err) {
      const errData = err.response?.data;
      setMsg(errData?.non_field_errors?.[0] || 'Failed to raise support ticket.');
    }
  };

  const completedProjects = projects.filter(p => p.status === 'COMPLETED');

  const navItems = [
    { id: 'quotations-section', icon: '📄', label: 'My Quotations' },
    { id: 'projects-section', icon: '🏗️', label: 'My Projects' },
    { id: 'invoices-section', icon: '💰', label: 'Invoices' },
    { id: 'raise-ticket-section', icon: '📝', label: 'Raise Ticket' },
    { id: 'tickets-section', icon: '🎫', label: 'My Tickets' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: LT.bg, color: LT.text, fontFamily: "'Inter', sans-serif" }}>
      <Sidebar user={user} logout={logout} active={active} setActive={setActive} items={navItems} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        <Topbar user={user} title="Customer Portal" />
        <main style={{ flex: 1, padding: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: LT.text, margin: '0 0 0.25rem 0' }}>My Dashboard</h1>
            <p style={{ color: LT.muted, margin: 0, fontSize: '0.875rem' }}>Welcome, {user.username}. Manage your quotations, projects, and support tickets here.</p>
          </div>
          <Msg msg={msg} onClear={() => setMsg('')} />

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            {[
              { label: 'My Quotations', value: quotations.length, color: LT.blue, bg: LT.blueBg, icon: '📄' },
              { label: 'My Projects', value: projects.length, color: LT.green, bg: LT.greenBg, icon: '🏗️' },
              { label: 'My Invoices', value: invoices.length, color: LT.orange, bg: LT.orangeBg, icon: '💰' },
              { label: 'Support Tickets', value: tickets.length, color: LT.purple, bg: LT.purpleBg, icon: '🎫' },
            ].map(c => (
              <div key={c.label} style={{ background: LT.white, padding: '1.25rem', borderRadius: LT.radius, border: `1px solid ${LT.border}`, boxShadow: LT.shadow }}>
                <div style={{ width: '36px', height: '36px', background: c.bg, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', marginBottom: '0.75rem' }}>{c.icon}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: LT.text }}>{c.value}</div>
                <div style={{ fontSize: '0.8rem', color: LT.muted, marginTop: '0.25rem' }}>{c.label}</div>
                <div style={{ height: '3px', background: c.bg, borderRadius: '2px', marginTop: '0.75rem' }}><div style={{ width: '60%', height: '100%', background: c.color }} /></div>
              </div>
            ))}
          </div>

          {/* Quotations */}
          <Card id="quotations-section" title="My Quotations" icon="📄" noPad>
            <Table
              cols={['ID', 'Description', 'Amount', 'Status', 'Actions']}
              emptyMsg="No quotations found."
              rows={quotations.map(q => (
                <tr key={q.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{q.id}</td>
                  <td style={td}>{q.items_description}</td>
                  <td style={td}><strong>₹{parseFloat(q.total_amount).toLocaleString()}</strong></td>
                  <td style={td}>{badge(q.status)}</td>
                  <td style={td}>
                    {q.status === 'PENDING' ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleQuotationAction(q.id, 'ACCEPTED')} style={{ background: LT.green, color: 'white', border: 'none', padding: '6px 12px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Approve</button>
                        <button onClick={() => handleQuotationAction(q.id, 'REJECTED')} style={{ background: LT.redBg, color: LT.red, border: `1px solid ${LT.redBorder}`, padding: '6px 12px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Reject</button>
                      </div>
                    ) : (
                      <span style={{ color: LT.muted, fontSize: '0.82rem' }}>No actions available</span>
                    )}
                  </td>
                </tr>
              ))}
            />
          </Card>

          {/* Projects */}
          <Card id="projects-section" title="My Projects" icon="🏗️" noPad>
            <Table
              cols={['ID', 'Technician', 'Description', 'Status']}
              emptyMsg="No active projects yet."
              rows={projects.map(p => (
                <tr key={p.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{p.id}</td>
                  <td style={td}>{p.technician_name || <span style={{ color: LT.muted }}>Unassigned</span>}</td>
                  <td style={td}>{p.quotation_description}</td>
                  <td style={td}>{badge(p.status)}</td>
                </tr>
              ))}
            />
          </Card>

          {/* Invoices */}
          <Card id="invoices-section" title="My Invoices" icon="💰" noPad>
            <Table
              cols={['ID', 'Description', 'Amount', 'Status', 'Action']}
              emptyMsg="No invoices found."
              rows={invoices.map(inv => (
                <tr key={inv.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{inv.id}</td>
                  <td style={td}>{inv.project_description || `Project #${inv.project}`}</td>
                  <td style={td}><strong>₹{parseFloat(inv.amount).toLocaleString()}</strong></td>
                  <td style={td}>{badge(inv.status)}</td>
                  <td style={td}>
                    {inv.status === 'UNPAID' ? (
                      <button onClick={() => handlePayInvoice(inv.id)} style={{ background: LT.green, color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Pay Now</button>
                    ) : (
                      <span style={{ color: LT.muted, fontSize: '0.82rem' }}>Invoice Paid</span>
                    )}
                  </td>
                </tr>
              ))}
            />
          </Card>

          {/* Raise Support Ticket */}
          <Card id="raise-ticket-section" title="Raise Support Ticket" icon="📝">
            {completedProjects.length === 0 ? (
              <div style={{ padding: '1rem', background: LT.orangeBg, border: `1px solid #fde68a`, borderRadius: '10px', color: LT.orangeDark, fontSize: '0.875rem', fontWeight: 600 }}>
                ⚠️ You can only raise a ticket for a completed project. No completed projects yet.
              </div>
            ) : (
              <form onSubmit={handleRaiseTicket} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div>
                  <label style={labelSt}>Completed Project</label>
                  <select required style={inputSt} value={ticketProj} onChange={e => setTicketProj(e.target.value)}>
                    <option value="">Select a completed project</option>
                    {completedProjects.map(p => <option key={p.id} value={p.id}>Project #{p.id} — {p.quotation_description}</option>)}
                  </select>
                </div>
                <div><label style={labelSt}>Subject</label><input type="text" required style={inputSt} placeholder="Subject / Summary" value={ticketSubject} onChange={e => setTicketSubject(e.target.value)} /></div>
                <div><label style={labelSt}>Description</label><textarea required style={{ ...inputSt, resize: 'vertical' }} rows={3} placeholder="Describe your issue..." value={ticketDesc} onChange={e => setTicketDesc(e.target.value)} /></div>
                <button type="submit" style={{ background: LT.green, color: 'white', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>Submit Ticket</button>
              </form>
            )}
          </Card>

          {/* My Tickets */}
          <Card id="tickets-section" title="My Support Tickets" icon="🎫" noPad>
            <Table
              cols={['ID', 'Subject', 'Description', 'Status', 'Assigned Installer']}
              emptyMsg="No support tickets raised yet."
              rows={tickets.map(t => (
                <tr key={t.id} onMouseOver={e => e.currentTarget.style.background = LT.bg} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: LT.muted }}>#{t.id}</td>
                  <td style={td}><strong>{t.subject}</strong></td>
                  <td style={td}><span style={{ fontSize: '0.8rem', color: LT.muted }}>{t.description}</span></td>
                  <td style={td}>{badge(t.status)}</td>
                  <td style={td}>{t.assigned_tech_name || <span style={{ color: LT.muted }}>Unassigned</span>}</td>
                </tr>
              ))}
            />
          </Card>
        </main>
      </div>
    </div>
  );
}

// ─── Admin Dashboard View (existing, preserved) ───────────────────────────────
function AdminDashboardView({ logout }) {
  const { api } = useContext(AuthContext);
  const [stats, setStats] = useState({ leads: 0, quotations: 0, projects: 0, tickets: 0 });
  const [leads, setLeads] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [users, setUsers] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'SALES_EXECUTIVE' });
  const [userMsg, setUserMsg] = useState('');
  const [generalMsg, setGeneralMsg] = useState('');
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [leadsRes, quotesRes, projRes, ticketsRes, invoicesRes, attendanceRes, leavesRes, usersRes] = await Promise.all([
        api.get('leads/'), api.get('quotations/'), api.get('projects/'), api.get('tickets/'),
        api.get('invoices/'), api.get('attendance/'), api.get('leaves/'), api.get('users/')
      ]);
      setStats({ leads: leadsRes.data.length, quotations: quotesRes.data.length, projects: projRes.data.length, tickets: ticketsRes.data.length });
      setLeads(leadsRes.data); setQuotations(quotesRes.data); setProjects(projRes.data); setTickets(ticketsRes.data);
      setInvoices(invoicesRes.data); setAttendance(attendanceRes.data); setLeaves(leavesRes.data); setUsers(usersRes.data);
    } catch (err) { console.error(err); }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('auth/register/', newUser);
      setUserMsg(`User ${newUser.username} created successfully!`);
      setNewUser({ username: '', email: '', password: '', role: 'SALES_EXECUTIVE' }); fetchData();
    } catch { setUserMsg('Failed to create user. Please check details.'); }
  };

  const handleDecision = async (id, status) => {
    try {
      await api.patch(`leaves/${id}/`, { status, admin_remarks: remarks[id] || '' });
      setGeneralMsg(`Leave request ${status.toLowerCase()} successfully!`);
      setRemarks(prev => { const next = { ...prev }; delete next[id]; return next; }); fetchData();
    } catch { setGeneralMsg('Failed to update leave request status.'); }
  };

  const scrollToSection = (id) => { setActiveMenu(id); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const employees = users.filter(u => ['SALES_EXECUTIVE', 'TECHNICIAN', 'CUSTOMER_CARE'].includes(u.role));
  const customers = users.filter(u => u.role === 'CUSTOMER');
  const activeProjectsCount = projects.filter(p => p.status !== 'COMPLETED').length;
  const completedProjectsCount = projects.filter(p => p.status === 'COMPLETED').length;
  const totalPaidRevenue = invoices.filter(inv => inv.status === 'PAID').reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
  const pendingTicketsCount = tickets.filter(t => t.status !== 'CLOSED').length;
  const filteredLeads = leads.filter(l => l.name.toLowerCase().includes(searchQuery.toLowerCase()) || l.email.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', color: '#1e293b', fontFamily: "'Inter', sans-serif" }}>
      <aside style={{ width: '260px', background: '#ffffff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', padding: '1.5rem', zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #10b981, #047857)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>☼</span>
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', color: '#0f172a', margin: 0, fontWeight: 800 }}>Solar ERP</h2>
            <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block' }}>Smart. Efficient. Sustainable.</span>
          </div>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1, overflowY: 'auto' }}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
            { id: 'leads-section', label: 'Leads Management', icon: '👥' },
            { id: 'quotations-section', label: 'Quotations', icon: '📄' },
            { id: 'projects-section', label: 'Projects', icon: '🏗️' },
            { id: 'invoices-section', label: 'Invoices', icon: '💰' },
            { id: 'tickets-section', label: 'Support Tickets', icon: '🎫' },
            { id: 'employees-section', label: 'Employees Directory', icon: '👤' },
            { id: 'customers-section', label: 'Customers', icon: '🤝' },
            { id: 'attendance-section', label: 'Attendance Logs', icon: '📅' },
            { id: 'leaves-section', label: 'Leave Requests', icon: '🌤️' },
          ].map(item => (
            <button key={item.id} onClick={() => scrollToSection(item.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', border: 'none', background: activeMenu === item.id ? '#ecfdf5' : 'transparent', color: activeMenu === item.id ? '#047857' : '#475569', borderRadius: '10px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.2s' }}>
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', padding: '1.25rem', borderRadius: '16px', color: 'white', marginBottom: '1.5rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', fontWeight: 700 }}>Need Help?</h4>
          <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.9, lineHeight: 1.4 }}>We are here to support your solar operation 24/7.</p>
        </div>
        <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', border: 'none', background: 'transparent', color: '#ef4444', fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer', textAlign: 'left', width: '100%', borderTop: '1px solid #f1f5f9' }}>
          <svg style={{ width: '18px', height: '18px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          Logout
        </button>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        <header style={{ height: '70px', background: '#ffffff', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2rem', position: 'sticky', top: 0, zIndex: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem' }}>Solar Workspace</span>
          </div>
          <div style={{ position: 'relative', width: '300px' }}>
            <input type="text" placeholder="Search anything here..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.85rem', outline: 'none' }} />
            <span style={{ position: 'absolute', left: '12px', top: '9px', color: '#94a3b8', fontSize: '0.9rem' }}>🔍</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#fef3c7', padding: '6px 12px', borderRadius: '12px', fontSize: '0.8rem', color: '#b45309', fontWeight: 600 }}>
              <span>☀️</span><span>26°C Sunny</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '38px', height: '38px', background: '#10b981', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>AD</div>
              <div style={{ fontSize: '0.85rem' }}>
                <div style={{ fontWeight: 'bold', color: '#0f172a' }}>Admin User</div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Administrator</div>
              </div>
            </div>
          </div>
        </header>

        <main id="dashboard" style={{ flex: 1, padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ color: '#0f172a', fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>Dashboard</h1>
              <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>Welcome back, Admin! Here is what is happening with your solar business today.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => scrollToSection('create-staff-section')} style={{ padding: '8px 16px', fontSize: '0.85rem', color: 'white', background: '#10b981', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>+ Quick Action</button>
            </div>
          </div>

          {generalMsg && (
            <div style={{ padding: '1rem 1.5rem', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{generalMsg}</span>
              <button onClick={() => setGeneralMsg('')} style={{ background: 'transparent', border: 'none', color: '#065f46', fontWeight: 'bold', cursor: 'pointer' }}>✕</button>
            </div>
          )}

          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Leads', value: stats.leads, pct: '70%', color: '#10b981', bg: '#ecfdf5' },
              { label: 'Active Projects', value: activeProjectsCount, pct: '55%', color: '#0284c7', bg: '#e0f2fe' },
              { label: 'Completed Projects', value: completedProjectsCount, pct: '40%', color: '#8b5cf6', bg: '#f3e8ff' },
              { label: 'Total Invoices', value: invoices.length, pct: '65%', color: '#f59e0b', bg: '#fef3c7' },
              { label: 'Paid Revenue', value: `₹${totalPaidRevenue.toLocaleString('en-IN')}`, pct: '80%', color: '#10b981', bg: '#ecfdf5' },
              { label: 'Pending Tickets', value: pendingTicketsCount, pct: '30%', color: '#ef4444', bg: '#fee2e2' },
            ].map(c => (
              <div key={c.label} style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', marginBottom: '0.5rem' }}>{c.label}</div>
                <div style={{ fontSize: typeof c.value === 'string' ? '1.6rem' : '1.85rem', fontWeight: 800, color: '#0f172a' }}>{c.value}</div>
                <div style={{ height: '4px', background: c.bg, borderRadius: '2px', marginTop: '1rem', overflow: 'hidden' }}>
                  <div style={{ width: c.pct, height: '100%', background: c.color }} />
                </div>
              </div>
            ))}
          </section>

          {/* Create Staff User */}
          <section id="create-staff-section" style={{ background: '#ffffff', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: '#0f172a', marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Create Staff User</h3>
            {userMsg && <div style={{ padding: '0.75rem 1.25rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: 600, background: userMsg.includes('Failed') ? '#fee2e2' : '#ecfdf5', color: userMsg.includes('Failed') ? '#991b1b' : '#065f46', border: `1px solid ${userMsg.includes('Failed') ? '#fca5a5' : '#a7f3d0'}` }}>{userMsg}</div>}
            <form onSubmit={handleCreateUser} style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-end' }}>
              {[{ label: 'Username', key: 'username', type: 'text' }, { label: 'Email', key: 'email', type: 'email' }, { label: 'Password', key: 'password', type: 'password' }].map(f => (
                <div key={f.key} style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '0.5rem' }}>{f.label}</label>
                  <input required type={f.type} style={{ width: '100%', padding: '10px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', color: '#1e293b' }} value={newUser[f.key]} onChange={e => setNewUser({ ...newUser, [f.key]: e.target.value })} />
                </div>
              ))}
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '0.5rem' }}>Role</label>
                <select style={{ width: '100%', padding: '10px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', color: '#1e293b' }} value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                  <option value="SALES_EXECUTIVE">Sales Executive</option>
                  <option value="TECHNICIAN">Technician</option>
                  <option value="CUSTOMER_CARE">Customer Care</option>
                </select>
              </div>
              <button type="submit" style={{ height: '45px', minWidth: '150px', background: '#10b981', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>Create User</button>
            </form>
          </section>

          {/* Admin Tables – reusing light table style */}
          {[
            { id: 'employees-section', title: 'Employees Directory', icon: '👤', cols: ['NAME', 'USERNAME', 'EMAIL', 'ROLE', 'PHONE', 'EMPLOYEE ID'], data: employees, rowFn: emp => (
              <tr key={emp.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{emp.name || '—'}</td>
                <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{emp.username}</td>
                <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{emp.email}</td>
                <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}><span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, background: '#e0f2fe', color: '#0369a1' }}>{emp.role}</span></td>
                <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{emp.phone || '—'}</td>
                <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{emp.employee_id || '—'}</td>
              </tr>
            )},
          ].map(section => (
            <section key={section.id} id={section.id} style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>{section.icon}</span><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{section.title}</h3>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                  <thead><tr style={{ background: '#f8fafc' }}>{section.cols.map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}</tr></thead>
                  <tbody>{section.data.length === 0 ? <tr><td colSpan={section.cols.length} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No data found.</td></tr> : section.data.map(section.rowFn)}</tbody>
                </table>
              </div>
            </section>
          ))}

          {/* Customers */}
          <section id="customers-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🤝</span><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>Customers</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['NAME', 'USERNAME', 'EMAIL', 'PHONE'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {customers.length === 0 ? <tr><td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No customers found.</td></tr> :
                    customers.map(c => (
                      <tr key={c.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{c.name || '—'}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{c.username}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{c.email}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{c.phone || '—'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Leads */}
          <section id="leads-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>👥 Leads Log</h3></div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['NAME', 'EMAIL', 'STATUS', 'ASSIGNED TO'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {filteredLeads.length === 0 ? <tr><td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No leads found.</td></tr> :
                    filteredLeads.map(l => (
                      <tr key={l.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{l.name}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{l.email}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{badge(l.status)}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>{l.assigned_sales_exec || 'Unassigned'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Attendance Logs */}
          <section id="attendance-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>📅 Employee Attendance Log</h3></div>
            <div style={{ overflowX: 'auto', maxHeight: '300px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc', position: 'sticky', top: 0 }}>
                  {['ID', 'EMPLOYEE', 'DATE', 'CHECK-IN TIME'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {attendance.length === 0 ? <tr><td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No check-ins recorded.</td></tr> :
                    attendance.map(a => (
                      <tr key={a.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>#{a.id}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{a.employee_name}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{a.date}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#047857', fontWeight: 600 }}>{a.check_in_time}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Leave Requests */}
          <section id="leaves-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>🌤️ Employee Leave Requests</h3></div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['EMPLOYEE', 'DATES', 'TYPE', 'SUBJECT / REASON', 'STATUS', 'REMARKS / ACTIONS'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {leaves.length === 0 ? <tr><td colSpan={6} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No leave requests found.</td></tr> :
                    leaves.map(l => (
                      <tr key={l.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{l.employee_name}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{l.from_date} → {l.to_date}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{badge(l.leave_type)}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}><div style={{ fontWeight: 600 }}>{l.subject}</div><div style={{ fontSize: '0.78rem', color: '#64748b' }}>{l.reason}</div></td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{badge(l.status)}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>
                          {l.status === 'PENDING' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: '200px' }}>
                              <input type="text" placeholder="Remarks (optional)..." value={remarks[l.id] || ''} onChange={e => setRemarks({ ...remarks, [l.id]: e.target.value })} style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem', outline: 'none' }} />
                              <div style={{ display: 'flex', gap: '0.4rem' }}>
                                <button onClick={() => handleDecision(l.id, 'APPROVED')} style={{ flex: 1, padding: '5px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>Approve</button>
                                <button onClick={() => handleDecision(l.id, 'REJECTED')} style={{ flex: 1, padding: '5px', background: '#fee2e2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '6px', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>Reject</button>
                              </div>
                            </div>
                          ) : <span style={{ color: '#64748b', fontStyle: 'italic' }}>{l.admin_remarks || '—'}</span>}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Projects */}
          <section id="projects-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>🏗️ Projects Portfolio</h3></div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['ID', 'CUSTOMER', 'TECHNICIAN', 'STATUS', 'DESCRIPTION'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {projects.length === 0 ? <tr><td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No projects found.</td></tr> :
                    projects.map(p => (
                      <tr key={p.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>#{p.id}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{p.customer_name}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{p.technician_name || 'Unassigned'}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{badge(p.status)}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{p.quotation_description}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Invoices */}
          <section id="invoices-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>💰 Invoices Ledger</h3></div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['ID', 'CUSTOMER', 'PROJECT', 'AMOUNT', 'STATUS'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {invoices.length === 0 ? <tr><td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No invoices issued yet.</td></tr> :
                    invoices.map(inv => (
                      <tr key={inv.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>#{inv.id}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{inv.customer_name}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>Project #{inv.project}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 700 }}>₹{parseFloat(inv.amount).toLocaleString()}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{badge(inv.status)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Tickets */}
          <section id="tickets-section" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>🎫 Support Tickets</h3></div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem', color: '#334155' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  {['ID', 'CUSTOMER', 'SUBJECT', 'STATUS', 'TECHNICIAN'].map(c => <th key={c} style={{ padding: '0.85rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>{c}</th>)}
                </tr></thead>
                <tbody>
                  {tickets.length === 0 ? <tr><td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>No support tickets registered.</td></tr> :
                    tickets.map(t => (
                      <tr key={t.id} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#64748b' }}>#{t.id}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{t.customer_name}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}><div style={{ fontWeight: 600 }}>{t.subject}</div><div style={{ fontSize: '0.78rem', color: '#64748b' }}>{t.description}</div></td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{badge(t.status)}</td>
                        <td style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9' }}>{t.assigned_tech_name || 'Unassigned'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>

        <footer style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem', borderTop: '1px solid #e2e8f0', background: '#ffffff' }}>
          © 2026 Solar ERP. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

// Stub – old AdminDashboard no longer used, kept for compatibility
function AdminDashboard() { return null; }
function CustomerDashboard() { return null; }
function TechnicianDashboard() { return null; }
function SalesExecutiveDashboard() { return null; }
function CustomerCareDashboard() { return null; }
function EmployeeAttendanceLeave() { return null; }
function AdminAttendanceLeave() { return null; }
function DashboardCard() { return null; }
