import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Save } from 'lucide-react';

import Layout from '@/components/Layout';
import { useAuth } from '@/context/AuthContext';
import { userService, type CurrentUserProfile } from '@/services/userService';
import { toast } from '@/components/ui/sonner';

const Profile = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, refreshUserInfo, logout } = useAuth();
  const [form, setForm] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const initialize = async () => {
      setLoading(true);
      try {
        await refreshUserInfo();
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [isAuthenticated, navigate, refreshUserInfo]);

  useEffect(() => {
    if (user) {
      setForm(user);
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!form) return;

    try {
      const updated = await userService.updateCurrentUser({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        profileImage: form.profileImage,
      });

      setForm(updated);
      await refreshUserInfo();
      toast.success('Profile updated successfully.');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Unable to update profile.');
    }
  };

  if (!form) {
    return (
      <Layout>
        <section className="section-padding min-h-[80vh] flex items-center justify-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="section-padding min-h-[80vh] pt-28">
        <div className="container mx-auto max-w-4xl">
          <div className="glass-card rounded-2xl p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="relative">
                <img
                  src={form.profileImage || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(form.name || 'User')}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border"
                />
                <button
                  type="button"
                  className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-2"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">{form.name || 'Your Profile'}</h1>
                <p className="text-muted-foreground">{form.role || 'client'}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium">Name</label>
                <input
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-border bg-background"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <input
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-border bg-background"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <input
                  value={form.phone || ''}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-border bg-background"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Profile Image URL</label>
                <input
                  value={form.profileImage || ''}
                  onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-border bg-background"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium">Address</label>
                <textarea
                  value={form.address || ''}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-border bg-background min-h-[120px]"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8 flex-wrap">
              <button
                type="button"
                onClick={handleSubmit}
                className="gold-gradient-btn px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Changes
              </button>
              <button
                type="button"
                onClick={logout}
                className="border border-border px-5 py-3 rounded-xl text-sm font-semibold"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Profile;
