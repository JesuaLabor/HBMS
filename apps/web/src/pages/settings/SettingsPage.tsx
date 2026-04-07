import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/auth.store';
import { api } from '../../lib/api';
import { Camera, Building2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const qc = useQueryClient();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [propForm, setPropForm] = useState({ name: '', address: '', description: '' });
  const [editingProp, setEditingProp] = useState<any>(null);
  const [prefs, setPrefs] = useState<any>(user?.notificationPrefs || {
    payments: true,
    maintenance: true,
    messages: true,
    announcements: true
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => api.get('/properties').then(r => r.data.data),
  });

  const uploadPhoto = useMutation({
    mutationFn: () => {
      if (!photoFile || !user) throw new Error('No file');
      const fd = new FormData();
      fd.append('photo', photoFile);
      return api.patch(`/users/${user.id}/photo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: ({ data }) => {
      setUser({ ...user!, profilePhoto: data.data.profilePhoto });
      setPhotoFile(null);
      setPreview(null);
      toast.success('Profile photo updated!');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Upload failed'),
  });

  const saveProp = useMutation({
    mutationFn: () => editingProp
      ? api.patch(`/properties/${editingProp.id}`, propForm)
      : api.post('/properties', propForm),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] });
      setEditingProp(null);
      setPropForm({ name: '', address: '', description: '' });
      toast.success('Property saved!');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error saving property'),
  });

  const savePrefs = useMutation({
    mutationFn: (newPrefs: any) => api.patch(`/users/${user?.id}/prefs`, { notificationPrefs: newPrefs }),
    onSuccess: () => {
      setUser({ ...user!, notificationPrefs: prefs });
      toast.success('Preferences updated!');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Update failed'),
  });

  const togglePref = (key: string) => {
    const newPrefs = { ...prefs, [key]: !prefs[key] };
    setPrefs(newPrefs);
    savePrefs.mutate(newPrefs);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const startEditProp = (p: any) => {
    setEditingProp(p);
    setPropForm({ name: p.name, address: p.address, description: p.description ?? '' });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Manage your account and properties</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Profile Photo */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Profile Photo</h2>
          <div className="flex items-center gap-5">
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-2xl font-bold overflow-hidden">
                {preview || user?.profilePhoto
                  ? <img src={preview ?? user?.profilePhoto} className="w-20 h-20 object-cover" alt="" />
                  : user?.name?.charAt(0).toUpperCase()}
              </div>
              <label htmlFor="photo-input"
                className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                <Camera size={20} className="text-white" />
              </label>
              <input id="photo-input" type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </div>
            <div>
              <p className="font-medium text-white">{user?.name}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
              <p className="text-xs text-gray-500 mt-1 capitalize">{user?.role?.toLowerCase()}</p>
              <p className="text-xs text-primary-400 mt-2">Hover the avatar to change photo</p>
            </div>
          </div>
          {photoFile && (
            <button onClick={() => uploadPhoto.mutate()} disabled={uploadPhoto.isPending} className="btn-primary mt-4">
              {uploadPhoto.isPending ? 'Uploading…' : 'Save Photo'}
            </button>
          )}
        </div>

        {/* Account Info */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Account Information</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input opacity-60 cursor-not-allowed" defaultValue={user?.name} disabled />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input opacity-60 cursor-not-allowed" defaultValue={user?.email} disabled />
            </div>
            <div>
              <label className="label">Role</label>
              <input className="input opacity-60 capitalize cursor-not-allowed" defaultValue={user?.role?.toLowerCase()} disabled />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">Contact support to update your account details.</p>
        </div>

        {/* Notification Preferences */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Notification Preferences</h2>
          <div className="space-y-3">
            {[
              { key: 'payments', label: 'Payment Reminders', desc: 'Alerts for due dates and successful payments.' },
              { key: 'maintenance', label: 'Maintenance Updates', desc: 'Status changes on your submitted requests.' },
              { key: 'messages', label: 'Direct Messages', desc: 'Real-time alerts for new chat messages.' },
              { key: 'announcements', label: 'Property Announcements', desc: 'Broad broadcasts from the landlord.' },
            ].map((p) => (
              <div key={p.key} className="flex items-center justify-between p-4 rounded-2xl bg-surface-card border border-surface-border group hover:border-primary-500/30 transition-all">
                <div className="flex-1">
                  <p className="text-sm font-bold text-white group-hover:text-primary-400 transition-colors">{p.label}</p>
                  <p className="text-[10px] text-gray-500 font-medium">{p.desc}</p>
                </div>
                <button
                  onClick={() => togglePref(p.key)}
                  className={`w-10 h-5 rounded-full relative transition-colors duration-200 focus:outline-none ${prefs[p.key] ? 'bg-primary-600' : 'bg-gray-700'}`}
                >
                  <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all duration-200 ${prefs[p.key] ? 'left-5.5' : 'left-0.75'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Property Settings — only for OWNER/ADMIN */}
        {(user?.role === 'OWNER' || user?.role === 'ADMIN') && (
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Property Settings</h2>

            {/* List existing properties */}
            {properties.length > 0 && (
              <div className="space-y-3 mb-6">
                {properties.map((p: any) => (
                  <div key={p.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-colors cursor-pointer
                      ${editingProp?.id === p.id ? 'border-primary-500/50 bg-primary-600/10' : 'border-surface-border hover:border-primary-500/30'}`}
                    onClick={() => startEditProp(p)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary-600/20 flex items-center justify-center">
                        <Building2 size={15} className="text-primary-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.address}</p>
                      </div>
                    </div>
                    <span className="text-xs text-primary-400">{editingProp?.id === p.id ? 'Editing' : 'Click to edit'}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Edit / Add form */}
            <form onSubmit={e => { e.preventDefault(); saveProp.mutate(); }} className="space-y-4">
              <p className="text-sm font-medium text-gray-300">
                {editingProp ? `Editing: ${editingProp.name}` : '+ Add New Property'}
              </p>
              <div>
                <label className="label">Property Name</label>
                <input id="settings-prop-name" className="input" placeholder="Santos Boarding House"
                  value={propForm.name} onChange={e => setPropForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Full Address</label>
                <input id="settings-prop-address" className="input" placeholder="123 Mabini St, Quezon City"
                  value={propForm.address} onChange={e => setPropForm(f => ({ ...f, address: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Description / House Rules</label>
                <textarea id="settings-prop-desc" className="input h-24 resize-none" placeholder="Rules, amenities overview, contact info…"
                  value={propForm.description} onChange={e => setPropForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="flex gap-3">
                {editingProp && (
                  <button type="button" onClick={() => { setEditingProp(null); setPropForm({ name: '', address: '', description: '' }); }}
                    className="btn-secondary">Cancel</button>
                )}
                <button type="submit" className="btn-primary gap-2" disabled={saveProp.isPending}>
                  <Save size={15} />
                  {saveProp.isPending ? 'Saving…' : editingProp ? 'Update Property' : 'Add Property'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
