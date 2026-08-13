import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { adminAPI } from '../services/api';
import { ShieldCheck, Users, FileText, Briefcase, Trash2, Search, UserCheck } from 'lucide-react';

export const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const [usersRes, analyticsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getAnalytics()
      ]);
      setUsers(usersRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error("Failed to load admin portal data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? All their resumes and analyses will be removed.")) {
      return;
    }
    try {
      await adminAPI.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete user.");
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-6xl">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
              <span>System Admin Portal</span>
            </h1>
            <p className="text-xs text-slate-400">Application-wide statistics and user management</p>
          </div>

          {/* System Metrics */}
          {analytics && (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-slate-400">Total Users</div>
                <div className="text-2xl font-extrabold text-white mt-1">{analytics.total_users}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-slate-400">Students</div>
                <div className="text-2xl font-extrabold text-cyan-400 mt-1">{analytics.students}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-slate-400">Recruiters</div>
                <div className="text-2xl font-extrabold text-blue-400 mt-1">{analytics.recruiters}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-slate-400">Resumes</div>
                <div className="text-2xl font-extrabold text-indigo-400 mt-1">{analytics.total_resumes}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-slate-400">Job Descriptions</div>
                <div className="text-2xl font-extrabold text-purple-400 mt-1">{analytics.total_jobs}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-slate-400">Analyses Run</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-1">{analytics.total_analyses}</div>
              </div>
            </div>
          )}

          {/* User Management Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold text-white flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-cyan-400" />
                <span>Registered Application Users ({filteredUsers.length})</span>
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter users..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-500">Loading user registry...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Joined Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-slate-500">#{u.id}</td>
                        <td className="py-3.5 px-4 font-bold text-white">{u.name}</td>
                        <td className="py-3.5 px-4 text-slate-300 font-mono">{u.email}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                            u.role === 'admin'
                              ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                              : (u.role === 'recruiter'
                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                  : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20')
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
