import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, Users, FolderHeart, ShieldCheck, Box, Archive, Trash2, LogOut, ArrowLeftRight } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const role = localStorage.getItem('role');
        if (role !== 'ADMIN') {
            toast.error('Access Denied. Admins Only!');
            navigate('/dashboard');
            return;
        }
        fetchAdminData();
    }, [navigate]);

    const fetchAdminData = async () => {
        try {
            setLoading(true);
            const [statsRes, itemsRes] = await Promise.all([API.get('/items/admin/stats'), API.get('/items')]);
            setStats(statsRes.data);
            setItems(itemsRes.data);
        } catch (err) {
            toast.error("Error updating metric streams.");
        } finally {
            setLoading(false);
        }
    };

    const confirmToastModal = (message, action) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-slate-800">{message}</p>
                <div className="flex gap-2 justify-end mt-2">
                    <button onClick={() => toast.dismiss(t.id)} className="px-2 py-1 text-[11px] bg-slate-100 text-slate-600 rounded">Cancel</button>
                    <button onClick={() => { action(); toast.dismiss(t.id); }} className="px-2 py-1 text-[11px] bg-red-600 text-white rounded">Confirm</button>
                </div>
            </div>
        ), { duration: Infinity });
    };

    const handleArchive = (id) => {
        confirmToastModal("Archive this item from public visibility streams?", async () => {
            try {
                await API.put(`/items/${id}/archive`);
                toast.success("Item archived securely.");
                fetchAdminData();
            } catch (err) {
                toast.error("Process execution error.");
            }
        });
    };

    const handleDelete = (id) => {
        confirmToastModal("Permanently delete this entry from system nodes?", async () => {
            try {
                await API.delete(`/items/${id}`);
                toast.success("Item erased permanently.");
                fetchAdminData();
            } catch (err) {
                toast.error("Deletion authorization failure.");
            }
        });
    };

    if (loading) return <div className="flex justify-center items-center min-h-screen bg-slate-50"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-900"></div></div>;

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 font-sans">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Clean Top Panel */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-xl border border-slate-200 shadow-sm gap-4">
                    <div>
                        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2"><LayoutDashboard className="w-5 h-5 text-blue-600"/> LFS Systems Console</h1>
                        <p className="text-xs text-slate-500 mt-0.5">Global configuration and ledger pipeline audits</p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <button onClick={() => navigate('/dashboard')} className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition">
                            <ArrowLeftRight className="w-3.5 h-3.5"/> User Interface
                        </button>
                        <button onClick={() => { localStorage.clear(); navigate('/'); }} className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition">
                            <LogOut className="w-3.5 h-3.5"/> Log Out
                        </button>
                    </div>
                </div>

                {/* Dashboard Metrics */}
                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: "Indexed Records", val: stats.totalItems, icon: <Box className="w-4 h-4 text-blue-600"/>, bg: "bg-blue-50/50" },
                            { label: "Active Nodes", val: stats.activeItems, icon: <FolderHeart className="w-4 h-4 text-emerald-600"/>, bg: "bg-emerald-50/50" },
                            { label: "Resolved Nodes", val: stats.resolvedItems, icon: <ShieldCheck className="w-4 h-4 text-indigo-600"/>, bg: "bg-indigo-50/50" },
                            { label: "Registered Users", val: stats.totalUsers, icon: <Users className="w-4 h-4 text-purple-600"/>, bg: "bg-purple-50/50" }
                        ].map((stat, i) => (
                            <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                                    <p className="text-2xl font-bold text-slate-900">{stat.val}</p>
                                </div>
                                <div className={`p-2 rounded-lg ${stat.bg}`}>{stat.icon}</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Secure Management Panel */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50"><h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">System Node Logs</h2></div>
                    <div className="divide-y divide-slate-100">
                        {items.length === 0 ? (
                            <div className="p-8 text-center text-xs text-slate-400">Empty architecture registry stack.</div>
                        ) : (
                            items.map((item) => (
                                <div key={item.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                                        <div className="flex flex-wrap gap-2 items-center text-[11px] text-slate-500">
                                            <span className={`font-bold uppercase ${item.itemType === 'LOST' ? 'text-red-600' : 'text-emerald-600'}`}>{item.itemType}</span>
                                            <span>•</span>
                                            <span className="font-medium">{item.category}</span>
                                            <span>•</span>
                                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${item.status === 'ACTIVE' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 w-full sm:w-auto shrink-0">
                                        {item.status !== 'ARCHIVED' ? (
                                            <button onClick={() => handleArchive(item.id)} className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded-md hover:bg-amber-100 transition"><Archive className="w-3.5 h-3.5"/> Archive</button>
                                        ) : (
                                            <span className="text-xs text-slate-400 italic px-2.5 py-1.5">Archived</span>
                                        )}
                                        <button onClick={() => handleDelete(item.id)} className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-red-50 text-red-600 border border-red-200 rounded-md hover:bg-red-100 transition"><Trash2 className="w-3.5 h-3.5"/> Delete</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;