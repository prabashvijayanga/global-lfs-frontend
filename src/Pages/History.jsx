import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, History as HistoryIcon, ImageOff, AlertCircle, X } from 'lucide-react';
import API from '../services/api';

const History = () => {
    const [historyItems, setHistoryItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchHistoryItems();
    }, []);

    const fetchHistoryItems = async () => {
        try {
            const response = await API.get('/items/history');
            setHistoryItems(response.data);
        } catch (err) {
            console.error("Error fetching history items", err);
            setError("Failed to load history items. Please try again later.");
            
            // Auto-hide the toast after 5 seconds
            setTimeout(() => {
                setError(null);
            }, 5000);
        } finally {
            setLoading(false);
        }
    };

    // date function
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-slate-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans relative">
            
            {/* Error Toast Notification */}
            {error && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl animate-in slide-in-from-bottom-5 fade-in duration-300">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span className="text-sm font-medium">{error}</span>
                    <button 
                        onClick={() => setError(null)} 
                        className="p-1 hover:bg-slate-800 rounded-md transition-colors text-slate-400 hover:text-white"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Top Navigation Bar - Premium SaaS Style */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 px-6 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate('/dashboard')} 
                        className="p-2 bg-slate-100/50 rounded-md hover:bg-slate-100 text-slate-600 transition-colors border border-transparent hover:border-slate-200"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-xl font-bold text-slate-900 tracking-tight">Resolved History</h1>
                </div>
                <Link 
                    to="/dashboard" 
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors shadow-sm"
                >
                    Back to Dashboard
                </Link>
            </nav>

            <div className="max-w-7xl mx-auto p-6 mt-4">
                
                {/* Header Section */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Successfully Returned Items</h2>
                    <p className="text-slate-500 mt-1 text-sm font-medium">
                        These items have been successfully claimed and returned to their rightful owners. (Items are auto-deleted after 3 days).
                    </p>
                </div>

                {/* Items Grid */}
                {historyItems.length === 0 && !error ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                            <HistoryIcon className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">No History Yet</h3>
                        <p className="text-slate-500 text-sm mt-1">Recently resolved items will appear here.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {historyItems.map((item) => (
                            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col relative group">
                                
                                {/* Status Badge */}
                                <div className="absolute top-4 right-4 z-10">
                                    <span className="px-2.5 py-1 text-[11px] font-semibold tracking-wide rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1.5 backdrop-blur-sm">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        RESOLVED
                                    </span>
                                </div>

                                {/* Image Section */}
                                <div className="h-44 bg-slate-100 overflow-hidden relative">
                                    {item.imageUrl ? (
                                        <img 
                                            src={`http://localhost:8080${item.imageUrl}`} 
                                            alt={item.title} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 grayscale-[15%]"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center w-full h-full text-slate-400">
                                            <ImageOff className="w-6 h-6 mb-2 opacity-50" />
                                            <span className="text-xs font-medium">No Image</span>
                                        </div>
                                    )}
                                    
                                    {/* Item Type Badge (Lost/Found) - SaaS Style subtle badges */}
                                    <span className={`absolute bottom-3 left-3 px-2 py-1 text-[10px] font-bold rounded-md uppercase tracking-wider backdrop-blur-md border ${
                                        item.itemType === 'LOST' 
                                            ? 'bg-rose-50/90 text-rose-700 border-rose-200/50' 
                                            : 'bg-indigo-50/90 text-indigo-700 border-indigo-200/50'
                                    }`}>
                                        Originally {item.itemType}
                                    </span>
                                </div>
                                
                                {/* Content Section */}
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="text-lg font-bold text-slate-900 mb-1 leading-tight">{item.title}</h3>
                                    <span className="text-[11px] font-medium text-slate-500 mb-4 uppercase tracking-wider">
                                        {item.category}
                                    </span>
                                    
                                    <div className="mt-auto space-y-2.5 bg-slate-50/50 p-3.5 rounded-lg border border-slate-100 text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500">Reported by</span>
                                            <span className="font-medium text-slate-700">{item.reporter?.fullName || 'Hidden'}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500">Resolved on</span>
                                            <span className="font-medium text-slate-700 text-right">{formatDate(item.resolvedAt)}</span>
                                        </div>
                                    </div>
                                    
                                    <Link 
                                        to={`/items/${item.id}`} 
                                        className="mt-4 block text-center w-full bg-slate-900 text-white font-medium py-2 rounded-md hover:bg-slate-800 transition-colors text-sm"
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default History;