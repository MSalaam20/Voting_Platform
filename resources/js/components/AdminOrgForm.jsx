
import React, { useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function AdminOrgForm({ onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [logo, setLogo] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [inviteDomain, setInviteDomain] = useState('');
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const uploadLogo = async () => {
    if (!logoFile) return null;
    const form = new FormData();
    form.append('logo', logoFile);
    const { data } = await api.post('/uploads/org-logo', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null); setErr(null);
    try {
      let uploadedLogoUrl = logo;
      if (logoFile) uploadedLogoUrl = await uploadLogo();
      const { data } = await api.post('/organizations', {
        name,
        email: email || null,
        phone: phone || null,
        address: address || null,
        logo_url: uploadedLogoUrl || null,
        invite_domain: inviteDomain || null,
      });
      setMsg('Organization created');
      setName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setLogo('');
      setLogoFile(null);
      setInviteDomain('');
      onCreated?.(data);
    } catch (error) {
      setErr(error.response?.data?.error || 'Create failed');
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-10 space-y-6">
      <h3 className="text-2xl font-semibold text-center text-gray-900 mb-4 tracking-tight">Create Organization</h3>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <div>
        <label className="block text-base font-medium text-gray-800 mb-1">Name</label>
        <input value={name} onChange={e => setName(e.target.value)} required className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900 placeholder-gray-400 transition" title="The official name of the organization." />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-base font-medium text-gray-800 mb-1">Contact Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900 placeholder-gray-400 transition" title="Primary contact email for the organization." />
        </div>
        <div>
          <label className="block text-base font-medium text-gray-800 mb-1">Contact Phone</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900 placeholder-gray-400 transition" title="Primary contact phone number for the organization." />
        </div>
      </div>
      <div>
        <label className="block text-base font-medium text-gray-800 mb-1">Address</label>
        <input value={address} onChange={e => setAddress(e.target.value)} className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900 placeholder-gray-400 transition" title="Physical or mailing address of the organization." />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-base font-medium text-gray-800 mb-1">Logo URL</label>
          <input value={logo} onChange={e => setLogo(e.target.value)} placeholder="https://..." className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900 placeholder-gray-400 transition" title="URL to the organization's logo image (optional)." />
        </div>
        <div>
          <label className="block text-base font-medium text-gray-800 mb-1">Or Upload Logo</label>
          <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-blue-700 hover:file:bg-blue-50" title="Upload a logo image for the organization (optional)." />
        </div>
      </div>
      <div>
        <label className="block text-base font-medium text-gray-800 mb-1">Invitation Domain <span className='text-xs text-gray-400'>(optional, e.g. vote.acme.org)</span></label>
        <input value={inviteDomain} onChange={e => setInviteDomain(e.target.value)} placeholder="vote.acme.org" className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900 placeholder-gray-400 transition" title="Custom domain for voter invitations (optional)." />
      </div>
      <button type="submit" className="w-full py-2 px-4 bg-blue-600 text-white font-semibold rounded-md shadow hover:bg-blue-700 transition text-base">Create</button>
    </form>
  );
}
