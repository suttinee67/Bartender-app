'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [isLoginMode, setIsLoginMode] = useState(true);
    
    const [formData, setFormData] = useState({ 
        firstName: '', lastName: '', phone: '', 
        username: '', password: '', role: 'user', devCode: '' 
    });
    
    const [error, setError] = useState('');
    const router = useRouter();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const endpoint = isLoginMode ? '/api/login' : '/api/register';
        
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (res.ok) {
            if (isLoginMode) {
                alert(`เข้าสู่ระบบสำเร็จ! ยินดีต้อนรับคุณ ${formData.username} 🥂`);
                window.location.href = '/'; 
            } else {
                alert('สมัครสมาชิกสำเร็จ! ยินดีต้อนรับสู่คลับลับของเราค่ะ 🎟️');
                setIsLoginMode(true); 
                setFormData({ ...formData, password: '', devCode: '' }); 
            }
        } else {
            setError(data.error || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ/สมัครสมาชิก 🚫');
        }
    };

    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 font-sans relative overflow-hidden">
            
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="w-full max-w-lg bg-zinc-900/60 border border-zinc-800 p-8 md:p-10 rounded-3xl candle-glow shadow-2xl backdrop-blur-sm relative z-10 my-8">

                <div className="flex mb-8 bg-zinc-950/80 border border-zinc-800 rounded-xl p-1.5 shadow-inner">
                    <button 
                        type="button"
                        className={`flex-1 py-3 rounded-lg font-black text-xs uppercase tracking-widest transition-all duration-300 ${isLoginMode ? 'bg-amber-600/20 text-amber-500 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]' : 'text-zinc-600 hover:text-zinc-300'}`}
                        onClick={() => { setIsLoginMode(true); setError(''); }}
                    >
                        Sign In
                    </button>
                    <button 
                        type="button"
                        className={`flex-1 py-3 rounded-lg font-black text-xs uppercase tracking-widest transition-all duration-300 ${!isLoginMode ? 'bg-amber-600/20 text-amber-500 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]' : 'text-zinc-600 hover:text-zinc-300'}`}
                        onClick={() => { setIsLoginMode(false); setError(''); }}
                    >
                        Register
                    </button>
                </div>

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600 italic tracking-tighter uppercase mb-2">
                        {isLoginMode ? 'Welcome' : 'Join The Club'}
                    </h1>
                    <p className="text-zinc-500 text-xs tracking-[0.2em] uppercase font-bold">
                        {isLoginMode ? 'Authorized Access Only' : 'Request Bar Access'}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-950/40 border border-red-900/50 text-red-500 p-4 rounded-xl mb-6 text-center text-sm font-bold animate-pulse shadow-inner">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {!isLoginMode && (
                        <div className="space-y-5 animate-fadeIn">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-amber-500 font-black text-xs uppercase tracking-widest mb-2">First Name</label>
                                    <input 
                                        type="text" name="firstName" value={formData.firstName} onChange={handleChange} required={!isLoginMode}
                                        //placeholder="ชื่อจริง..."
                                        className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200 shadow-inner text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-amber-500 font-black text-xs uppercase tracking-widest mb-2">Last Name</label>
                                    <input 
                                        type="text" name="lastName" value={formData.lastName} onChange={handleChange} required={!isLoginMode}
                                        //placeholder="นามสกุล..."
                                        className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200 shadow-inner text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-amber-500 font-black text-xs uppercase tracking-widest mb-2">Phone</label>
                                <input 
                                    type="tel" name="phone" value={formData.phone} onChange={handleChange} required={!isLoginMode}
                                    //placeholder="เบอร์โทรศัพท์..."
                                    className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200 shadow-inner text-sm"
                                />
                            </div>
                            <hr className="my-6 border-zinc-800/50" />
                        </div>
                    )}

                    <div>
                        <label className="block text-amber-500 font-black text-xs uppercase tracking-widest mb-2">Username</label>
                        <input 
                            type="text" name="username" value={formData.username} onChange={handleChange} required
                            //placeholder="นามแฝงของคุณ..."
                            className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200 shadow-inner text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-amber-500 font-black text-xs uppercase tracking-widest mb-2">Password</label>
                        <input 
                            type="password" name="password" value={formData.password} onChange={handleChange} required
                            //placeholder="รหัสผ่านลับ..."
                            className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-zinc-200 shadow-inner text-sm"
                        />
                    </div>

                    {!isLoginMode && (
                        <div className="border-t border-zinc-800 pt-6 mt-4 animate-fadeIn">
                            <label className="block text-amber-500 font-black text-xs uppercase tracking-widest mb-2">Membership Level</label>
                            <select 
                                name="role" value={formData.role} onChange={handleChange} 
                                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 focus:border-amber-500 outline-none transition-all text-amber-500 font-bold text-sm mb-4 cursor-pointer"
                            >
                                <option value="user">VIP Guest (ลูกค้าทั่วไป - ดูสูตรได้)</option>
                                <option value="admin">Bartender / Admin (พนักงาน - จัดการสูตรได้)</option>
                            </select>

                            {formData.role === 'admin' && (
                                <div className="animate-fadeIn bg-red-950/10 p-5 rounded-2xl border border-red-900/30">
                                    <label className="block text-red-500 font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                                        🔒 Developer Secret Code
                                    </label>
                                    <input 
                                        type="password" name="devCode" value={formData.devCode} onChange={handleChange} required={formData.role === 'admin'}
                                        //placeholder="ใส่รหัสลับ (DEV999)..."
                                        className="w-full bg-zinc-950 border border-red-900/50 rounded-xl p-4 focus:border-red-500 outline-none transition-all text-red-400 shadow-inner text-sm"
                                    />
                                    <p className="text-[10px] text-zinc-500 mt-3 italic">* อนุญาตเฉพาะบาร์เทนเดอร์ที่มีรหัสผ่านพิเศษเท่านั้น</p>
                                </div>
                            )}
                        </div>
                    )}
                    
                    <button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-zinc-950 font-black text-lg py-4 rounded-xl hover:from-amber-500 hover:to-amber-600 transition-all shadow-[0_0_20px_rgba(245,158,11,0.2)] active:scale-95 uppercase tracking-widest mt-8"
                    >
                        {isLoginMode ? 'Enter the Bar 🗝️' : 'Request Access 🎟️'}
                    </button>
                </form>
                
            </div>
        </div>
    );
}