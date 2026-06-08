import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Upload, FileText } from 'lucide-react';

const ReportItem = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        itemType: 'LOST', title: '', description: '', category: 'Electronics',
        incidentDate: '', addressLine: '', city: '', contactName: '', contactPhone: '',
        country: 'Sri Lanka', latitude: 6.9271, longitude: 79.8612
    });
    const [imageFile, setImageFile] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const itemResponse = await API.post('/items', formData);
            const newItemId = itemResponse.data.id;

            if (imageFile) {
                const imageFormData = new FormData();
                imageFormData.append('file', imageFile);
                await API.post(`/items/${newItemId}/image`, imageFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            toast.success('Item reported safely!');
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            toast.error('Failed to register report.');
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full px-3 py-2 mt-1 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";
    const labelClasses = "block text-xs font-semibold text-slate-600 uppercase tracking-wider";

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-4">
            <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
                
                <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Report Missing or Found Asset</h2>
                        <p className="text-xs text-slate-500 mt-1">Fill out the parameters for precise match indexing.</p>
                    </div>
                    <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-2 rounded-md transition-colors">
                        <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Column One: Specs */}
                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><FileText className="w-3.5 h-3.5"/> Specifications</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClasses}>Type</label>
                                    <select name="itemType" value={formData.itemType} onChange={handleChange} className={inputClasses}>
                                        <option value="LOST">Lost</option>
                                        <option value="FOUND">Found</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClasses}>Category</label>
                                    <select name="category" value={formData.category} onChange={handleChange} className={inputClasses}>
                                        <option value="Electronics">Electronics</option>
                                        <option value="Documents">Documents/IDs</option>
                                        <option value="Keys">Keys</option>
                                        <option value="Wallets">Wallets/Bags</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className={labelClasses}>Asset Title</label>
                                <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Leather Wallet" className={inputClasses} />
                            </div>
                            <div>
                                <label className={labelClasses}>Asset Description</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" placeholder="Detail color, serial keys, marks..." className={`${inputClasses} resize-none`}></textarea>
                            </div>
                            <div>
                                <label className={labelClasses}>Upload Reference Image</label>
                                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="w-full mt-1 text-xs file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 text-slate-500 cursor-pointer" />
                            </div>
                        </div>

                        {/* Column Two: Context/Contact */}
                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><Upload className="w-3.5 h-3.5"/> Registry Context</h3>
                            <div>
                                <label className={labelClasses}>Incident Timestamp</label>
                                <input type="datetime-local" name="incidentDate" value={formData.incidentDate} onChange={handleChange} required className={inputClasses} />
                            </div>
                            <div>
                                <label className={labelClasses}>Location Address</label>
                                <input type="text" name="addressLine" value={formData.addressLine} onChange={handleChange} required placeholder="e.g. Near main hall entrance" className={inputClasses} />
                            </div>
                            <div>
                                <label className={labelClasses}>City</label>
                                <input type="text" name="city" value={formData.city} onChange={handleChange} required placeholder="Colombo" className={inputClasses} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClasses}>Contact Person</label>
                                    <input type="text" name="contactName" value={formData.contactName} onChange={handleChange} required placeholder="Name" className={inputClasses} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Phone Number</label>
                                    <input type="tel" name="contactPhone" value={formData.contactPhone} onChange={handleChange} required placeholder="Phone" className={inputClasses} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button type="submit" disabled={loading} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 shadow-sm">
                            {loading ? 'Processing Registry...' : 'Submit Registry'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReportItem;