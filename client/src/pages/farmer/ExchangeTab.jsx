import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { exchangeAPI } from '../../utils/api';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import BackButton from '../../components/BackButton';

const ExchangeTab = () => {
    const [activeCategory, setActiveCategory] = useState('All');
    const [exchanges, setExchanges] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuthStore();

    const categories = ['All', 'Crops', 'Equipment', 'Seeds', 'Others'];

    useEffect(() => {
        fetchExchanges();
    }, []);

    const fetchExchanges = async () => {
        setLoading(true);
        try {
            const response = await exchangeAPI.getOpen();
            setExchanges(response.data.exchanges || []);
        } catch (err) {
            console.error('Exchanges fetch error:', err);
            toast.error('Failed to fetch exchanges');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (exchangeID) => {
        if (!window.confirm('Are you sure you want to accept this exchange offer?')) return;
        
        try {
            await exchangeAPI.accept(exchangeID);
            toast.success('Exchange accepted successfully!');
            fetchExchanges(); // Refresh list
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to accept exchange');
        }
    };

    const filtered = activeCategory === 'All'
        ? exchanges
        : exchanges.filter(e => (e.category || 'Crops') === activeCategory);

    const getCategoryIcon = (cat) => {
        switch (cat) {
            case 'Crops': return '🌾';
            case 'Equipment': return '🔧';
            case 'Seeds': return '🌱';
            default: return '📦';
        }
    };

    return (
        <div className="gf-page gf-animate-in min-h-screen bg-gray-50 pb-24">
            {/* Header */}
            <div className="bg-green-600 text-white p-6 rounded-b-[40px] shadow-lg mb-8">
                <div className="max-w-4xl mx-auto">
                    <BackButton />
                    <h1 className="text-3xl font-black mb-1">🔄 Exchange Market</h1>
                    <p className="text-green-100 text-sm font-medium">Browse open barter offers from other farmers</p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4">
                {/* Post Exchange Button */}
                <div className="mb-8">
                    <Link to="/farmer/exchange/new" className="group relative w-full bg-white shadow-md border-2 border-green-500 text-green-600 py-4 rounded-3xl font-black flex items-center justify-center gap-3 hover:bg-green-500 hover:text-white transition-all duration-300">
                        <i className="fas fa-plus-circle text-xl group-hover:rotate-90 transition-transform"></i>
                        <span className="uppercase tracking-widest text-sm">Post New Barter Offer</span>
                    </Link>
                </div>

                {/* Category Tabs */}
                <div className="mb-8 overflow-hidden">
                    <div className="flex gap-2 overflow-x-auto py-2 scrollbar-hide">
                        {categories.map(c => (
                            <button
                                key={c}
                                className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeCategory === c ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'bg-white text-gray-400 border border-gray-100 hover:border-green-200 hover:text-green-600'}`}
                                onClick={() => setActiveCategory(c)}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Exchange Cards */}
                <div className="mb-12">
                    {loading ? (
                        <div className="flex flex-col gap-5">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 animate-pulse">
                                    <div className="flex gap-4">
                                        <div className="w-14 h-14 bg-gray-100 rounded-2xl"></div>
                                        <div className="flex-1">
                                            <div className="h-5 bg-gray-100 rounded w-1/2 mb-3"></div>
                                            <div className="h-3 bg-gray-50 rounded w-1/4"></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="bg-white rounded-[40px] p-16 text-center shadow-sm border border-gray-100">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <i className="fas fa-exchange-alt text-3xl text-gray-200"></i>
                            </div>
                            <h3 className="text-xl font-black text-gray-800 mb-2">No Offers Found</h3>
                            <p className="text-gray-400 text-sm max-w-xs mx-auto mb-8">It looks like there aren't any offers in this category yet. Be the first to post one!</p>
                            <Link to="/farmer/exchange/new" className="inline-block bg-green-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-green-700 transition-all">
                                Create Offer
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6">
                            {filtered.map((item) => (
                                <div key={item.exchangeID} className="group relative bg-white rounded-[32px] p-6 shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 overflow-hidden">
                                    {/* Glassy Background Ornament */}
                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-green-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                    
                                    {/* Card Header: User & ID */}
                                    <div className="flex justify-between items-center mb-6 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform duration-500">
                                                    {getCategoryIcon(item.category || 'Crops')}
                                                </div>
                                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm">
                                                    <i className="fas fa-check-circle text-green-500 text-[10px]"></i>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-900 leading-none mb-1">{item.offeredItem}</div>
                                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-gray-400">
                                                    <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-md uppercase tracking-tighter">
                                                        {item.category || 'Crops'}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="text-gray-900">By {item.requesterName}</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                                                        <i className="fas fa-phone-alt text-[9px]"></i>
                                                        {item.requesterPhone}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 text-gray-400 font-mono text-[9px] px-2.5 py-1.5 rounded-xl border border-gray-100 group-hover:border-green-200 group-hover:text-green-600 transition-colors">
                                            ID: {item.exchangeID}
                                        </div>
                                    </div>

                                    {/* Main Content: The Barter Logic */}
                                    <div className="flex flex-col md:flex-row gap-4 mb-6 relative z-10">
                                        {/* Offer Box */}
                                        <div className="flex-1 bg-gradient-to-br from-blue-50/50 to-indigo-50/30 rounded-3xl p-5 border border-blue-100/50 group-hover:border-blue-200 transition-colors">
                                            <div className="flex items-center justify-between mb-3">
                                                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-white/80 px-2 py-1 rounded-lg">Offering</span>
                                                <i className="fas fa-arrow-up-right-dots text-blue-300"></i>
                                            </div>
                                            <div className="text-xl font-black text-gray-900 mb-1">{item.offeredQuantity} <span className="text-xs font-normal text-gray-500">kg</span></div>
                                            <div className="text-[11px] font-bold text-blue-600/70">Est. Value: ₹{item.calculatedOfferedValue}</div>
                                        </div>

                                        {/* Swap Icon Animation */}
                                        <div className="hidden md:flex items-center justify-center">
                                            <div className="w-10 h-10 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-400 group-hover:rotate-180 group-hover:text-green-500 transition-all duration-700">
                                                <i className="fas fa-exchange-alt"></i>
                                            </div>
                                        </div>

                                        {/* Wants Box */}
                                        <div className="flex-1 bg-gradient-to-br from-amber-50/50 to-orange-50/30 rounded-3xl p-5 border border-amber-100/50 group-hover:border-amber-200 transition-colors relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl animate-pulse"></div>
                                            <div className="flex items-center justify-between mb-3">
                                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest bg-white/80 px-2 py-1 rounded-lg">Seeking</span>
                                                <i className="fas fa-search-dollar text-amber-300"></i>
                                            </div>
                                            <div className="text-lg font-black text-gray-900 mb-1 truncate">{item.requestedItem}</div>
                                            <div className="text-[11px] font-bold text-amber-600/70">{item.requestedQuantity} kg needed</div>
                                        </div>
                                    </div>

                                    {/* Footer: Date & CTA */}
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-50 relative z-10">
                                        <div className="flex items-center gap-2 text-[11px] font-bold text-gray-300 uppercase tracking-tighter">
                                            <i className="far fa-clock"></i>
                                            {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </div>
                                        
                                        {item.requesterCustomID === user?.customID ? (
                                            <div className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-50 text-gray-400 text-xs font-black uppercase tracking-widest border border-gray-100">
                                                <span className="w-2 h-2 rounded-full bg-gray-300 animate-pulse"></span>
                                                Your Listing
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => handleAccept(item.exchangeID)}
                                                className="relative overflow-hidden bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-black text-xs uppercase tracking-widest py-3.5 px-8 rounded-2xl shadow-lg shadow-green-200 hover:shadow-green-300 transition-all active:scale-95 flex items-center gap-2 group/btn"
                                            >
                                                <i className="fas fa-handshake mr-1 group-hover/btn:translate-x-1 transition-transform"></i>
                                                Accept Swap
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* My Exchange Requests Shortcuts */}
                <div className="pb-12">
                    <div className="flex items-center justify-between mb-6 px-1">
                        <h3 className="text-lg font-black text-gray-800 uppercase tracking-widest">My Exchange Hub</h3>
                        <Link to="/farmer/exchanges/sent" className="text-[10px] font-black text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1.5 rounded-lg border border-green-100">History</Link>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/farmer/exchanges/sent" className="group bg-white p-5 rounded-[28px] flex-1 text-center shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300">
                            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:bg-blue-100 transition-all">
                                <i className="fas fa-paper-plane text-base"></i>
                            </div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</div>
                            <div className="text-sm font-black text-gray-700">Sent</div>
                        </Link>
                        <Link to="/farmer/exchanges/received" className="group bg-white p-5 rounded-[28px] flex-1 text-center shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300">
                            <div className="w-12 h-12 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:bg-green-100 transition-all">
                                <i className="fas fa-inbox text-base"></i>
                            </div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Incoming</div>
                            <div className="text-sm font-black text-gray-700">Received</div>
                        </Link>
                        <Link to="/farmer/disputes" className="group bg-white p-5 rounded-[28px] flex-1 text-center shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300">
                            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:bg-red-100 transition-all">
                                <i className="fas fa-gavel text-base"></i>
                            </div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Support</div>
                            <div className="text-sm font-black text-gray-700">Disputes</div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExchangeTab;
