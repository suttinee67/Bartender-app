'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ManageOptions() {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('base_spirit');
    const [newItemName, setNewItemName] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    const fetchOptions = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/options');
            const data = await res.json();
            setOptions(data);
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    };

    useEffect(() => { fetchOptions(); }, []);
    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newItemName) return alert('กรุณาใส่ชื่อวัตถุดิบ');

        const res = await fetch('/api/options', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category: activeTab, option_name: newItemName })
        });

        if (res.ok) {
            setNewItemName('');
            fetchOptions();
        } else {
            alert('เกิดข้อผิดพลาดในการเพิ่ม');
        }
    };

    const handleSaveEdit = async (id) => {
        if (!editName) return alert('ชื่อห้ามว่าง');
        const res = await fetch(`/api/options/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ option_name: editName })
        });
        if (res.ok) {
            setEditingId(null);
            fetchOptions();
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบวัตถุดิบนี้? 🗑️')) return;
        const res = await fetch(`/api/options/${id}`, { method: 'DELETE' });
        if (res.ok) fetchOptions();
    };

    if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-amber-500 font-bold">🕯️ กำลังจัดระเบียบสต็อก...</div>;

    const tabs = [
        { id: 'base_spirit', label: 'Base Spirits', icon: '🥃' },
        { id: 'liqueur', label: 'Liqueurs', icon: '🍾' }, // 👈 เพิ่ม Liqueur
        { id: 'mixer', label: 'Mixers', icon: '🥤' },
        { id: 'syrup', label: 'Syrups', icon: '🍯' },
        { id: 'flavor', label: 'Flavors', icon: '🍋' }, // 👈 เพิ่ม รสชาติ
        { id: 'glass_type', label: 'Glassware', icon: '🍸' },
        { id: 'ice_type', label: 'Ice Types', icon: '🧊' }
    ];

    const filteredItems = options.filter(opt => opt.category === activeTab);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 p-6 md:p-10 font-sans">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-6">
                    <h1 className="text-4xl font-black text-amber-500 italic tracking-tighter uppercase drop-shadow-lg">Inventory Control</h1>
                    <Link href="/" className="bg-zinc-800 px-6 py-2 rounded-full font-bold hover:bg-zinc-700 transition border border-zinc-700 text-sm">
                        ← BACK TO BAR
                    </Link>
                </div>

                <div className="flex flex-wrap gap-2 mb-8 bg-zinc-900/50 p-2 rounded-2xl border border-zinc-800 shadow-inner">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setEditingId(null); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all duration-300 ${
                                activeTab === tab.id 
                                ? 'bg-amber-600 text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.4)] scale-105' 
                                : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'
                            }`}
                        >
                            <span>{tab.icon}</span> <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>

                <form onSubmit={handleAdd} className="mb-10 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 candle-glow shadow-xl">
                    <h3 className="text-amber-500 font-bold mb-4 uppercase text-xs tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                        New {activeTab.replace('_', ' ')}
                    </h3>
                    <div className="flex gap-4">
                        <input 
                            type="text" 
                            placeholder="ระบุชื่อวัตถุดิบ..."
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-amber-500 text-zinc-200 transition-all shadow-inner"
                        />
                        <button type="submit" className="bg-amber-600 text-zinc-950 px-8 py-3 rounded-xl font-black hover:bg-amber-500 transition-all active:scale-95">
                            ADD +
                        </button>
                    </div>
                </form>

                <div className="bg-zinc-900/30 rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl backdrop-blur-sm">
                    <div className="p-4 bg-zinc-900/80 border-b border-zinc-800 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                        Stored {activeTab.replace('_', ' ')} list
                    </div>
                    <div className="divide-y divide-zinc-800/50">
                        {filteredItems.length === 0 ? (
                            <div className="p-16 text-center text-zinc-600 italic tracking-widest">
                                คลังหมวดนี้ยังว่างเปล่า...
                            </div>
                        ) : (
                            filteredItems.map(item => (
                                <div key={item.id} className="p-4 px-6 flex justify-between items-center hover:bg-zinc-800/40 transition group">
                                    {editingId === item.id ? (
                                        /* โหมดแก้ไข */
                                        <div className="flex gap-2 w-full animate-fadeIn">
                                            <input 
                                                type="text" 
                                                value={editName} 
                                                onChange={(e) => setEditName(e.target.value)} 
                                                className="flex-1 bg-zinc-950 border border-amber-600/50 p-2 rounded-lg outline-none text-zinc-200"
                                            />
                                            <button onClick={() => handleSaveEdit(item.id)} className="bg-green-700/80 text-white px-4 py-1 rounded-lg font-bold text-xs hover:bg-green-600">SAVE</button>
                                            <button onClick={() => setEditingId(null)} className="bg-zinc-700 text-zinc-300 px-4 py-1 rounded-lg font-bold text-xs hover:bg-zinc-600">CANCEL</button>
                                        </div>
                                    ) : (
                                        /* โหมดแสดงผล */
                                        <>
                                            <span className="text-lg font-medium text-zinc-300 group-hover:text-amber-400 transition-colors">
                                                {item.option_name}
                                            </span>
                                            <div className="flex gap-4 opacity-40 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => { setEditingId(item.id); setEditName(item.option_name); }} 
                                                    className="text-amber-500 hover:text-amber-300 text-sm font-bold"
                                                >
                                                    EDIT
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(item.id)} 
                                                    className="text-zinc-600 hover:text-red-500 text-sm font-bold"
                                                >
                                                    DELETE
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}