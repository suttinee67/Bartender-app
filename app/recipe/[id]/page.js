'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export default function RecipeDetail() {
    const { id } = useParams();
    const router = useRouter();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loggedInUser, setLoggedInUser] = useState(null);
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentText, setEditCommentText] = useState('');

    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const user = document.cookie.split('; ').find(row => row.startsWith('username='))?.split('=')[1];
        if (user) setLoggedInUser(user);
        
        if (document.cookie.includes('is_admin=true')) {
            setIsAdmin(true);
        }

        fetch(`/api/recipes/${id}`).then(res => res.json()).then(data => {
            setRecipe(data); setLoading(false);
        });
        fetchComments();
    }, [id]);

    const fetchComments = async () => { const res = await fetch(`/api/comments?recipeId=${id}`); if(res.ok) setComments(await res.json()); };
    const handleDeleteRecipe = async () => { if (!confirm('🔥 ยืนยันการทำลายคัมภีร์สูตรนี้?')) return; const res = await fetch(`/api/recipes/${id}`, { method: 'DELETE' }); if (res.ok) { alert('ลบสูตรสำเร็จ!'); router.push('/'); } };
    const handlePostComment = async (e) => { e.preventDefault(); if (!newComment.trim()) return; const res = await fetch('/api/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ recipe_id: id, username: loggedInUser || 'Anonymous', comment_text: newComment }) }); if (res.ok) { setNewComment(''); fetchComments(); } };
    const handleDeleteComment = async (commentId) => { if (!confirm('🗑️ ลบคอมเมนต์นี้?')) return; const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' }); if (res.ok) fetchComments(); };
    const startEditComment = (comment) => { setEditingCommentId(comment.id); setEditCommentText(comment.comment_text); };
    const handleSaveEditComment = async (commentId) => { if (!editCommentText.trim()) return alert('ห้ามเว้นว่างนะ'); const res = await fetch(`/api/comments/${commentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ comment_text: editCommentText }) }); if (res.ok) { setEditingCommentId(null); fetchComments(); } };

    if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-amber-500 font-bold">🕯️ Loading...</div>;
    if (!recipe) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-red-500 font-bold">ไม่พบสูตรลับนี้</div>;

    const safeParse = (str) => { if (!str) return {}; try { let parsed = JSON.parse(str); if (typeof parsed === 'string') parsed = JSON.parse(parsed); return parsed; } catch (e) { return {}; } };

    const spirits = safeParse(recipe.base_spirits);
    const liqueurs = safeParse(recipe.liqueurs);
    const mixers = safeParse(recipe.mixers);
    const syrups = safeParse(recipe.syrups);

    let displayFlavor = typeof recipe.flavors === 'string' ? recipe.flavors : '-';
    if (displayFlavor.includes('{')) displayFlavor = displayFlavor.replace(/["{}]/g, '').split(':')[0] || '-';

    const renderIngredients = (title, items, isItalic = false) => {
        const entries = Object.entries(items);
        if (entries.length === 0) return null;
        return (
            <div className="mb-5">
                <h4 className="text-zinc-500 font-bold text-xs uppercase tracking-widest mb-2 border-l-2 border-zinc-700 pl-2">{title}</h4>
                {entries.map(([name, qty]) => (<div key={name} className={`flex justify-between border-b border-zinc-800/50 py-2 ${isItalic ? 'italic text-zinc-400' : 'text-zinc-200'}`}><span>{name}</span> <span className="text-amber-400 not-italic font-medium">{qty}</span></div>))}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 p-6 md:p-10 font-sans">
            <div className="max-w-5xl mx-auto bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl candle-glow shadow-2xl">
                <div className="flex justify-between items-center mb-8">
                    <Link href="/" className="text-zinc-500 hover:text-amber-500 font-bold text-xs uppercase transition-colors">← Back</Link>
                    
                    {isAdmin && (
                        <div className="flex gap-3">
                            <Link href={`/recipe/${id}/edit`} className="bg-zinc-800 text-zinc-300 px-4 py-2 rounded-lg font-bold text-xs hover:bg-zinc-700 border border-zinc-700 transition">✏️ Edit</Link>
                            <button onClick={handleDeleteRecipe} className="bg-red-950/40 text-red-500 px-4 py-2 rounded-lg font-bold text-xs hover:bg-red-900 hover:text-white border border-red-900/50 transition">🗑️ Delete</button>
                        </div>
                    )}
                </div>
                
                <div className="mb-10 text-center md:text-left">
                    <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600 drop-shadow-[0_2px_10px_rgba(245,158,11,0.5)] italic tracking-tighter">{recipe.title}</h1>
                    {displayFlavor && displayFlavor !== '-' && <p className="text-xl text-amber-500/70 italic tracking-widest mt-2 font-serif">~ {displayFlavor} ~</p>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="flex justify-center items-center h-full w-full"><div className="h-[550px] w-full max-w-[400px] rounded-2xl overflow-hidden border border-zinc-800 shadow-xl bg-zinc-950/50 p-2"><img src={recipe.image_url} className="w-full h-full object-contain hover:scale-105 transition-transform duration-700 rounded-xl" alt={recipe.title} onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800&auto=format&fit=crop'; }}/></div></div>
                    <div className="space-y-6"><div className="bg-zinc-800/40 p-8 rounded-2xl border border-amber-900/20 shadow-inner h-full"><h3 className="text-amber-500 font-black mb-6 uppercase tracking-[0.2em] text-sm flex items-center gap-2"><span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span> Ingredients</h3><div className="max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">{renderIngredients('Base Spirits', spirits)}{renderIngredients('Liqueurs', liqueurs)}{renderIngredients('Mixers', mixers, true)}{renderIngredients('Syrups', syrups, true)}</div></div></div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-8 p-6 bg-zinc-950/50 rounded-2xl border border-zinc-800"><div className="flex-1 text-center sm:text-left"><p className="text-xs uppercase tracking-[0.2em] text-zinc-600 font-black mb-1">Glassware</p><p className="text-amber-400 font-medium text-lg">{recipe.glass_type || '-'}</p></div><div className="hidden sm:block w-px bg-zinc-800"></div><div className="flex-1 text-center sm:text-left"><p className="text-xs uppercase tracking-[0.2em] text-zinc-600 font-black mb-1">Ice Type</p><p className="text-amber-400 font-medium text-lg">{recipe.ice_type || '-'}</p></div></div>
                <div className="mt-8 bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-lg"><h3 className="text-xl font-black text-amber-500 mb-6 uppercase tracking-[0.2em]">Preparation Method</h3><p className="leading-relaxed text-lg font-serif text-zinc-300 whitespace-pre-wrap">{recipe.instructions}</p></div>
                
                {/* Guestbook */}
                <div className="mt-16 pt-10 border-t border-zinc-800">
                    <h3 className="text-2xl font-bold text-zinc-500 mb-8 italic">Guestbook</h3>
                    <form onSubmit={handlePostComment} className="flex gap-4 mb-10"><input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-6 py-4 text-zinc-300 focus:border-amber-500 outline-none" placeholder="กระซิบความในใจที่นี่..." /><button className="bg-amber-600 text-zinc-950 font-black px-10 rounded-xl hover:bg-amber-500 transition">ส่ง</button></form>
                    <div className="space-y-6 text-sm">{comments.length === 0 ? <p className="text-zinc-600 italic">ยังไม่มีใครทิ้งข้อความไว้...</p> : comments.map(c => (<div key={c.id} className="flex gap-4 group"><div className="text-amber-700 text-2xl">👤</div><div className="flex-1"><p className="font-bold text-amber-500/50 mb-1">{c.username || 'Guest'}</p>{editingCommentId === c.id ? (<div className="flex gap-2"><input type="text" value={editCommentText} onChange={(e)=>setEditCommentText(e.target.value)} className="flex-1 bg-zinc-950 border border-amber-600/50 p-3 rounded-lg outline-none text-zinc-200" /><button onClick={() => handleSaveEditComment(c.id)} className="bg-green-700/80 text-white px-4 rounded-lg font-bold">SAVE</button><button onClick={() => setEditingCommentId(null)} className="bg-zinc-700 text-zinc-300 px-4 rounded-lg font-bold">CANCEL</button></div>) : (<div className="bg-zinc-800/50 p-4 rounded-2xl rounded-tl-none border border-zinc-800 shadow-sm text-zinc-200 flex justify-between items-start"><p>{c.comment_text}</p>
                                            
                    {isAdmin && (
                        <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity ml-4"><button onClick={() => startEditComment(c)} className="text-amber-500 hover:text-amber-300 font-bold text-xs">EDIT</button><button onClick={() => handleDeleteComment(c.id)} className="text-zinc-500 hover:text-red-500 font-bold text-xs">DELETE</button></div>
                    )}
                    </div>)}</div></div>))}</div>
                </div>

            </div>
            <style jsx>{` .custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; } .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d97706; } `}</style>
        </div>
    );
}