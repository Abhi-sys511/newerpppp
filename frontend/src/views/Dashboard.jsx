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
              <TechnicianDashboard />
            </>
          )}

          {user.role === 'CUSTOMER_CARE' && (
            <>
              <DashboardCard title="Open Tickets" desc="View and respond to customer issues." />
              <CustomerCareDashboard />
            </>
          )}

          {user.role === 'CUSTOMER' && (
            <>
              <DashboardCard title="Show Your Interest" desc="Request a quote or contact sales." onClick={() => navigate('/interest')} />
              <DashboardCard title="My Quotations" desc="Review and accept pending quotations." />
              <DashboardCard title="My Projects" desc="Track the status of your solar installation." />
              <DashboardCard title="Invoices" desc="View and pay your bills." />
              <DashboardCard title="Raise Ticket" desc="Report an issue or ask a question." />
              <CustomerDashboard />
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

function CustomerDashboard() {
  const { api } = useContext(AuthContext);
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [msg, setMsg] = useState('');
  
  // Ticket form state
  const [ticketProj, setTicketProj] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');

  useEffect(() => {
    fetchQuotations();
    fetchProjects();
    fetchInvoices();
    fetchTickets();
  }, []);

  const fetchQuotations = async () => {
    try {
      const res = await api.get('quotations/');
      setQuotations(res.data);
    } catch (err) {
      console.error("Error fetching quotations", err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await api.get('projects/');
      setProjects(res.data);
    } catch (err) {
      console.error("Error fetching projects", err);
    }
  };

  const fetchInvoices = async () => {
    try {
      const res = await api.get('invoices/');
      setInvoices(res.data);
    } catch (err) {
      console.error("Error fetching invoices", err);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await api.get('tickets/');
      setTickets(res.data);
    } catch (err) {
      console.error("Error fetching tickets", err);
    }
  };

  const handleUpdateStatus = async (quoteId, newStatus) => {
    try {
      await api.patch(`quotations/${quoteId}/`, { status: newStatus });
      setMsg(`Quotation ${newStatus.toLowerCase()} successfully!`);
      fetchQuotations();
      fetchProjects();
    } catch (err) {
      setMsg('Failed to update quotation status.');
    }
  };

  const handlePayInvoice = async (invoiceId) => {
    try {
      await api.patch(`invoices/${invoiceId}/`, { status: 'PAID' });
      setMsg('Invoice paid successfully!');
      fetchInvoices();
    } catch (err) {
      setMsg('Failed to pay invoice.');
    }
  };

  const handleRaiseTicket = async (e) => {
    e.preventDefault();
    if (!ticketProj) {
      setMsg('Please select a completed project.');
      return;
    }
    try {
      await api.post('tickets/', {
        project: ticketProj,
        subject: ticketSubject,
        description: ticketDesc
      });
      setMsg('Support ticket raised successfully!');
      setTicketProj('');
      setTicketSubject('');
      setTicketDesc('');
      fetchTickets();
    } catch (err) {
      const errData = err.response?.data;
      if (errData && errData.non_field_errors) {
        setMsg(errData.non_field_errors[0]);
      } else {
        setMsg('Failed to raise support ticket.');
      }
    }
  };

  const completedProjects = projects.filter(p => p.status === 'COMPLETED');

  return (
    <div style={{ gridColumn: '1 / -1', marginTop: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>My Quotations</h2>
      {msg && <div style={{ marginBottom: '1rem', color: msg.includes('Failed') || msg.includes('error') || msg.includes('only') ? 'var(--danger)' : 'var(--success)' }}>{msg}</div>}
      
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Amount</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotations.map(quote => (
              <tr key={quote.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{quote.id}</td>
                <td style={{ padding: '1rem' }}>{quote.items_description}</td>
                <td style={{ padding: '1rem' }}>${quote.total_amount}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: quote.status === 'PENDING' ? 'rgba(245, 158, 11, 0.2)' : quote.status === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: quote.status === 'PENDING' ? '#f59e0b' : quote.status === 'ACCEPTED' ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {quote.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {quote.status === 'PENDING' ? (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleUpdateStatus(quote.id, 'ACCEPTED')} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Approve</button>
                      <button onClick={() => handleUpdateStatus(quote.id, 'REJECTED')} className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Reject</button>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No actions available</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {quotations.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No quotations found.</p>}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>My Projects</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Technician</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(proj => (
              <tr key={proj.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{proj.id}</td>
                <td style={{ padding: '1rem' }}>{proj.technician_name || 'Unassigned'}</td>
                <td style={{ padding: '1rem' }}>{proj.quotation_description}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: proj.status === 'SCHEDULED' ? 'rgba(59, 130, 246, 0.2)' : proj.status === 'IN_PROGRESS' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: proj.status === 'SCHEDULED' ? 'var(--primary)' : proj.status === 'IN_PROGRESS' ? '#f59e0b' : 'var(--success)'
                  }}>
                    {proj.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {projects.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No active projects yet.</p>}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>My Invoices</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Amount</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(inv => (
              <tr key={inv.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{inv.id}</td>
                <td style={{ padding: '1rem' }}>{inv.project_description}</td>
                <td style={{ padding: '1rem' }}>${inv.amount}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: inv.status === 'UNPAID' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: inv.status === 'UNPAID' ? 'var(--danger)' : 'var(--success)'
                  }}>
                    {inv.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {inv.status === 'UNPAID' ? (
                    <button onClick={() => handlePayInvoice(inv.id)} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Pay Now</button>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Invoice Paid</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No invoices found.</p>}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem', alignItems: 'start' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Raise Support Ticket</h2>
          <form onSubmit={handleRaiseTicket}>
            <div className="input-group">
              <label className="input-label">Completed Project</label>
              <select className="input-field" required value={ticketProj} onChange={e => setTicketProj(e.target.value)}>
                <option value="">Select Project</option>
                {completedProjects.map(proj => (
                  <option key={proj.id} value={proj.id}>Project #{proj.id} ({proj.quotation_description})</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Subject</label>
              <input type="text" className="input-field" required placeholder="Subject / Summary" value={ticketSubject} onChange={e => setTicketSubject(e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input-field" rows="3" required placeholder="Describe your issue..." value={ticketDesc} onChange={e => setTicketDesc(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Ticket</button>
          </form>
        </div>

        <div>
          <h2 style={{ marginBottom: '1rem' }}>My Support Tickets</h2>
          <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1rem' }}>ID</th>
                  <th style={{ padding: '1rem' }}>Subject</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem' }}>Installer</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem' }}>#{t.id}</td>
                    <td style={{ padding: '1rem' }}>
                      <strong>{t.subject}</strong>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.description}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                        background: t.status === 'OPEN' ? 'rgba(59, 130, 246, 0.2)' : t.status === 'ASSIGNED' ? 'rgba(99, 102, 241, 0.2)' : t.status === 'IN_PROGRESS' ? 'rgba(245, 158, 11, 0.2)' : t.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                        color: t.status === 'OPEN' ? 'var(--primary)' : t.status === 'ASSIGNED' ? '#6366f1' : t.status === 'IN_PROGRESS' ? '#f59e0b' : t.status === 'COMPLETED' ? 'var(--success)' : 'var(--text-muted)'
                      }}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>{t.assigned_tech_name || 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {tickets.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No support tickets raised yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function TechnicianDashboard() {
  const { api } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchProjects();
    fetchTickets();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('projects/');
      setProjects(res.data);
    } catch (err) {
      console.error("Error fetching projects", err);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await api.get('tickets/');
      setTickets(res.data);
    } catch (err) {
      console.error("Error fetching tickets", err);
    }
  };

  const handleUpdateStatus = async (projId, newStatus) => {
    try {
      await api.patch(`projects/${projId}/`, { status: newStatus });
      setMsg(`Project status updated to ${newStatus.toLowerCase()}!`);
      fetchProjects();
    } catch (err) {
      setMsg('Failed to update project status.');
    }
  };

  const handleUpdateTicketStatus = async (ticketId, newStatus) => {
    try {
      await api.patch(`tickets/${ticketId}/`, { status: newStatus });
      setMsg(`Ticket status updated to ${newStatus.toLowerCase()}!`);
      fetchTickets();
    } catch (err) {
      setMsg('Failed to update ticket status.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1', marginTop: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>My Assigned Projects</h2>
      {msg && <div style={{ marginBottom: '1rem', color: msg.includes('Failed') ? 'var(--danger)' : 'var(--success)' }}>{msg}</div>}
      
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(proj => (
              <tr key={proj.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{proj.id}</td>
                <td style={{ padding: '1rem' }}>{proj.customer_name}</td>
                <td style={{ padding: '1rem' }}>{proj.quotation_description}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: proj.status === 'SCHEDULED' ? 'rgba(59, 130, 246, 0.2)' : proj.status === 'IN_PROGRESS' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: proj.status === 'SCHEDULED' ? 'var(--primary)' : proj.status === 'IN_PROGRESS' ? '#f59e0b' : 'var(--success)'
                  }}>
                    {proj.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {proj.status === 'SCHEDULED' && (
                      <button onClick={() => handleUpdateStatus(proj.id, 'IN_PROGRESS')} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Start Install</button>
                    )}
                    {proj.status === 'IN_PROGRESS' && (
                      <button onClick={() => handleUpdateStatus(proj.id, 'COMPLETED')} className="btn btn-success" style={{ padding: '4px 12px', fontSize: '0.8rem', background: 'var(--success)', color: 'white' }}>Complete</button>
                    )}
                    {proj.status === 'COMPLETED' && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Project Completed</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {projects.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No projects assigned yet.</p>}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>My Support Tickets</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Subject / Issue</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{t.id}</td>
                <td style={{ padding: '1rem' }}>{t.customer_name}</td>
                <td style={{ padding: '1rem' }}>
                  <strong>{t.subject}</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.description}</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: t.status === 'ASSIGNED' ? 'rgba(99, 102, 241, 0.2)' : t.status === 'IN_PROGRESS' ? 'rgba(245, 158, 11, 0.2)' : t.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                    color: t.status === 'ASSIGNED' ? '#6366f1' : t.status === 'IN_PROGRESS' ? '#f59e0b' : t.status === 'COMPLETED' ? 'var(--success)' : 'var(--text-muted)'
                  }}>
                    {t.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {t.status === 'ASSIGNED' && (
                      <button onClick={() => handleUpdateTicketStatus(t.id, 'IN_PROGRESS')} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Start Work</button>
                    )}
                    {t.status === 'IN_PROGRESS' && (
                      <button onClick={() => handleUpdateTicketStatus(t.id, 'COMPLETED')} className="btn btn-success" style={{ padding: '4px 12px', fontSize: '0.8rem', background: 'var(--success)', color: 'white' }}>Complete Ticket</button>
                    )}
                    {t.status === 'COMPLETED' && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Awaiting closure</span>
                    )}
                    {t.status === 'CLOSED' && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Ticket Closed</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tickets.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No support tickets assigned yet.</p>}
      </div>
      <EmployeeAttendanceLeave />
    </div>
  );
}

function SalesExecutiveDashboard() {
  const { api } = useContext(AuthContext);
  const [leads, setLeads] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [quoteData, setQuoteData] = useState({ items_description: '', total_amount: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchLeads();
    fetchQuotations();
    fetchProjects();
    fetchInvoices();
    fetchTickets();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await api.get('leads/');
      setLeads(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuotations = async () => {
    try {
      const res = await api.get('quotations/');
      setQuotations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await api.get('projects/');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchInvoices = async () => {
    try {
      const res = await api.get('invoices/');
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await api.get('tickets/');
      setTickets(res.data);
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
      fetchQuotations();
      fetchProjects();
      fetchInvoices();
      fetchTickets();
    } catch (err) {
      setMsg('Error generating quotation.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <h2 style={{ marginBottom: '1rem' }}>My Assigned Leads</h2>
      {msg && <div style={{ marginBottom: '1rem', color: msg.includes('Error') ? 'var(--danger)' : 'var(--success)' }}>{msg}</div>}
      
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', marginBottom: '2rem' }}>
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

      <h2 style={{ marginBottom: '1rem' }}>My Generated Quotations</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Lead Name</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Amount</th>
              <th style={{ padding: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {quotations.map(quote => (
              <tr key={quote.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{quote.id}</td>
                <td style={{ padding: '1rem' }}>{quote.lead_name || `Lead #${quote.lead}`}</td>
                <td style={{ padding: '1rem' }}>{quote.items_description}</td>
                <td style={{ padding: '1rem' }}>${quote.total_amount}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: quote.status === 'PENDING' ? 'rgba(245, 158, 11, 0.2)' : quote.status === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: quote.status === 'PENDING' ? '#f59e0b' : quote.status === 'ACCEPTED' ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {quote.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {quotations.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No quotations generated yet.</p>}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Assigned Projects</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Technician</th>
              <th style={{ padding: '1rem' }}>Description</th>
              <th style={{ padding: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(proj => (
              <tr key={proj.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{proj.id}</td>
                <td style={{ padding: '1rem' }}>{proj.customer_name}</td>
                <td style={{ padding: '1rem' }}>{proj.technician_name || 'Unassigned'}</td>
                <td style={{ padding: '1rem' }}>{proj.quotation_description}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: proj.status === 'SCHEDULED' ? 'rgba(59, 130, 246, 0.2)' : proj.status === 'IN_PROGRESS' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: proj.status === 'SCHEDULED' ? 'var(--primary)' : proj.status === 'IN_PROGRESS' ? '#f59e0b' : 'var(--success)'
                  }}>
                    {proj.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {projects.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No active projects yet.</p>}
      </div>
      <EmployeeAttendanceLeave />
    </div>
  );
}

function AdminDashboard() {
  const { api } = useContext(AuthContext);
  const [stats, setStats] = useState({ leads: 0, quotations: 0, projects: 0, tickets: 0 });
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'SALES_EXECUTIVE' });
  const [userMsg, setUserMsg] = useState('');

  useEffect(() => {
    fetchData();
    fetchUsers();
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

  const fetchUsers = async () => {
    try {
      const res = await api.get('users/');
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users", err);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('auth/register/', newUser);
      setUserMsg(`User ${newUser.username} created successfully!`);
      setNewUser({ username: '', email: '', password: '', role: 'SALES_EXECUTIVE' });
      fetchUsers();
    } catch (err) {
      setUserMsg('Failed to create user. Please check details.');
    }
  };

  const employees = users.filter(u => ['SALES_EXECUTIVE', 'TECHNICIAN', 'CUSTOMER_CARE'].includes(u.role));
  const customers = users.filter(u => u.role === 'CUSTOMER');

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

      {/* Employees Section */}
      <h2 style={{ marginBottom: '1rem' }}>Employees</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Username</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem' }}>Phone Number</th>
              <th style={{ padding: '1rem' }}>Employee ID</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{emp.name || '-'}</td>
                <td style={{ padding: '1rem' }}>{emp.username}</td>
                <td style={{ padding: '1rem' }}>{emp.email}</td>
                <td style={{ padding: '1rem' }}>{emp.role}</td>
                <td style={{ padding: '1rem' }}>{emp.phone || '-'}</td>
                <td style={{ padding: '1rem' }}>{emp.employee_id || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {employees.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No employees found.</p>}
      </div>

      {/* Customers Section */}
      <h2 style={{ marginBottom: '1rem' }}>Customers</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Username</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Phone Number</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(cust => (
              <tr key={cust.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{cust.name || '-'}</td>
                <td style={{ padding: '1rem' }}>{cust.username}</td>
                <td style={{ padding: '1rem' }}>{cust.email}</td>
                <td style={{ padding: '1rem' }}>{cust.phone || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No customers found.</p>}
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
      <AdminAttendanceLeave />
    </div>
  );
}

function CustomerCareDashboard() {
  const { api } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchTickets();
    fetchProjects();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await api.get('tickets/');
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await api.get('projects/');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignTicket = async (ticketId, projectId) => {
    const proj = projects.find(p => p.id === projectId);
    if (!proj || !proj.technician) {
      setMsg('Error: No installer is assigned to this project yet.');
      return;
    }
    try {
      await api.patch(`tickets/${ticketId}/`, {
        assigned_tech: proj.technician,
        status: 'ASSIGNED'
      });
      setMsg(`Ticket assigned to installer ${proj.technician_name} successfully!`);
      fetchTickets();
    } catch (err) {
      setMsg('Failed to assign ticket.');
    }
  };

  const handleCloseTicket = async (ticketId) => {
    try {
      await api.patch(`tickets/${ticketId}/`, { status: 'CLOSED' });
      setMsg('Ticket verified and closed successfully!');
      fetchTickets();
    } catch (err) {
      setMsg('Failed to close ticket.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1', marginTop: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Support Tickets Workspace</h2>
      {msg && <div style={{ marginBottom: '1rem', color: msg.includes('Failed') || msg.includes('Error') ? 'var(--danger)' : 'var(--success)' }}>{msg}</div>}
      
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Subject / Description</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Installer</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{t.id}</td>
                <td style={{ padding: '1rem' }}>{t.customer_name}</td>
                <td style={{ padding: '1rem' }}>
                  <strong>{t.subject}</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.description}</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: t.status === 'OPEN' ? 'rgba(59, 130, 246, 0.2)' : t.status === 'ASSIGNED' ? 'rgba(99, 102, 241, 0.2)' : t.status === 'IN_PROGRESS' ? 'rgba(245, 158, 11, 0.2)' : t.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                    color: t.status === 'OPEN' ? 'var(--primary)' : t.status === 'ASSIGNED' ? '#6366f1' : t.status === 'IN_PROGRESS' ? '#f59e0b' : t.status === 'COMPLETED' ? 'var(--success)' : 'var(--text-muted)'
                  }}>
                    {t.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>{t.assigned_tech_name || 'Unassigned'}</td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {t.status === 'OPEN' && (
                      <button onClick={() => handleAssignTicket(t.id, t.project)} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Assign Installer</button>
                    )}
                    {t.status === 'COMPLETED' && (
                      <button onClick={() => handleCloseTicket(t.id)} className="btn btn-success" style={{ padding: '4px 12px', fontSize: '0.8rem', background: 'var(--success)', color: 'white' }}>Verify & Close</button>
                    )}
                    {t.status === 'ASSIGNED' && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Awaiting tech start</span>}
                    {t.status === 'IN_PROGRESS' && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Work in progress</span>}
                    {t.status === 'CLOSED' && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Closed</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tickets.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No tickets in system.</p>}
      </div>
      <EmployeeAttendanceLeave />
    </div>
  );
}

function EmployeeAttendanceLeave() {
  const { api } = useContext(AuthContext);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);
  const [checkInTime, setCheckInTime] = useState('');
  const [attMsg, setAttMsg] = useState('');
  const [leaveMsg, setLeaveMsg] = useState('');

  const [leaveForm, setLeaveForm] = useState({
    from_date: '',
    to_date: '',
    leave_type: 'SICK',
    subject: '',
    reason: ''
  });

  const getLocalDateString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
  };

  useEffect(() => {
    fetchAttendance();
    fetchLeaves();
  }, []);

  const fetchAttendance = async () => {
    try {
      const res = await api.get('attendance/');
      setAttendance(res.data);
      const todayStr = getLocalDateString();
      const todayRecord = res.data.find(rec => rec.date === todayStr);
      if (todayRecord) {
        setHasCheckedInToday(true);
        setCheckInTime(todayRecord.check_in_time);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeaves = async () => {
    try {
      const res = await api.get('leaves/');
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckIn = async () => {
    const todayStr = getLocalDateString();
    try {
      const res = await api.post('attendance/', { date: todayStr });
      setAttMsg('Checked in successfully!');
      setHasCheckedInToday(true);
      setCheckInTime(res.data.check_in_time);
      fetchAttendance();
    } catch (err) {
      setAttMsg('Failed to check in or already checked in.');
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (leaveForm.from_date > leaveForm.to_date) {
      setLeaveMsg('Error: From Date cannot be after To Date.');
      return;
    }
    try {
      await api.post('leaves/', leaveForm);
      setLeaveMsg('Leave request submitted successfully!');
      setLeaveForm({
        from_date: '',
        to_date: '',
        leave_type: 'SICK',
        subject: '',
        reason: ''
      });
      fetchLeaves();
    } catch (err) {
      setLeaveMsg('Failed to submit leave request.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1', marginTop: '2rem' }}>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Daily Attendance Check-In</h3>
          {attMsg && <div style={{ marginBottom: '1rem', color: attMsg.includes('Failed') ? 'var(--danger)' : 'var(--success)' }}>{attMsg}</div>}
          {hasCheckedInToday ? (
            <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ color: 'var(--success)', fontWeight: 'bold', margin: 0 }}>✓ Checked In for Today</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem', margin: 0 }}>Check-In Time: {checkInTime}</p>
            </div>
          ) : (
            <button onClick={handleCheckIn} className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '1rem', width: '100%' }}>
              Mark Attendance (Check In)
            </button>
          )}
          
          <h4 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Recent Check-Ins</h4>
          <div style={{ maxHeight: '150px', overflowY: 'auto', background: 'rgba(0,0,0,0.1)', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
            {attendance.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>No check-ins recorded.</p>
            ) : (
              attendance.map(a => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.9rem' }}>
                  <span>{a.date}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{a.check_in_time}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Apply for Leave</h3>
          {leaveMsg && <div style={{ marginBottom: '1rem', color: leaveMsg.includes('Failed') || leaveMsg.includes('Error') ? 'var(--danger)' : 'var(--success)' }}>{leaveMsg}</div>}
          <form onSubmit={handleApplyLeave} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label className="input-label">From Date</label>
                <input required type="date" className="input-field" value={leaveForm.from_date} onChange={e => setLeaveForm({...leaveForm, from_date: e.target.value})} />
              </div>
              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label className="input-label">To Date</label>
                <input required type="date" className="input-field" value={leaveForm.to_date} onChange={e => setLeaveForm({...leaveForm, to_date: e.target.value})} />
              </div>
            </div>
            
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Leave Type</label>
              <select className="input-field" value={leaveForm.leave_type} onChange={e => setLeaveForm({...leaveForm, leave_type: e.target.value})}>
                <option value="SICK">Sick Leave</option>
                <option value="CASUAL">Casual Leave</option>
                <option value="ANNUAL">Annual Leave</option>
              </select>
            </div>

            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Subject</label>
              <input required type="text" className="input-field" placeholder="Brief subject/title" value={leaveForm.subject} onChange={e => setLeaveForm({...leaveForm, subject: e.target.value})} />
            </div>

            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Reason / Remarks</label>
              <textarea required className="input-field" rows="2" placeholder="Detail reason for leave request" value={leaveForm.reason} onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})} />
            </div>

            <button type="submit" className="btn btn-primary">Submit Leave Request</button>
          </form>
        </div>

      </div>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>My Leave Requests</h3>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Dates</th>
              <th style={{ padding: '1rem' }}>Type</th>
              <th style={{ padding: '1rem' }}>Subject / Reason</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Admin Remarks</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map(l => (
              <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>
                  <div>{l.from_date} to {l.to_date}</div>
                </td>
                <td style={{ padding: '1rem' }}>{l.leave_type}</td>
                <td style={{ padding: '1rem' }}>
                  <strong>{l.subject}</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{l.reason}</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: l.status === 'PENDING' ? 'rgba(245, 158, 11, 0.2)' : l.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: l.status === 'PENDING' ? '#f59e0b' : l.status === 'APPROVED' ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {l.status}
                  </span>
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                  {l.admin_remarks || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leaves.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No leave requests submitted yet.</p>}
      </div>
    </div>
  );
}

function AdminAttendanceLeave() {
  const { api } = useContext(AuthContext);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchAttendance();
    fetchLeaves();
  }, []);

  const fetchAttendance = async () => {
    try {
      const res = await api.get('attendance/');
      setAttendance(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeaves = async () => {
    try {
      const res = await api.get('leaves/');
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDecision = async (id, status) => {
    try {
      await api.patch(`leaves/${id}/`, {
        status: status,
        admin_remarks: remarks[id] || ''
      });
      setMsg(`Leave request ${status.toLowerCase()} successfully!`);
      setRemarks(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      fetchLeaves();
    } catch (err) {
      setMsg('Failed to update leave request status.');
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1', marginTop: '2rem' }}>
      {msg && <div style={{ marginBottom: '1rem', color: msg.includes('Failed') ? 'var(--danger)' : 'var(--success)' }}>{msg}</div>}
      
      <h2 style={{ marginBottom: '1rem' }}>Employee Attendance Log</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto', marginBottom: '2rem', maxHeight: '300px' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Employee</th>
              <th style={{ padding: '1rem' }}>Date</th>
              <th style={{ padding: '1rem' }}>Check-In Time</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map(a => (
              <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>#{a.id}</td>
                <td style={{ padding: '1rem' }}>{a.employee_name}</td>
                <td style={{ padding: '1rem' }}>{a.date}</td>
                <td style={{ padding: '1rem' }}>{a.check_in_time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {attendance.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No attendance check-ins recorded yet.</p>}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Employee Leave Requests</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Employee</th>
              <th style={{ padding: '1rem' }}>Dates</th>
              <th style={{ padding: '1rem' }}>Type</th>
              <th style={{ padding: '1rem' }}>Subject / Reason</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Admin Remarks / Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map(l => (
              <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '1rem' }}>{l.employee_name}</td>
                <td style={{ padding: '1rem' }}>{l.from_date} to {l.to_date}</td>
                <td style={{ padding: '1rem' }}>{l.leave_type}</td>
                <td style={{ padding: '1rem' }}>
                  <strong>{l.subject}</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{l.reason}</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                    background: l.status === 'PENDING' ? 'rgba(245, 158, 11, 0.2)' : l.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: l.status === 'PENDING' ? '#f59e0b' : l.status === 'APPROVED' ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {l.status}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {l.status === 'PENDING' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '200px' }}>
                      <input type="text" className="input-field" style={{ marginBottom: 0, padding: '4px 8px', fontSize: '0.85rem' }} placeholder="Add remarks..." value={remarks[l.id] || ''} onChange={e => setRemarks({ ...remarks, [l.id]: e.target.value })} />
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleDecision(l.id, 'APPROVED')} className="btn btn-success" style={{ padding: '4px 12px', fontSize: '0.8rem', background: 'var(--success)', color: 'white', flex: 1 }}>Approve</button>
                        <button onClick={() => handleDecision(l.id, 'REJECTED')} className="btn btn-danger" style={{ padding: '4px 12px', fontSize: '0.8rem', flex: 1 }}>Reject</button>
                      </div>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>{l.admin_remarks || '-'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leaves.length === 0 && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No leave requests found.</p>}
      </div>
    </div>
  );
}
