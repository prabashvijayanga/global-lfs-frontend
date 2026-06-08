import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import SearchBar from '../components/SearchBar';
import { Bell, Settings, LogOut, User, History, Plus, ChevronRight, CheckCircle2, XCircle, Clock } from 'lucide-react'; // 🚀 Premium Icons

const Dashboard = () => {
    const [items, setItems] = useState([]);
    const [filteredItems, setFilteredItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pendingClaims, setPendingClaims] = useState([]);
    const [myClaims, setMyClaims] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [itemType, setItemType] = useState('');
    const [category, setCategory] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;
    const role = localStorage.getItem('role');

    useEffect(() => {
        fetchItems();
        fetchPendingClaims();
        fetchMyClaims();
        fetchSystemNotifications();
    }, []);

    const fetchItems = async () => {
        try {
            const response = await API.get('/items');
            setItems(response.data);
            setFilteredItems(response.data);
        } catch (err) {
            console.error("Failed to fetch items", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPendingClaims = async () => {
        try {
            const response = await API.get('/claims/my-pending');
            setPendingClaims(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setPendingClaims([]);
        }
    };

    const fetchMyClaims = async () => {
        try {
            const response = await API.get('/claims/my-requests'); 
            setMyClaims(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setMyClaims([]); 
        }
    };

    const fetchSystemNotifications = async () => {
        try {
            const response = await API.get('/notifications');
            setNotifications(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await API.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(notif => 
                notif.id === id ? { ...notif, read: true } : notif
            ));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearch = () => {
        let result = items;
        if (searchQuery) result = result.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())));
        if (itemType) result = result.filter(item => item.itemType === itemType);
        if (category) result = result.filter(item => item.category === category);
        setFilteredItems(result);
        setCurrentPage(1); 
    };

    const handleReset = () => {
        setSearchQuery(''); setItemType(''); setCategory('');
        setFilteredItems(items); setCurrentPage(1); 
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const unreadCount = notifications.filter(n => !n.read).length;

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-slate-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Clean Premium Navbar */}
            <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">LFS</span>
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">Lost & Found</h1>
                </div>
                
                <div className="flex gap-3 items-center">
                    {role === 'ADMIN' && (
                        <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors">
                            <Settings className="w-4 h-4" /> <span className="hidden sm:inline">Admin</span>
                        </button>
                    )}

                    <div className="relative flex items-center">
                        <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors focus:outline-none">
                            <Bell className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-blue-600 rounded-full border-2 border-white"></span>
                            )}
                        </button>

                        {showNotifications && (
                            <div className="absolute top-12 right-0 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                <div className="p-4 bg-slate-50 border-b border-gray-100 flex justify-between items-center">
                                    <h3 className="font-semibold text-sm text-gray-800">Notifications</h3>
                                    {unreadCount > 0 && <span className="text-xs font-medium text-blue-600">{unreadCount} New</span>}
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-6 text-center text-gray-400 text-sm">No notifications yet.</div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <div key={notif.id} onClick={() => !notif.read && markAsRead(notif.id)} className={`p-4 border-b border-slate-50 cursor-pointer transition-colors ${notif.read ? 'bg-white opacity-60' : 'bg-blue-50/30 hover:bg-slate-50'}`}>
                                                <p className={`text-sm ${notif.read ? 'text-slate-600' : 'text-slate-900 font-medium'}`}>{notif.message}</p>
                                                <span className="text-[10px] text-slate-400 mt-1 block">{new Date(notif.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <Link to="/history" className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="History"><History className="w-5 h-5" /></Link>
                    <Link to="/profile" className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="Profile"><User className="w-5 h-5" /></Link>
                    <button onClick={handleLogout} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors" title="Logout"><LogOut className="w-5 h-5" /></button>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto p-6">
                
                {/* Pending & My Claims Sections */}
                {(pendingClaims.length > 0 || myClaims.length > 0) && (
                    <div className="grid md:grid-cols-2 gap-6 mb-10">
                        
                        {/* Review Required */}
                        {pendingClaims.length > 0 && (
                            <div className="bg-white rounded-xl border border-amber-200 overflow-hidden shadow-sm">
                                <div className="bg-amber-50 border-b border-amber-100 px-5 py-3 flex justify-between items-center">
                                    <h2 className="font-semibold text-amber-900 flex items-center gap-2"><Clock className="w-4 h-4"/> Review Required</h2>
                                    <span className="bg-amber-200 text-amber-800 text-xs font-bold px-2 py-1 rounded-md">{pendingClaims.length} Pending</span>
                                </div>
                                <div className="p-2 divide-y divide-gray-50">
                                    {pendingClaims.slice(0, 3).map(claim => (
                                        <div key={claim.id} className="p-3 flex gap-3 items-center hover:bg-slate-50 transition-colors">
                                            <div className="w-12 h-12 bg-slate-100 rounded-md overflow-hidden shrink-0">
                                                {claim.item?.imageUrl ? <img src={`http://localhost:8080${claim.item.imageUrl}`} alt="Item" className="w-full h-full object-cover" /> : <div className="w-full h-full flex justify-center items-center text-[10px] text-slate-400">No Img</div>}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-medium text-slate-900 text-sm truncate">{claim.item?.title}</h4>
                                                <p className="text-xs text-slate-500 truncate">By {claim.claimant?.fullName}</p>
                                            </div>
                                            <Link to={`/items/${claim.item?.id}`} className="text-blue-600 p-2 hover:bg-blue-50 rounded-md"><ChevronRight className="w-4 h-4"/></Link>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* My Claim Status */}
                        {myClaims.length > 0 && (
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                <div className="bg-slate-50 border-b border-slate-100 px-5 py-3 flex justify-between items-center">
                                    <h2 className="font-semibold text-slate-800 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> My Requests</h2>
                                </div>
                                <div className="p-2 divide-y divide-gray-50 max-h-[250px] overflow-y-auto">
                                    {myClaims.map(claim => {
                                        const isApproved = claim.status === 'APPROVED';
                                        const isRejected = claim.status === 'REJECTED';
                                        return (
                                            <div key={claim.id} className="p-3 flex gap-3 items-center">
                                                <div className="w-12 h-12 bg-slate-100 rounded-md overflow-hidden shrink-0">
                                                    {claim.item?.imageUrl ? <img src={`http://localhost:8080${claim.item.imageUrl}`} alt="Item" className="w-full h-full object-cover" /> : <div className="w-full h-full flex justify-center items-center text-[10px] text-slate-400">No Img</div>}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-medium text-slate-900 text-sm truncate">{claim.item?.title}</h4>
                                                    <div className="mt-1 flex items-center gap-1">
                                                        {isApproved ? <CheckCircle2 className="w-3 h-3 text-emerald-500"/> : isRejected ? <XCircle className="w-3 h-3 text-red-500"/> : <Clock className="w-3 h-3 text-amber-500"/>}
                                                        <span className={`text-[11px] font-medium ${isApproved ? 'text-emerald-600' : isRejected ? 'text-red-600' : 'text-amber-600'}`}>{claim.status}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Main Action Area */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Public Feed</h2>
                        <p className="text-slate-500 text-sm mt-1">Discover recently reported items across the system.</p>
                    </div>
                    <Link to="/report" className="flex items-center gap-2 px-5 py-2.5 font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                        <Plus className="w-4 h-4" /> Report Item
                    </Link>
                </div>

                <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} itemType={itemType} setItemType={setItemType} category={category} setCategory={setCategory} onSearch={handleSearch} onReset={handleReset} />

                {/* Items Grid Clean UI */}
                {currentItems.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                        <p className="text-slate-500 text-sm">No items found matching your criteria.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {currentItems.map((item) => (
                                <Link to={`/items/${item.id}`} key={item.id} className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-slate-300 transition-all flex flex-col">
                                    <div className="h-44 bg-slate-100 relative overflow-hidden">
                                        {item.imageUrl ? (
                                            <img src={`http://localhost:8080${item.imageUrl}`} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        ) : (
                                            <div className="flex items-center justify-center w-full h-full text-slate-400 text-xs">No Image</div>
                                        )}
                                        <span className={`absolute top-3 right-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded backdrop-blur-md ${item.itemType === 'LOST' ? 'bg-red-500/90 text-white' : 'bg-emerald-500/90 text-white'}`}>
                                            {item.itemType}
                                        </span>
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-medium text-slate-900 truncate">{item.title}</h3>
                                            <p className="text-xs text-slate-500 mt-1">{item.category}</p>
                                        </div>
                                        <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${item.status === 'ACTIVE' ? 'bg-blue-50 text-blue-600' : item.status === 'POTENTIAL_MATCH' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                                {item.status.replace('_', ' ')}
                                            </span>
                                            <span className="text-xs text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination UI Controls */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center mt-10 gap-2">
                                <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="px-3 py-1.5 text-sm rounded-md border border-slate-200 disabled:opacity-50 hover:bg-slate-50">Prev</button>
                                <div className="flex gap-1 mx-2">
                                    {[...Array(totalPages)].map((_, index) => (
                                        <button key={index + 1} onClick={() => paginate(index + 1)} className={`w-8 h-8 flex items-center justify-center rounded-md text-sm transition-colors ${currentPage === index + 1 ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                                            {index + 1}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="px-3 py-1.5 text-sm rounded-md border border-slate-200 disabled:opacity-50 hover:bg-slate-50">Next</button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;