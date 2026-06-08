import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api'; 
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle2, XCircle, Hand, MapPin, Calendar, User } from 'lucide-react';

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claims, setClaims] = useState([]);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const [claimData, setClaimData] = useState({ identity: '', contact: '', details: '' });

  const currentUserEmail = localStorage.getItem('email'); 
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    fetchItemAndClaims();
  }, [id]);

  const fetchItemAndClaims = async () => {
    try {
      const [itemRes, claimsRes] = await Promise.all([API.get(`/items/${id}`), API.get(`/claims/item/${id}`)]);
      setItem(itemRes.data);
      setClaims(claimsRes.data);
    } catch (err) {
      toast.error("Failed to load details");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    setSubmittingClaim(true);
    const formattedProof = `ID/Passport/License: ${claimData.identity}\nContact: ${claimData.contact}\nSpecific Proof: ${claimData.details}`;

    try {
      await API.post(`/claims/item/${id}`, { proofDescription: formattedProof });
      toast.success("Claim submitted successfully!");
      setShowClaimForm(false);
      setClaimData({ identity: '', contact: '', details: '' });
      fetchItemAndClaims(); 
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit claim.");
    } finally {
      setSubmittingClaim(false);
    }
  };

  const confirmAction = (message, onConfirm) => {
    toast((t) => (
        <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-slate-800">{message}</p>
            <div className="flex gap-2 justify-end mt-2">
                <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors">Cancel</button>
                <button onClick={() => { onConfirm(); toast.dismiss(t.id); }} className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">Confirm</button>
            </div>
        </div>
    ), { duration: Infinity });
  };

  const handleApprove = (claimId) => {
    confirmAction("Approve this claim? Item will be marked as Resolved.", async () => {
        try {
            await API.put(`/claims/${claimId}/approve`);
            toast.success("Claim Approved!");
            fetchItemAndClaims();
          } catch (err) {
            toast.error("Failed to approve claim.");
          }
    });
  };

  const handleReject = (claimId) => {
    confirmAction("Are you sure you want to reject this claim?", async () => {
        try {
            await API.put(`/claims/${claimId}/reject`);
            toast.success("Claim Rejected.");
            fetchItemAndClaims();
          } catch (err) {
            toast.error("Failed to reject claim.");
          }
    });
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen bg-slate-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  if (!item) return <div className="text-center mt-20 text-slate-500">Item not found.</div>;

  const isReporter = (item.reporter?.email && currentUserEmail && item.reporter.email.toLowerCase() === currentUserEmail.toLowerCase()) || (item.reporter?.id && currentUserId && String(item.reporter.id) === String(currentUserId));
  const pendingClaims = claims.filter(c => c.status === 'PENDING');

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
          <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition"><ArrowLeft className="w-5 h-5"/></button>
              <h1 className="text-xl font-bold text-slate-900">{item.title}</h1>
          </div>
          <div className="flex gap-2">
            <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${item.itemType === 'LOST' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>{item.itemType}</span>
            <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${item.status === 'ACTIVE' ? 'bg-blue-50 text-blue-600' : item.status === 'POTENTIAL_MATCH' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>{item.status.replace('_', ' ')}</span>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-100 rounded-xl flex items-center justify-center h-80 overflow-hidden">
            {item.imageUrl ? <img src={`http://localhost:8080${item.imageUrl}`} alt={item.title} className="object-cover w-full h-full" /> : <span className="text-slate-400 text-sm font-medium">No Image Uploaded</span>}
          </div>

          <div className="flex flex-col">
            <div className="space-y-4 flex-1">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Item Details</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-slate-400 mt-0.5" />
                      <div><p className="text-[10px] text-slate-400 font-medium uppercase">Reporter</p><p className="text-sm font-medium text-slate-800">{item.reporter?.fullName}</p></div>
                  </div>
                  <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
                      <div><p className="text-[10px] text-slate-400 font-medium uppercase">Date</p><p className="text-sm font-medium text-slate-800">{new Date(item.incidentDate).toLocaleDateString()}</p></div>
                  </div>
                  <div className="flex items-start gap-2 col-span-2">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                      <div><p className="text-[10px] text-slate-400 font-medium uppercase">Location</p><p className="text-sm font-medium text-slate-800">{item.location?.addressLine}, {item.location?.city}</p></div>
                  </div>
              </div>
            </div>

            {/* Claim Action Button */}
            {!isReporter && (item.status === 'ACTIVE' || item.status === 'POTENTIAL_MATCH') && !showClaimForm && (
              <button onClick={() => setShowClaimForm(true)} className="mt-6 w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-medium text-sm py-3 rounded-lg hover:bg-blue-700 transition-colors">
                <Hand className="w-4 h-4" /> Claim this Item
              </button>
            )}
          </div>
        </div>

        {/* Clean Claim Form */}
        {showClaimForm && (
          <div className="p-6 bg-slate-50 border-t border-slate-100">
            <div className="mb-4">
              <h3 className="text-base font-semibold text-slate-900">Proof of Ownership</h3>
              <p className="text-xs text-slate-500">Provide details so the reporter can securely verify your identity.</p>
            </div>
            <form onSubmit={handleSubmitClaim} className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">National ID / Passport</label>
                  <input type="text" required className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 outline-none" value={claimData.identity} onChange={(e) => setClaimData({...claimData, identity: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number</label>
                  <input type="text" required className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 outline-none" value={claimData.contact} onChange={(e) => setClaimData({...claimData, contact: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Identifying Details</label>
                <textarea required rows="2" className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 outline-none resize-none" placeholder="e.g., Serial numbers, unique scratches..." value={claimData.details} onChange={(e) => setClaimData({...claimData, details: e.target.value})}></textarea>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowClaimForm(false)} className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 text-slate-600 rounded-md hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={submittingClaim} className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">{submittingClaim ? 'Submitting...' : 'Submit Claim'}</button>
              </div>
            </form>
          </div>
        )}

        {/* Reporter's Pending Claims View */}
        {isReporter && pendingClaims.length > 0 && (
          <div className="bg-slate-50 border-t border-slate-200 p-6">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Pending Review ({pendingClaims.length})</h2>
            <div className="space-y-3">
              {pendingClaims.map((claim) => (
                <div key={claim.id} className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row justify-between gap-4 sm:items-start shadow-sm">
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 text-sm flex items-center gap-2"><User className="w-4 h-4 text-slate-400"/> {claim.claimant?.fullName}</h4>
                    <pre className="mt-2 text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 whitespace-pre-wrap font-sans">{claim.proofDescription}</pre>
                  </div>
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button onClick={() => handleApprove(claim.id)} className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded hover:bg-emerald-100 transition"><CheckCircle2 className="w-3 h-3"/> Approve</button>
                    <button onClick={() => handleReject(claim.id)} className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-bold rounded hover:bg-red-100 transition"><XCircle className="w-3 h-3"/> Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemDetails;