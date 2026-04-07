import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/auth.store';
import { api } from '../../lib/api';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const uploadPhoto = useMutation({
    mutationFn: () => {
      if (!photoFile || !user) throw new Error('No file');
      const fd = new FormData();
      fd.append('photo', photoFile);
      return api.patch(`/users/${user.id}/photo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: ({ data }) => {
      setUser({ ...user!, profilePhoto: data.data.profilePhoto });
      toast.success('Profile photo updated!');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Upload failed'),
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Manage your account and preferences</p>
      </div>

      <div className="max-w-xl space-y-6">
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
              <label htmlFor="photo-input" className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                <Camera size={20} className="text-white" />
              </label>
              <input id="photo-input" type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </div>
            <div>
              <p className="font-medium text-white">{user?.name}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
              <p className="text-xs text-gray-500 mt-1 capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          </div>
          {photoFile && (
            <button onClick={() => uploadPhoto.mutate()} disabled={uploadPhoto.isPending}
              className="btn-primary mt-4">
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
              <input className="input" defaultValue={user?.name} disabled />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input" defaultValue={user?.email} disabled />
            </div>
            <div>
              <label className="label">Role</label>
              <input className="input capitalize" defaultValue={user?.role?.toLowerCase()} disabled />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">Contact support to update your account details.</p>
        </div>
      </div>
    </div>
  );
}
