
import React, { useState } from 'react';
import { useRecoilState } from 'recoil';
import { userState } from '../recoil/atoms';
import { userApi } from '../services/api';
import { User, Settings, Shield, Award, Mail, Save, Loader2, Camera } from 'lucide-react';

const Profile: React.FC = () => {
  const [user, setUser] = useRecoilState(userState);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    expertise: user?.expertise?.join(', ') || ''
  });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        expertise: formData.expertise.split(',').map(s => s.trim()).filter(s => s !== '')
      };
      const res = await userApi.updateProfile(payload);
      setUser(res.data.user);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-100 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-indigo-600 to-violet-600"></div>
        <div className="px-8 pb-12">
          <div className="relative -mt-16 mb-8 flex items-end">
            <div className="relative">
              <img 
                src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff&size=128`} 
                className="w-32 h-32 rounded-3xl border-4 border-white shadow-lg object-cover"
                alt={user.name}
              />
              <button className="absolute bottom-2 right-2 p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 transition-all">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div className="ml-6 pb-2">
              <h1 className="text-3xl font-extrabold text-gray-900">{user.name}</h1>
              <div className="flex items-center text-gray-500 mt-1">
                <Shield className="w-4 h-4 mr-1 text-indigo-500" />
                <span className="text-sm font-bold uppercase tracking-widest">{user.role}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-6">
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <div className="flex items-center text-gray-400 mb-4">
                  <Award className="w-4 h-4 mr-2" />
                  <span className="text-xs font-bold uppercase">Stats</span>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-2xl font-black text-indigo-600">{user.points}</p>
                    <p className="text-xs text-gray-500">Total Points</p>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900">{user.enrolledCourses?.length || 0}</p>
                    <p className="text-xs text-gray-500">Courses Enrolled</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <div className="flex items-center text-gray-400 mb-4">
                  <Mail className="w-4 h-4 mr-2" />
                  <span className="text-xs font-bold uppercase">Contact</span>
                </div>
                <p className="text-sm text-gray-700 font-medium break-all">{user.email}</p>
              </div>
            </div>

            <div className="md:col-span-2">
              <form onSubmit={handleUpdate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Display Name</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Bio</label>
                  <textarea 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-32"
                    value={formData.bio}
                    onChange={e => setFormData({...formData, bio: e.target.value})}
                    placeholder="Tell the community about yourself..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Expertise (Comma separated)</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.expertise}
                    onChange={e => setFormData({...formData, expertise: e.target.value})}
                    placeholder="e.g. JavaScript, Design, Management"
                  />
                </div>
                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full md:w-auto px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <><Save className="w-5 h-5 mr-2" /> Save Changes</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
