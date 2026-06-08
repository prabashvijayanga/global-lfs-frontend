import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import { User, ArrowLeft, Trash2, ExternalLink } from 'lucide-react';

const Profile = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const currentUserEmail = localStorage.getItem('email');

    useEffect(() => {
        fetchMyItems();
    }, []);

    const fetchMyItems = async () => {
        try {
            const response = await API.get(`/items/my-items?email=${currentUserEmail}`); 
            setItems(response.data);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 401) {
                toast.error("Session expired. Please sign in again.");
                localStorage.clear(); 
                navigate('/');
            } else {
                toast.error("Failed to sync personal registry files.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-slate-800">Permanently delete this item?</p>
                <div className="flex gap-2 justify-end mt-2">
                    <button onClick={() => toast.dismiss(t.id)} className="px-2 py-1 text-[11px] bg-slate-100 text-slate-600 rounded">Cancel</button>
                    <button onClick={async () => {
                        try {
                            await API.delete(`/items/${id}`);
                            setItems(items.filter(item => item.id !== id));
                            toast.success("Item purged successfully.");
                        } catch (err) {
                            toast.error("Purge authorization failed.");
                        }
                        toast.dismiss(t.id);
                    }} className="px-2 py-1 text-[11px] bg-red-600 text-white rounded">Delete</button>
                </div>
            </div>
        ), { duration: Infinity });
    };

    if (loading) return <div className="flex justify-center items-center min-h-screen bg-slate-50"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div></div>;

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 font-sans">
            <div className="max-w-5xl mx-auto space-y-6">
                
                {/* Header Module */}
                <div className="flex justify-between items-center bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600"><User className="w-5 h-5"/></div>
                        <div>
                            <h1 className="text-base font-bold text-slate-900">User Identity Core</h1>
                            <p className="text-xs text-slate-500">{currentUserEmail}</p>
                        </div>
                    </div>
                    <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 px-3 py-2 rounded-lg transition-colors"><ArrowLeft className="w-3.5 h-3.5"/> Dashboard</button>
                </div>

                {/* Stack Stream */}
                <div className="space-y-3">
                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">My Managed Registry Nodes</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {items.length === 0 ? (
                            <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">No reported logs matching identity profiles.</div>
                        ) : (
                            items.map((item) => (
                                <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between">
                                    <div className="p-4 space-y-2">
                                        <div className="flex justify-between items-start gap-2">
                                            <h3 className="font-semibold text-slate-900 text-sm truncate">{item.title}</h3>
                                            <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${item.itemType === 'LOST' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>{item.itemType}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
                                    </div>
                                    <div className="p-3 bg-slate-50/50 border-t border-slate-100 flex gap-2">
                                        <Link to={`/items/${item.id}`} className="flex-1 flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 bg-white border border-slate-200 py-1.5 rounded-md hover:bg-slate-50 transition"><ExternalLink className="w-3 h-3"/> View Node</Link>
                                        <button onClick={() => handleDelete(item.id)} className="flex-1 flex items-center justify-center gap-1 text-[11px] font-bold text-red-600 bg-red-50/50 border border-red-100 py-1.5 rounded-md hover:bg-red-50 transition"><Trash2 className="w-3 h-3"/> Purge</button>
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

export default Profile;