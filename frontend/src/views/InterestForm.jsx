import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function InterestForm() {
  const navigate = useNavigate();
  const { api, user } = useContext(AuthContext);
  const [formData, setFormData] = useState({ name: user?.username || '', email: user?.email || '', phone: '', interest_details: '' });
  const [submitted, setSubmitted] = useState(false);

  if (user?.role !== 'CUSTOMER') {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>You are not authorized to view this page.</div>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('leads/', formData);
      setSubmitted(true);
    } catch (err) {
      console.error("Error submitting lead", err);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-panel animate-fade-in" style={{ padding: '3rem', width: '100%', maxWidth: '600px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Show Your Interest</h2>
        
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', color: 'var(--success)' }}>
            <h3>Thank you!</h3>
            <p>Your interest has been recorded. Our sales executive will contact you shortly.</p>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Go to Dashboard</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input required type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" />
            </div>
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input required type="email" className="input-field" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
            </div>
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <input required type="text" className="input-field" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 234 567 890" />
            </div>
            <div className="input-group">
              <label className="input-label">How can we help you?</label>
              <textarea required className="input-field" rows="4" value={formData.interest_details} onChange={e => setFormData({...formData, interest_details: e.target.value})} placeholder="I am interested in installing solar panels for my 3-bedroom house..."></textarea>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit Request</button>
              <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-secondary" style={{ flex: 1 }}>Skip to Dashboard</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
