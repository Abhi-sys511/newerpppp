import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="glass-panel" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <h2 style={{ margin: 0, color: 'var(--primary)' }}>Solar ERP</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Logged in as <strong>{user.username}</strong> ({user.role})</span>
          <button onClick={handleLogout} className="btn" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-main)' }}>Logout</button>
        </div>
      </header>
      
      <main className="container animate-fade-in" style={{ flex: 1, padding: '2rem 24px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome to your workspace, {user.username}.</p>
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          {user.role === 'ADMIN' && (
            <AdminDashboard />
          )}

          {user.role === 'SALES_EXECUTIVE' && (
            <SalesExecutiveDashboard />
          )}

          {user.role === 'TECHNICIAN' && (
            <>
              <DashboardCard title="Assigned Projects" desc="View your upcoming and ongoing installations." />
              <DashboardCard title="Update Status" desc="Mark projects as completed." />
            </>
          )}

          {user.role === 'CUSTOMER_CARE' && (
            <>
              <DashboardCard title="Open Tickets" desc="View and respond to customer issues." />
            </>
          )}

          {user.role === 'CUSTOMER' && (
            <>
              <DashboardCard title="Show Your Interest" desc="Request a quote or contact sales." onClick={() => navigate('/interest')} />
              <DashboardCard title="My Quotations" desc="Review and accept pending quotations." />
              <DashboardCard title="My Projects" desc="Track the status of your solar installation." />
              <DashboardCard title="Invoices" desc="View and pay your bills." />
              <DashboardCard title="Raise Ticket" desc="Report an issue or ask a question." />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardCard({ title, desc, onClick }) {
  return (
    <div className="glass-panel" style={{ padding: '2rem', transition: 'var(--transition)', cursor: 'pointer' }} 
         onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'}
         onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
         onClick={onClick}>
      <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
    </div>
  );
}

function SalesExecutiveDashboard() {
  const { api } = useContext(AuthContext);
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [quoteData, setQuoteData] = useState({ items_description: '', total_amount: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await api.get('leads/');
      setLeads(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateQuote = async (e) => {
    e.preventDefault();
    try {
      await api.post('quotations/', {
        lead: selectedLead.id,
        items_description: quoteData.items_description,
        total_amount: quoteData.total_amount
      });
      setMsg('Quotation generated successfully!');
      setSelectedLead(null);
      setQuoteData({ items_description: '', total_amount: '' });
    } catch (err) {
      setMsg('Error generating quotation.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <h2 style={{ marginBottom: '1rem' }}>My Assigned Leads</h2>
      {msg && <div style={{ marginBottom: '1rem', color: 'var(--success)' }}>{msg}</div>}
      
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
        {leads.length === 0 ? (
          <p>No leads assigned yet.</p>
        ) : (
          leads.map(lead => (
            <div key={lead.id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ color: 'var(--primary)' }}>{lead.name}</h3>
              <p><strong>Email:</strong> {lead.email}</p>
              <p><strong>Phone:</strong> {lead.phone}</p>
              <p style={{ marginTop: '0.5rem', marginBottom: '1rem' }}><strong>Interest:</strong> {lead.interest_details}</p>
              
              {selectedLead?.id === lead.id ? (
                <form onSubmit={handleGenerateQuote} style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)' }}>
                  <h4 style={{ marginBottom: '0.5rem' }}>Generate Quotation</h4>
                  <div className="input-group" style={{ marginBottom: '0.5rem' }}>
                    <textarea required className="input-field" rows="2" placeholder="Items / System Description"
                      value={quoteData.items_description} onChange={e => setQuoteData({...quoteData, items_description: e.target.value})} />
                  </div>
                  <div className="input-group" style={{ marginBottom: '0.5rem' }}>
                    <input required type="number" step="0.01" className="input-field" placeholder="Total Amount ($)"
                      value={quoteData.total_amount} onChange={e => setQuoteData({...quoteData, total_amount: e.target.value})} />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Send</button>
                    <button type="button" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }} onClick={() => setSelectedLead(null)}>Cancel</button>
                  </div>
                </form>
              ) : (
                <button onClick={() => setSelectedLead(lead)} className="btn btn-primary">
                  Generate Quotation
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { api } = useContext(AuthContext);
  const [stats, setStats] = useState({ leads: 0, quotations: 0, projects: 0, tickets: 0 });
  const [leads, setLeads] = useState([]);
  
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'SALES_EXECUTIVE' });
  const [userMsg, setUserMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [leadsRes, quotesRes, projRes, ticketsRes] = await Promise.all([
        api.get('leads/'),
        api.get('quotations/'),
        api.get('projects/'),
        api.get('tickets/')
      ]);
      setStats({
        leads: leadsRes.data.length,
        quotations: quotesRes.data.length,
        projects: projRes.data.length,
        tickets: ticketsRes.data.length
      });
      setLeads(leadsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('auth/register/', newUser);
      setUserMsg(`User ${newUser.username} created successfully!`);
      setNewUser({ username: '', email: '', password: '', role: 'SALES_EXECUTIVE' });
    } catch (err) {
      setUserMsg('Failed to create user. Please check details.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <h2 style={{ marginBottom: '1rem' }}>System Overview</h2>
      
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '2rem' }}>
        <DashboardCard title="Total Leads" desc={stats.leads} />
        <DashboardCard title="Quotations" desc={stats.quotations} />
        <DashboardCard title="Active Projects" desc={stats.projects} />
        <DashboardCard title="Support Tickets" desc={stats.tickets} />
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Create Staff User</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        {userMsg && <div style={{ marginBottom: '1rem', color: userMsg.includes('Failed') ? 'var(--danger)' : 'var(--success)' }}>{userMsg}</div>}
        <form onSubmit={handleCreateUser} className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Username</label>
            <input required type="text" className="input-field" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Email</label>
            <input required type="email" className="input-field" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Password</label>
            <input required type="password" className="input-field" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Role</label>
            <select className="input-field" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
              <option value="SALES_EXECUTIVE">Sales Executive</option>
              <option value="TECHNICIAN">Technician</option>
              <option value="CUSTOMER_CARE">Customer Care</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: '42px', minWidth: '120px' }}>Create User</button>
        </form>
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Recent Leads</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Assigned To</th>
            </tr>
          </thead>
          <tbody>
            {leads.slice(0, 5).map(lead => (
              <tr key={lead.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{lead.name}</td>
                <td style={{ padding: '1rem' }}>{lead.email}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: lead.status === 'PENDING' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: lead.status === 'PENDING' ? 'var(--danger)' : 'var(--success)'
                  }}>
                    {lead.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>{lead.assigned_sales_exec || 'Unassigned'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No leads found.</p>}
      </div>
    </div>
  );
}
