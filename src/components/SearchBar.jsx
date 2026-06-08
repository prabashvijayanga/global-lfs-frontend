import React from 'react';
import { Search, RotateCcw, SlidersHorizontal } from 'lucide-react';

const SearchBar = ({ 
    searchQuery, setSearchQuery, 
    itemType, setItemType, 
    category, setCategory, 
    onSearch, onReset 
}) => {
    return (
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm mb-8 flex flex-col lg:flex-row gap-3">
            
            {/* Search Input Area */}
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search by title, description, or marks..." 
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            
            {/* Filters Area */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <div className="relative min-w-[140px] sm:min-w-[160px]">
                    <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer"
                        value={itemType}
                        onChange={(e) => setItemType(e.target.value)}
                    >
                        <option value="">All Types</option>
                        <option value="LOST">Lost Items</option>
                        <option value="FOUND">Found Items</option>
                    </select>
                </div>

                <select 
                    className="w-full sm:min-w-[160px] px-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all cursor-pointer"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Documents">Documents & IDs</option>
                    <option value="Keys">Keys</option>
                    <option value="Wallets">Wallets & Bags</option>
                    <option value="Other">Other Assets</option>
                </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 w-full lg:w-auto shrink-0">
                <button 
                    onClick={onSearch}
                    className="flex-1 lg:flex-none px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                >
                    Search
                </button>
                <button 
                    onClick={onReset}
                    className="flex items-center justify-center px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors border border-transparent hover:border-slate-300"
                    title="Reset Filters"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>
            </div>
            
        </div>
    );
};

export default SearchBar;