import { useState, useEffect, useMemo } from 'react';
import api from '../utils/api';
import { Loader2, Activity, CheckCircle, XCircle, Clock, PackageCheck, PackageMinus, Filter, LayoutDashboard, TrendingUp, AlertCircle, ArrowUpRight, CheckCircle2, Plus, Image as ImageIcon, Download, Edit, Trash2, Users } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { motion, AnimatePresence } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';

interface RequestModel { 
  id: string; 
  asset_id: string; 
  start_time: string; 
  end_time: string; 
  status: string; 
  quantity: number;
  purpose: string;
  return_image_url?: string;
  user: { name: string; university_id: string; email: string; };
  asset: { name: string; category: string; };
}

interface Asset { 
  id: string; 
  name: string; 
  description: string;
  category: string; 
  quantity: number;
  available: number;
  image_url: string;
  specifications: any;
}

interface User {
  id: string;
  name: string;
  email: string;
  university_id: string;
  role: string;
  created_at: string;
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'WORKFLOW' | 'ASSETS' | 'USERS'>('WORKFLOW');
  const [requests, setRequests] = useState<RequestModel[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('ALL');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: 'CLASSROOM',
    quantity: 1,
    description: '',
    image_url: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'ASSETS' && assets.length === 0) {
      fetchAssets();
    }
    if (activeTab === 'USERS' && users.length === 0) {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const res = await api.get('/api/requests/all');
      setRequests(res.data);
    } catch (error) {
      console.error("Failed to fetch requests", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const res = await api.get('/api/assets');
      setAssets(res.data);
    } catch (error) {
      console.error("Failed to fetch assets", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/api/users');
      setUsers(res.data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.put(`/api/requests/${id}/status`, { status: newStatus });
      setRequests(prev => prev.map(req => req.id === id ? { ...req, status: newStatus } : req));
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to update status.");
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingAsset(true);
    try {
      if (editingAssetId) {
        const res = await api.put(`/api/assets/${editingAssetId}`, { ...newAsset, available: newAsset.quantity });
        setAssets(prev => prev.map(a => a.id === editingAssetId ? res.data : a));
        alert("Asset updated successfully!");
      } else {
        const res = await api.post('/api/assets', { ...newAsset, available: newAsset.quantity });
        setAssets(prev => [...prev, res.data]);
        alert("Asset added successfully!");
      }
      setIsAddAssetOpen(false);
      setEditingAssetId(null);
      setNewAsset({ name: '', category: 'CLASSROOM', quantity: 1, description: '', image_url: '' });
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to save asset");
    } finally {
      setIsAddingAsset(false);
    }
  };

  const stats = useMemo(() => {
    const safeRequests = Array.isArray(requests) ? requests : [];
    return {
      total: safeRequests.length,
      pending: safeRequests.filter(r => r && r.status === 'PENDING').length,
      active: safeRequests.filter(r => r && (r.status === 'APPROVED' || r.status === 'COLLECTED')).length,
      completed: safeRequests.filter(r => r && r.status === 'RETURNED').length,
    };
  }, [requests]);

  const chartData = useMemo(() => {
    const data = [];
    const safeRequests = Array.isArray(requests) ? requests : [];
    // Show 3 days ago to 3 days from now
    for (let i = -3; i <= 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateStr = format(d, 'MMM dd');
      const count = safeRequests.filter(r => {
        try {
          if (!r || !r.start_time) return false;
          return format(new Date(r.start_time), 'MMM dd') === dateStr;
        } catch (e) {
          return false;
        }
      }).length;
      data.push({ date: dateStr, requests: count });
    }
    return data;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const safeRequests = Array.isArray(requests) ? requests : [];
    if (filter === 'ALL') return safeRequests;
    if (filter === 'ACTIVE') return safeRequests.filter(r => r && (r.status === 'APPROVED' || r.status === 'COLLECTED'));
    return safeRequests.filter(r => r && r.status === filter);
  }, [requests, filter]);

  const handleExportCSV = () => {
    const headers = ['ID', 'User Name', 'University ID', 'User Email', 'Asset Name', 'Category', 'Quantity', 'Purpose', 'Start Time', 'End Time', 'Status'];
    const rows = filteredRequests.map(req => [
      req.id,
      req.user?.name || 'Unknown',
      req.user?.university_id || 'N/A',
      req.user?.email || 'N/A',
      req.asset?.name || 'Unknown',
      req.asset?.category || 'UNKNOWN',
      req.quantity,
      `"${(req.purpose || '').replace(/"/g, '""')}"`,
      new Date(req.start_time).toLocaleString(),
      new Date(req.end_time).toLocaleString(),
      req.status
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `workflow_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)] bg-slate-50 dark:bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-orange-500" size={48} />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">Loading Executive Command Center...</p>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const config: Record<string, { bg: string, text: string, icon: any }> = {
      PENDING: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-500 dark:text-amber-400', icon: Clock },
      PENDING_DEPT_HEAD: { bg: 'bg-purple-500/10 border-purple-500/20', text: 'text-purple-600 dark:text-purple-400', icon: AlertCircle },
      APPROVED: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-600 dark:text-blue-400', icon: CheckCircle2 },
      COLLECTED: { bg: 'bg-orange-500/10 border-orange-500/20', text: 'text-orange-600 dark:text-orange-400', icon: PackageCheck },
      PENDING_RETURN: { bg: 'bg-indigo-500/10 border-indigo-500/20', text: 'text-indigo-600 dark:text-indigo-400', icon: Clock },
      RETURNED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', icon: CheckCircle },
      OVERDUE: { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-600 dark:text-red-400', icon: AlertCircle },
      REJECTED: { bg: 'bg-rose-500/10 border-rose-500/20', text: 'text-rose-600 dark:text-rose-400', icon: XCircle },
      CANCELLED: { bg: 'bg-slate-200 dark:bg-white/5 border-slate-300 dark:border-white/10', text: 'text-slate-600 dark:text-slate-400', icon: XCircle },
    };
    const style = config[status] || config['CANCELLED'];
    const Icon = style.icon;
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border ${style.bg} ${style.text} shadow-sm backdrop-blur-sm transition-colors`}>
        <Icon size={12} />
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] relative overflow-hidden font-sans pb-12 transition-colors duration-300">
      
      <div className="fixed inset-0 z-0 transition-opacity duration-300">
        <img 
          src="/login-bg.png" 
          alt="Premium Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-60 mix-blend-multiply dark:mix-blend-normal" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/70 to-slate-50 dark:from-[#0a0a0a]/70 dark:to-[#0a0a0a]" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 relative z-10">
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3 transition-colors">
              <LayoutDashboard className="text-orange-500" size={32} />
              Executive Command Center
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium transition-colors">Real-time overview of asset utilization and request workflows.</p>
          </div>
          <Button onClick={() => {
            setEditingAssetId(null);
            setNewAsset({ name: '', category: 'CLASSROOM', quantity: 1, description: '', image_url: '' });
            setIsAddAssetOpen(true);
          }} className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold h-11 px-6 rounded-xl shadow-lg shadow-orange-500/20 border-0 flex items-center gap-2 transition-transform active:scale-95">
            <Plus size={18} /> Add New Asset
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Total Requests', value: stats.total, icon: Activity, color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10' },
            { title: 'Pending Approval', value: stats.pending, icon: AlertCircle, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10 border border-amber-500/20' },
            { title: 'Active Bookings', value: stats.active, icon: TrendingUp, color: 'text-orange-500 dark:text-orange-400', bg: 'bg-orange-500/10 border border-orange-500/20' },
          ].map((stat, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              key={stat.title}
            >
              <Card className="border border-slate-200 dark:border-white/10 shadow-xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl hover:shadow-[0_0_20px_rgba(234,88,12,0.1)] dark:hover:shadow-[0_0_20px_rgba(234,88,12,0.15)] hover:border-orange-500/30 transition-all">
                <CardContent className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">{stat.title}</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1 transition-colors">{stat.value}</p>
                  </div>
                  <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} transition-colors`}>
                    <stat.icon size={28} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="flex border-b border-slate-200 dark:border-white/10 mb-6 transition-colors">
          <button 
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${activeTab === 'WORKFLOW' ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`} 
            onClick={() => setActiveTab('WORKFLOW')}
          >
            Workflow Pipeline
          </button>
          <button 
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${activeTab === 'ASSETS' ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`} 
            onClick={() => setActiveTab('ASSETS')}
          >
            Asset Management
          </button>
          <button 
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${activeTab === 'USERS' ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`} 
            onClick={() => setActiveTab('USERS')}
          >
            User Management
          </button>
        </div>

        {activeTab === 'WORKFLOW' && (
          <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="border border-slate-200 dark:border-white/10 shadow-xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl rounded-2xl p-6 transition-colors">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 transition-colors">7-Day Booking Volume (Recent & Upcoming)</h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(10,10,10,0.9)', color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#f97316' }}
                      />
                      <Area type="monotone" dataKey="requests" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorRequests)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <Card className="border border-slate-200 dark:border-white/10 shadow-xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl overflow-hidden rounded-2xl transition-colors">
                <div className="border-b border-slate-200 dark:border-white/10 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 transition-colors">
                <PackageCheck size={20} className="text-orange-500" />
                Workflow Pipeline
              </h2>
              <div className="flex gap-3 items-center">
                <Button onClick={handleExportCSV} variant="outline" size="sm" className="h-9 text-xs font-bold text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 dark:hover:text-white flex items-center gap-2 rounded-xl transition-colors">
                  <Download size={14} /> Export CSV
                </Button>
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-1.5 rounded-xl shadow-inner transition-colors">
                  <Filter size={16} className="text-slate-400 ml-2" />
                  <select 
                    className="bg-transparent border-none text-sm font-medium text-slate-700 dark:text-slate-300 focus:ring-0 cursor-pointer pr-8 outline-none transition-colors dark:dark-select"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="ALL">All Requests</option>
                    <option value="ACTIVE">Active Bookings</option>
                    <option value="PENDING">Pending</option>
                    <option value="PENDING_DEPT_HEAD">Dept Head Review</option>
                    <option value="APPROVED">Approved</option>
                    <option value="COLLECTED">Collected</option>
                    <option value="PENDING_RETURN">Pending Return Verification</option>
                    <option value="RETURNED">Returned</option>
                    <option value="OVERDUE">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <CardContent className="p-20 text-center text-slate-500 flex flex-col items-center">
                 <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-4 transition-colors">
                   <PackageMinus size={32} className="text-slate-400" />
                 </div>
                 <p className="font-bold text-lg text-slate-900 dark:text-white mb-1 transition-colors">No requests found</p>
                 <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">There are no requests matching the '{filter}' filter.</p>
              </CardContent>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-widest border-b border-slate-200 dark:border-white/10 text-[10px] transition-colors">
                    <tr>
                      <th className="px-6 py-5">Requester Info</th>
                      <th className="px-6 py-5">Asset Details</th>
                      <th className="px-6 py-5">Timeline</th>
                      <th className="px-6 py-5">Status</th>
                      <th className="px-6 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/10 transition-colors">
                    {filteredRequests.map(req => (
                      <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 text-sm shadow-sm transition-colors">
                              {req.user?.name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white transition-colors">{req.user?.name || 'Unknown User'}</div>
                              <div className="font-mono text-[10px] font-semibold text-slate-500">{req.user?.university_id || 'N/A'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-800 dark:text-slate-200 transition-colors">{req.asset?.name || 'Unknown Asset'}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded tracking-wider border border-slate-200 dark:border-white/10 transition-colors">
                              {req.asset?.category?.replace('_', ' ') || 'UNKNOWN'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500">
                              Qty: {req.quantity}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">
                              <ArrowUpRight size={14} className="text-orange-500 dark:text-orange-400" />
                              {req.start_time ? (() => { try { return format(new Date(req.start_time), 'MMM d, h:mm a'); } catch (e) { return 'Invalid Date'; } })() : 'N/A'}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">
                              <Clock size={14} className="text-red-500 dark:text-red-400" />
                              {req.end_time ? (() => { try { return format(new Date(req.end_time), 'MMM d, h:mm a'); } catch (e) { return 'Invalid Date'; } })() : 'N/A'}
                            </div>
                            {req.return_image_url && (
                              <div className="mt-2 text-[10px] uppercase font-bold flex items-center gap-1.5">
                                <button 
                                  type="button" 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    setSelectedImage(req.return_image_url!);
                                  }} 
                                  className="flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 transition-colors bg-orange-500/10 border border-orange-500/20 px-2 py-1 rounded-md"
                                >
                                  <ArrowUpRight size={12} /> 📸 Open Photo
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(req.status)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            {(req.status === 'PENDING' || req.status === 'PENDING_DEPT_HEAD') && (
                              <>
                                <Button size="sm" className="h-8 text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20" onClick={() => handleUpdateStatus(req.id, 'APPROVED')}>
                                  <CheckCircle size={14} className="mr-1" /> Approve
                                </Button>
                                <Button size="sm" className="h-8 text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleUpdateStatus(req.id, 'REJECTED')}>
                                  <XCircle size={14} className="mr-1" /> Reject
                                </Button>
                              </>
                            )}
                            {req.status === 'APPROVED' && (
                              <Button size="sm" className="h-8 text-xs font-medium bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white border-0 shadow-lg" onClick={() => handleUpdateStatus(req.id, 'COLLECTED')}>
                                <PackageCheck size={14} className="mr-1" /> Mark Collected
                              </Button>
                            )}
                            {(req.status === 'COLLECTED' || req.status === 'OVERDUE') && (
                              <Button size="sm" className="h-8 text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleUpdateStatus(req.id, 'RETURNED')}>
                                <PackageMinus size={14} className="mr-1" /> Mark Returned
                              </Button>
                            )}
                            {req.status === 'PENDING_RETURN' && (
                              <Button size="sm" className="h-8 text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 shadow-sm" onClick={() => handleUpdateStatus(req.id, 'RETURNED')}>
                                <CheckCircle size={14} className="mr-1" /> Verify Return
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </motion.div>
          </div>
        )}

        {activeTab === 'ASSETS' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border border-slate-200 dark:border-white/10 shadow-xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl overflow-hidden rounded-2xl transition-colors">
              <div className="border-b border-slate-200 dark:border-white/10 p-6 flex justify-between items-center bg-slate-50 dark:bg-white/5 transition-colors">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 transition-colors">
                  <LayoutDashboard size={20} className="text-orange-500" />
                  Asset Inventory
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-widest border-b border-slate-200 dark:border-white/10 text-[10px] transition-colors">
                    <tr>
                      <th className="px-6 py-5">Image</th>
                      <th className="px-6 py-5">Name & Description</th>
                      <th className="px-6 py-5">Category</th>
                      <th className="px-6 py-5">Availability</th>
                      <th className="px-6 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/10 transition-colors">
                    {assets.map(asset => (
                      <tr key={asset.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 rounded-lg flex items-center justify-center overflow-hidden border border-slate-200 dark:border-white/10 transition-colors">
                            {asset.image_url ? (
                              <img src={asset.image_url} alt={asset.name} className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon size={20} className="text-slate-400 dark:text-slate-500" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900 dark:text-white transition-colors">{asset.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 max-w-[250px] truncate transition-colors">{asset.description || 'No description'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 px-2 py-1 rounded tracking-wider border border-slate-200 dark:border-white/10 transition-colors">
                            {asset.category.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-700 dark:text-slate-300 transition-colors">{asset.available} / {asset.quantity} Available</div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <Button size="sm" variant="outline" className="h-8 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => {
                              setEditingAssetId(asset.id);
                              setNewAsset({
                                name: asset.name,
                                category: asset.category,
                                quantity: asset.quantity,
                                description: asset.description || '',
                                image_url: asset.image_url || ''
                              });
                              setIsAddAssetOpen(true);
                            }}>
                              <Edit size={14} className="mr-1" /> Edit
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 border-red-500/20 text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300 transition-colors" onClick={async () => {
                              if (confirm('Are you sure you want to delete this asset?')) {
                                try {
                                  await api.delete(`/api/assets/${asset.id}`);
                                  setAssets(prev => prev.filter(a => a.id !== asset.id));
                                } catch (error: any) {
                                  alert(error.response?.data?.error || 'Failed to delete asset');
                                }
                              }
                            }}>
                              <Trash2 size={14} className="mr-1" /> Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}

        {activeTab === 'USERS' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border border-slate-200 dark:border-white/10 shadow-xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl overflow-hidden rounded-2xl transition-colors">
              <div className="border-b border-slate-200 dark:border-white/10 p-6 flex justify-between items-center bg-slate-50 dark:bg-white/5 transition-colors">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 transition-colors">
                  <Users size={20} className="text-orange-500" />
                  User Directory
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-extrabold uppercase tracking-widest border-b border-slate-200 dark:border-white/10 text-[10px] transition-colors">
                    <tr>
                      <th className="px-6 py-5">Name & Email</th>
                      <th className="px-6 py-5">University ID</th>
                      <th className="px-6 py-5">Current Role</th>
                      <th className="px-6 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/10 transition-colors">
                    {users.map(user => (
                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900 dark:text-white transition-colors">{user.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 transition-colors">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-600 dark:text-slate-500 transition-colors">
                          {user.university_id}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded tracking-wider border transition-colors ${
                            user.role === 'SUPER_ADMIN' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20' :
                            user.role === 'STAFF' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
                            'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {user.role !== 'SUPER_ADMIN' && (
                            <select 
                              className="text-xs font-bold bg-white dark:bg-[#111] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1.5 focus:border-orange-500 outline-none transition-colors dark:dark-select"
                              value={user.role}
                              onChange={async (e) => {
                                const newRole = e.target.value;
                                try {
                                  await api.put(`/api/users/${user.id}/role`, { role: newRole });
                                  setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u));
                                } catch (error: any) {
                                  alert(error.response?.data?.error || "Failed to update role");
                                }
                              }}
                            >
                              <option value="STUDENT">Student</option>
                              <option value="STAFF">Staff / Admin</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
      
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/80 dark:bg-[#0a0a0a]/90 backdrop-blur-xl flex items-center justify-center p-4 z-50 overflow-y-auto"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative max-w-4xl w-full flex flex-col items-center"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-12 right-0 text-white hover:text-orange-500 p-2 transition-colors"
              >
                <XCircle size={32} />
              </button>
              <img src={selectedImage} alt="Return Evidence" className="w-full h-auto max-h-[80vh] object-contain rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a0a0a] transition-colors" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddAssetOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 dark:bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="w-full max-w-lg my-8"
            >
              <div className="bg-white/95 dark:bg-[#0a0a0a]/90 backdrop-blur-2xl rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.2)] dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden border border-slate-200 dark:border-white/10 transition-colors">
                <div className="p-6 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex items-center gap-4 transition-colors">
                  <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex items-center justify-center shadow-sm transition-colors">
                    {editingAssetId ? <Edit size={24} className="text-orange-500" /> : <Plus size={24} className="text-orange-500" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white transition-colors">{editingAssetId ? 'Edit Asset' : 'Add New Asset'}</h2>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors">{editingAssetId ? 'Update equipment details' : 'Register new equipment into the system'}</p>
                  </div>
                </div>
                
                <div className="p-6 sm:p-8">
                  <form onSubmit={handleAddAsset} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors">Asset Name</label>
                      <Input 
                        type="text"
                        required
                        value={newAsset.name}
                        onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                        placeholder="e.g. Arduino Mega Bundle"
                        className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl transition-colors"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors">Category</label>
                        <select 
                          required
                          value={newAsset.category}
                          onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
                          className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 text-sm font-medium text-slate-900 dark:text-white focus:border-orange-500 focus:bg-white dark:focus:bg-white/10 focus:outline-none cursor-pointer transition-colors disabled:opacity-50 dark:dark-select"
                        >
                          <option value="CLASSROOM">Classroom</option>
                          <option value="PROJECTOR">Projector</option>
                          <option value="EXTENSION_WIRE">Extension Wire</option>
                          <option value="IOT_EQUIPMENT">IoT Equipment</option>
                          <option value="LAB_TOOL">Lab Tool</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors">Quantity</label>
                        <Input 
                          type="number"
                          min="1"
                          required
                          value={newAsset.quantity}
                          onChange={(e) => setNewAsset({...newAsset, quantity: parseInt(e.target.value) || 1})}
                          className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors">Description (Optional)</label>
                      <textarea
                        value={newAsset.description}
                        onChange={(e) => setNewAsset({...newAsset, description: e.target.value})}
                        placeholder="Asset details, specifications, or location..."
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:bg-white dark:focus:bg-white/10 focus:outline-none resize-none transition-colors"
                        rows={3}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 block transition-colors">
                        <ImageIcon size={14} /> Asset Photo
                      </label>
                      <Input 
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewAsset({...newAsset, image_url: reader.result as string});
                            };
                            reader.readAsDataURL(file);
                          }
                        }} 
                        className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 focus:border-orange-500 pt-2 cursor-pointer file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-500 file:text-white hover:file:bg-orange-400 transition-colors"
                      />
                      {newAsset.image_url && newAsset.image_url.startsWith('data:image') && (
                        <div className="mt-4 relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-white/20 shadow-sm bg-slate-100 dark:bg-[#0a0a0a] flex items-center justify-center transition-colors">
                           <img src={newAsset.image_url} alt="Preview" className="max-w-full max-h-full object-contain" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-white/10 transition-colors">
                      <Button type="button" variant="outline" className="flex-1 h-12 rounded-xl text-slate-700 dark:text-slate-300 font-bold border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors" onClick={() => {
                        setIsAddAssetOpen(false);
                        setEditingAssetId(null);
                      }}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isAddingAsset} className="flex-[2] h-12 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold shadow-lg shadow-orange-500/20 border-0 transition-all active:scale-[0.98]" isLoading={isAddingAsset}>
                        {editingAssetId ? 'Save Changes' : 'Add Asset'}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
