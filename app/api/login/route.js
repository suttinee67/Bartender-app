// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { username, password } = await request.json();
        const { rows: users } = await sql`
            SELECT * FROM users 
            WHERE username = ${username} AND password = ${password}
        `;

        if (users.length > 0) {
            const user = users[0];
            const response = NextResponse.json({ success: true, message: 'เข้าสู่ระบบสำเร็จ', role: user.role });
            
            // แจกคุกกี้ Username
            response.cookies.set('username', user.username, { path: '/', maxAge: 86400 });
            
            // แจกคุกกี้ "ชื่อ-นามสกุล"
            const fullName = encodeURIComponent(`${user.first_name} ${user.last_name}`);
            response.cookies.set('user_fullname', fullName, { path: '/', maxAge: 86400 });

            if (user.role === 'admin') {
                response.cookies.set('is_admin', 'true', { path: '/', maxAge: 86400 });
            } else {
                response.cookies.set('is_user', 'true', { path: '/', maxAge: 86400 }); 
            }
            
            return response;
        } else {
            return NextResponse.json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง!' }, { status: 401 });
        }
    } catch (error) {
        console.error("=== 🚨 ERROR ระบบ Login ===", error);
        return NextResponse.json({ error: 'เกิดข้อผิดพลาดในระบบ' }, { status: 500 });
    }
}