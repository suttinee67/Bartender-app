'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Home() {
    const router = useRouter();
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isManageMode, setIsManageMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);

    const fetchRecipes = async () => {
        const res = await fetch('/api/recipes');
        setRecipes(await res.json());
        setLoading(false);
    };

    useEffect(() => { 
        const hasUsername = document.cookie.split('; ').find(row => row.startsWith('username='));

        if (!hasUsername) {
            router.push('/login');
            return;
        }

        fetchRecipes(); 
        
        if (document.cookie.includes('is_admin=true')) {
            setIsAdmin(true);
        }
    }, [router]);

    const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    const toggleSelectAll = () => setSelectedIds(selectedIds.length === recipes.length ? [] : recipes.map(r => r.id));

    const handleDelete = async (id = null) => {
        const idsToDelete = id ? [id] : selectedIds;
        if (idsToDelete.length === 0) return alert('กรุณาเลือกเมนูที่ต้องการลบ');
        if (!confirm(`🔥 ยืนยันการลบสูตรลับ ${idsToDelete.length} รายการ?`)) return;
        for (const targetId of idsToDelete) { await fetch(`/api/recipes/${targetId}`, { method: 'DELETE' }); }
        alert('ลบสูตรสำเร็จ! 🗑️');
        setSelectedIds([]); setIsManageMode(false); fetchRecipes();
    };

    const handleLogout = () => {
        document.cookie = "username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "is_admin=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        router.push('/login');
    };

    if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-amber-500 font-bold text-2xl tracking-widest">🕯️ Loading...</div>;

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 p-6 md:p-10 font-sans">
            <div className="max-w-7xl mx-auto">
                
                <div className="flex flex-col xl:flex-row justify-between items-center mb-10 border-b border-zinc-800 pb-6 gap-6">
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600 italic tracking-tighter drop-shadow-md">
                        The Secret Bar 🍸
                    </h1>
                    <div className="flex flex-wrap justify-center gap-3">
                        
                        {isAdmin && (
                            <>
                                <Link href="/manage-options" className="px-5 py-2 rounded-xl font-bold text-sm bg-zinc-900 border border-zinc-600 text-zinc-400 hover:text-white hover:border-white hover:bg-zinc-800 transition">
                                    ⚙️ Manage Inventory
                                </Link>
                                <Link href="/create" className="px-5 py-2 rounded-xl font-bold text-sm bg-amber-950/20 border border-amber-500 text-amber-500 hover:bg-amber-600 hover:text-zinc-950 transition shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                                    + Add Recipe
                                </Link>
                                <button onClick={() => { setIsManageMode(!isManageMode); setSelectedIds([]); }} className={`px-5 py-2 rounded-xl font-bold text-sm border transition ${isManageMode ? 'bg-zinc-800 border-zinc-500 text-zinc-300' : 'bg-red-950/20 border-red-800 text-red-500 hover:bg-red-900 hover:text-white'}`}>
                                    {isManageMode ? 'Cancel Manage' : '🗑️ Delete Menu'}
                                </button>
                            </>
                        )}
                        
                        <button onClick={handleLogout} className="px-5 py-2 rounded-xl font-bold text-sm bg-zinc-900 border border-zinc-700 text-zinc-500 hover:border-red-500 hover:text-red-500 transition">
                            🚪 Logout
                        </button>
                    </div>
                </div>

                {isManageMode && isAdmin && (
                    <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl mb-8 flex justify-between items-center animate-fadeIn shadow-lg">
                        <div className="flex items-center gap-4"><button onClick={toggleSelectAll} className="text-amber-500 font-bold text-sm">{selectedIds.length === recipes.length ? 'ยกเลิกการเลือกทั้งหมด' : '☑️ เลือกทั้งหมด'}</button><span className="text-zinc-500 text-sm">| {selectedIds.length} Selected</span></div>
                        <button onClick={() => handleDelete()} disabled={selectedIds.length === 0} className="bg-red-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-red-500 transition disabled:opacity-50 disabled:cursor-not-allowed">ลบที่เลือก</button>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {recipes.length === 0 ? <div className="col-span-full p-20 text-center text-zinc-600">ยังไม่มีสูตรลับในบาร์นี้...</div> : recipes.map(recipe => {
                        
                        let displayFlavor = typeof recipe.flavors === 'string' ? recipe.flavors : '-';
                        if (displayFlavor.includes('{')) displayFlavor = displayFlavor.replace(/["{}]/g, '').split(':')[0] || '-';

                        return (
                            <div key={recipe.id} className="relative bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] transition-all duration-300 group flex flex-col h-[400px]">
                                
                                {isManageMode && isAdmin && <div className="absolute top-3 left-3 z-10 bg-zinc-900/80 p-2 rounded-lg border border-zinc-700"><input type="checkbox" checked={selectedIds.includes(recipe.id)} onChange={() => toggleSelect(recipe.id)} className="w-5 h-5 accent-amber-500 cursor-pointer"/></div>}
                                {isManageMode && isAdmin && <button onClick={() => handleDelete(recipe.id)} className="absolute top-3 right-3 z-10 bg-red-600 text-white p-2 rounded-lg font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 shadow">ลบ</button>}

                                <div className="h-[220px] w-full overflow-hidden bg-zinc-950/80 p-3 border-b border-zinc-800 flex justify-center items-center">
                                    <img src={recipe.image_url} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700" alt={recipe.title} onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800&auto=format&fit=crop'; }}/>
                                </div>
                                
                                <div className="p-5 flex flex-col flex-1 text-center justify-center items-center">
                                    <h2 className="text-2xl font-black text-amber-500 mb-1 line-clamp-2">{recipe.title}</h2>
                                    {displayFlavor && displayFlavor !== '-' && (
                                        <p className="text-amber-600/70 text-sm italic mb-auto">~ {displayFlavor} ~</p>
                                    )}
                                    <Link href={`/recipe/${recipe.id}`} className="mt-4 w-full bg-zinc-950 border border-zinc-800 text-amber-500 text-center py-2 rounded-xl font-bold hover:bg-amber-600 hover:text-zinc-950 transition-colors uppercase text-xs tracking-widest block">
                                        View
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}