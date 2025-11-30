import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { FaCrown, FaUsers, FaDog, FaEnvelope, FaStar, FaChartBar, FaUserShield, FaArrowUp, FaArrowDown, FaTrash } from 'react-icons/fa';
import axios from 'axios';

interface SystemStats {
  totalUsers: number;
  totalPuppies: number;
  totalInquiries: number;
  totalReviews: number;
  adminCount: number;
  superAdminCount: number;
}

interface UserData {
  id: number;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export const SuperAdminPage: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'SUPERADMIN') {
      navigate('/admin');
      return;
    }

    loadData();
  }, [user, navigate]);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const baseUrl = window.location.hostname.includes('mullaifarms.com') 
        ? 'https://api.mullaifarms.com'
        : 'http://localhost:8080';

      const [statsRes, usersRes] = await Promise.all([
        axios.get(`${baseUrl}/api/superadmin/stats`, { headers }),
        axios.get(`${baseUrl}/api/superadmin/users`, { headers })
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Failed to load superadmin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const promoteToAdmin = async (userId: number) => {
    if (!confirm('Promote this user to ADMIN?')) return;

    try {
      const token = localStorage.getItem('token');
      const baseUrl = window.location.hostname.includes('mullaifarms.com') 
        ? 'https://api.mullaifarms.com'
        : 'http://localhost:8080';

      await axios.post(
        `${baseUrl}/api/superadmin/users/${userId}/promote-to-admin`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('User promoted to ADMIN successfully!');
      loadData();
    } catch (error: any) {
      alert('Failed to promote user: ' + (error.response?.data?.error || error.message));
    }
  };

  const demoteToUser = async (userId: number) => {
    if (!confirm('Demote this admin to regular USER?')) return;

    try {
      const token = localStorage.getItem('token');
      const baseUrl = window.location.hostname.includes('mullaifarms.com') 
        ? 'https://api.mullaifarms.com'
        : 'http://localhost:8080';

      await axios.post(
        `${baseUrl}/api/superadmin/users/${userId}/demote-to-user`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('User demoted to USER successfully!');
      loadData();
    } catch (error: any) {
      alert('Failed to demote user: ' + (error.response?.data?.error || error.message));
    }
  };

  const deleteUser = async (userId: number, userName: string) => {
    if (!confirm(`PERMANENTLY DELETE user "${userName}"? This cannot be undone!`)) return;

    try {
      const token = localStorage.getItem('token');
      const baseUrl = window.location.hostname.includes('mullaifarms.com') 
        ? 'https://api.mullaifarms.com'
        : 'http://localhost:8080';

      await axios.delete(
        `${baseUrl}/api/superadmin/users/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('User deleted successfully!');
      loadData();
    } catch (error: any) {
      alert('Failed to delete user: ' + (error.response?.data?.error || error.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading SuperAdmin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 shadow-lg">
        <div className="container mx-auto">
          <div className="flex items-center gap-4">
            <FaCrown className="text-4xl animate-pulse" />
            <div>
              <h1 className="text-3xl font-bold">SuperAdmin Control Panel</h1>
              <p className="text-purple-100">Welcome, {user?.name} - You have full system access</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* System Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <FaChartBar className="text-purple-600" />
            System Statistics
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats && (
              <>
                <StatCard icon={<FaUsers />} label="Total Users" value={stats.totalUsers} color="blue" />
                <StatCard icon={<FaDog />} label="Total Puppies" value={stats.totalPuppies} color="green" />
                <StatCard icon={<FaEnvelope />} label="Inquiries" value={stats.totalInquiries} color="orange" />
                <StatCard icon={<FaStar />} label="Reviews" value={stats.totalReviews} color="yellow" />
                <StatCard icon={<FaUserShield />} label="Admins" value={stats.adminCount} color="purple" />
                <StatCard icon={<FaCrown />} label="SuperAdmins" value={stats.superAdminCount} color="pink" />
              </>
            )}
          </div>
        </motion.div>

        {/* User Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <FaUsers className="text-purple-600" />
            User Management
          </h2>

          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                <tr>
                  <th className="px-6 py-3 text-left">ID</th>
                  <th className="px-6 py-3 text-left">Email</th>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-left">Created</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((userData, index) => (
                  <tr key={userData.id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-6 py-4">{userData.id}</td>
                    <td className="px-6 py-4">{userData.email}</td>
                    <td className="px-6 py-4">{userData.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        userData.role === 'SUPERADMIN' ? 'bg-pink-100 text-pink-700' :
                        userData.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {userData.role === 'SUPERADMIN' && <FaCrown className="inline mr-1" />}
                        {userData.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(userData.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {userData.role === 'USER' && (
                          <button
                            onClick={() => promoteToAdmin(userData.id)}
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 flex items-center gap-1 text-sm"
                            title="Promote to Admin"
                          >
                            <FaArrowUp /> Admin
                          </button>
                        )}
                        {userData.role === 'ADMIN' && (
                          <>
                            <button
                              onClick={() => demoteToUser(userData.id)}
                              className="bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600 flex items-center gap-1 text-sm"
                              title="Demote to User"
                            >
                              <FaArrowDown /> User
                            </button>
                          </>
                        )}
                        {userData.role !== 'SUPERADMIN' && (
                          <button
                            onClick={() => deleteUser(userData.id, userData.name)}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 flex items-center gap-1 text-sm"
                            title="Delete User"
                          >
                            <FaTrash />
                          </button>
                        )}
                        {userData.role === 'SUPERADMIN' && (
                          <span className="text-gray-400 text-sm italic">Protected</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <ActionCard
              icon={<FaDog />}
              title="Manage Puppies"
              description="Go to puppy management"
              onClick={() => navigate('/admin')}
              color="green"
            />
            <ActionCard
              icon={<FaEnvelope />}
              title="View Inquiries"
              description="Check customer inquiries"
              onClick={() => navigate('/admin')}
              color="blue"
            />
            <ActionCard
              icon={<FaUserShield />}
              title="System Logs"
              description="View audit logs (Coming Soon)"
              onClick={() => alert('Audit logs feature coming soon!')}
              color="purple"
              disabled
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Helper Components
const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number; color: string }> = ({ icon, label, value, color }) => (
  <div className={`bg-white rounded-lg shadow-md p-4 border-l-4 border-${color}-500`}>
    <div className={`text-${color}-600 text-2xl mb-2`}>{icon}</div>
    <div className="text-2xl font-bold text-gray-800">{value}</div>
    <div className="text-sm text-gray-600">{label}</div>
  </div>
);

const ActionCard: React.FC<{ icon: React.ReactNode; title: string; description: string; onClick: () => void; color: string; disabled?: boolean }> = ({ icon, title, description, onClick, color, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`bg-white rounded-lg shadow-md p-6 text-left hover:shadow-lg transition-all ${
      disabled ? 'opacity-50 cursor-not-allowed' : `hover:scale-105 border-l-4 border-${color}-500`
    }`}
  >
    <div className={`text-${color}-600 text-3xl mb-3`}>{icon}</div>
    <h3 className="font-bold text-lg text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-600">{description}</p>
  </button>
);

