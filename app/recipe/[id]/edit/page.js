'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export default function EditRecipe() {
    const { id } = useParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [options, setOptions] = useState({ base_spirit: [], liqueur: [], mixer: [], syrup: [], flavor: [], glass_type: [], ice_type: [] });
    
    const [title, setTitle] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [instructions, setInstructions] = useState('');
    const [glassType, setGlassType] = useState('');
    const [iceType, setIceType] = useState('');
    const [flavor, setFlavor] = useState(''); 
    
    const [selectedSpirits, setSelectedSpirits] = useState({});
    const [selectedLiqueurs, setSelectedLiqueurs] = useState({});
    const [selectedMixers, setSelectedMixers] = useState({});
    const [selectedSyrups, setSelectedSyrups] = useState({});

    const safeParse = (str) => {
        if (!str) return {};
        try { let parsed = JSON.parse(str); if (typeof parsed === 'string') parsed = JSON.parse(parsed); return parsed; } catch (e) { return {}; }
    };

    useEffect(() => {
        const fetchData = async () => {
            const optRes = await fetch('/api/options');
            const optData = await optRes.json();
            const grouped = {
                base_spirit: optData.filter(o => o.category === 'base_spirit'), liqueur: optData.filter(o => o.category === 'liqueur'),
                mixer: optData.filter(o => o.category === 'mixer'), syrup: optData.filter(o => o.category === 'syrup'),
                flavor: optData.filter(o => o.category === 'flavor'), glass_type: optData.filter(o => o.category === 'glass_type'),
                ice_type: optData.filter(o => o.category === 'ice_type')
            };
            setOptions(grouped);

            const recRes = await fetch(`/api/recipes/${id}`);
            const recData = await recRes.json();
            
            setTitle(recData.title || ''); setImageUrl(recData.image_url || ''); setInstructions(recData.instructions || '');
            setGlassType(recData.glass_type || (grouped.glass_type[0]?.option_name || ''));
            setIceType(recData.ice_type || (grouped.ice_type[0]?.option_name || ''));
            
            let oldFlavor = recData.flavors || '';
            if (oldFlavor.includes('{')) oldFlavor = oldFlavor.replace(/["{}]/g, '').split(':')[0] || '';
            setFlavor(oldFlavor || (grouped.flavor[0]?.option_name || ''));

            setSelectedSpirits(safeParse(recData.base_spirits)); setSelectedLiqueurs(safeParse(recData.liqueurs));
            setSelectedMixers(safeParse(recData.mixers)); setSelectedSyrups(safeParse(recData.syrups));
            setLoading(false);
        };
        fetchData();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const recipeData = {
            title, image_url: imageUrl, instructions, glass_type: glassType, ice_type: iceType,
            base_spirits: JSON.stringify(selectedSpirits), liqueurs: JSON.stringify(selectedLiqueurs),
            mixers: JSON.stringify(selectedMixers), syrups: JSON.stringify(selectedSyrups), flavors: flavor
        };
        const res = await fetch(`/api/recipes/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(recipeData) });
        if (res.ok) {
            alert('ปรับปรุงสูตรลับสำเร็จ! 🔄');
            router.push(`/recipe/${id}`);
        }
    };

    const updateIngredient = (name, qty, type) => {
        let setter, current;
        if (type === 'spirit') { setter = setSelectedSpirits; current = selectedSpirits; }
        else if (type === 'liqueur') { setter = setSelectedLiqueurs; current = selectedLiqueurs; }
        else if (type === 'mixer') { setter = setSelectedMixers; current = selectedMixers; }
        else if (type === 'syrup') { setter = setSelectedSyrups; current = selectedSyrups; }
        if (qty === '') { const next = { ...current }; delete next[name]; setter(next); } 
        else setter({ ...current, [name]: qty });
    };

    if (loading) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-amber-500 font-bold">🕯️ Loading Existing Recipe...</div>;

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 p-6 md:p-10 font-sans selection:bg-amber-500 selection:text-zinc-900">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-10 border-b border-zinc-800 pb-6"><h1 className="text-4xl font-black text-amber-500 italic uppercase">Refine The Secret</h1><Link href={`/recipe/${id}`} className="text-zinc-500 hover:text-amber-500 transition-colors font-bold text-sm">← BACK TO RECIPE</Link></div>
                <form onSubmit={handleSubmit} className="space-y-8">
                    
                    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl candle-glow shadow-2xl">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                            
                            <div className="flex justify-center items-center w-full ">
                                <div className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-2xl p-2 bg-zinc-950/50 h-[500px] w-full max-w-[400px] overflow-hidden shadow-xl">
                                    <img src={imageUrl || 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800&auto=format&fit=crop'} className="w-full h-full object-contain rounded-xl opacity-80 transition-all duration-700" alt="Preview"/>
                                </div>
                            </div>

                            <div className="flex flex-col gap-8">
                                <div>
                                    <label className="block text-amber-500 font-black text-xs uppercase tracking-[0.2em] mb-2">Recipe Title</label>
                                    <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200" />
                                </div>

                                <div>
                                    <label className="block text-amber-500 font-black text-xs uppercase tracking-[0.2em] mb-2">Image URL</label>
                                    <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200" />
                                </div>

                                <div className="space-y-6 pt-4 border-t border-zinc-800/50">
                                    <div>
                                        <label className="block text-zinc-500 font-bold text-xs uppercase mb-2 tracking-widest">Glassware</label>
                                        <select value={glassType} onChange={(e) => setGlassType(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none text-zinc-200 cursor-pointer">
                                            {options.glass_type.map(o => <option key={o.id} value={o.option_name}>{o.option_name}</option>)}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-zinc-500 font-bold text-xs uppercase mb-2 tracking-widest">Ice Type</label>
                                        <select value={iceType} onChange={(e) => setIceType(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none text-zinc-200 cursor-pointer">
                                            {options.ice_type.map(o => <option key={o.id} value={o.option_name}>{o.option_name}</option>)}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-amber-600 font-bold text-xs uppercase mb-2 tracking-widest">Flavor Profile</label>
                                        <select value={flavor} onChange={(e) => setFlavor(e.target.value)} className="w-full bg-zinc-950 border border-amber-900/50 rounded-xl p-4 focus:border-amber-500 outline-none text-amber-400 cursor-pointer">
                                            {options.flavor.map(o => <option key={o.id} value={o.option_name}>{o.option_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl"><h3 className="text-amber-500 font-black text-sm uppercase mb-4 tracking-widest">Base Spirits</h3><div className="space-y-3 max-h-64 overflow-y-auto hide-scrollbar">{options.base_spirit.map(s => (<div key={s.id} className="flex gap-2 items-center"><span className="flex-1 text-xs text-zinc-300 truncate">{s.option_name}</span><input type="text" placeholder="ml" value={selectedSpirits[s.option_name] || ''} onChange={(e) => updateIngredient(s.option_name, e.target.value, 'spirit')} className="w-16 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs outline-none focus:border-amber-500 text-center" /></div>))}</div></div>
                        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl"><h3 className="text-amber-500 font-black text-sm uppercase mb-4 tracking-widest">Liqueurs</h3><div className="space-y-3 max-h-64 overflow-y-auto hide-scrollbar">{options.liqueur.map(l => (<div key={l.id} className="flex gap-2 items-center"><span className="flex-1 text-xs text-zinc-300 truncate">{l.option_name}</span><input type="text" placeholder="ml" value={selectedLiqueurs[l.option_name] || ''} onChange={(e) => updateIngredient(l.option_name, e.target.value, 'liqueur')} className="w-16 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs outline-none focus:border-amber-500 text-center" /></div>))}</div></div>
                        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl"><h3 className="text-amber-500 font-black text-sm uppercase mb-4 tracking-widest">Mixers</h3><div className="space-y-3 max-h-64 overflow-y-auto hide-scrollbar">{options.mixer.map(m => (<div key={m.id} className="flex gap-2 items-center"><span className="flex-1 text-xs text-zinc-300 truncate">{m.option_name}</span><input type="text" placeholder="ml" value={selectedMixers[m.option_name] || ''} onChange={(e) => updateIngredient(m.option_name, e.target.value, 'mixer')} className="w-16 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs outline-none focus:border-amber-500 text-center" /></div>))}</div></div>
                        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl"><h3 className="text-amber-500 font-black text-sm uppercase mb-4 tracking-widest">Syrups</h3><div className="space-y-3 max-h-64 overflow-y-auto hide-scrollbar">{options.syrup.map(s => (<div key={s.id} className="flex gap-2 items-center"><span className="flex-1 text-xs text-zinc-300 truncate">{s.option_name}</span><input type="text" placeholder="ml" value={selectedSyrups[s.option_name] || ''} onChange={(e) => updateIngredient(s.option_name, e.target.value, 'syrup')} className="w-16 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs outline-none focus:border-amber-500 text-center" /></div>))}</div></div>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-xl">
                        <label className="block text-amber-500 font-black text-xs uppercase tracking-[0.2em] mb-4">Preparation Method</label>
                        <textarea rows="5" required value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200 font-serif text-lg leading-relaxed shadow-inner" ></textarea>
                    </div>

                    <div className="flex justify-center pt-6 pb-12">
                        <button type="submit" className="bg-gradient-to-r from-amber-600 to-amber-700 text-zinc-950 font-black text-xl px-20 py-5 rounded-full hover:from-amber-500 hover:to-amber-600 transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] active:scale-95 uppercase tracking-tighter">Update Recipe 🔄</button>
                    </div>
                </form>
            </div>
            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}