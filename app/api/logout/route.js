import { NextResponse } from 'next/server';

export async function POST() {
    const response = NextResponse.json({ success: true, message: 'ออกจากระบบและคืนกุญแจบาร์เรียบร้อย 🗝️' });
    
    // ลบคุกกี้ "ทุกตัว" ที่เราเคยแจกตอน Login ทิ้งให้หมด!
    response.cookies.delete('username');
    response.cookies.delete('user_fullname');
    response.cookies.delete('is_admin');
    response.cookies.delete('is_user');
    
    return response;
}