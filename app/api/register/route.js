// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { firstName, lastName, phone, username, password, role, devCode } = await request.json();

        //  เช็ครหัส Dev ถ้าจะสมัครเป็น Admin
        if (role === 'admin') {
            const DEV_SECRET = 'DEV999';
            if (devCode !== DEV_SECRET) {
                return NextResponse.json({ error: 'รหัส Dev ไม่ถูกต้อง! ไม่อนุญาตให้สร้าง Admin' }, { status: 403 });
            }
        }
        const { rows: existing } = await sql`
            SELECT * FROM users WHERE username = ${username}
        `;
        
        if (existing.length > 0) {
            return NextResponse.json({ error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเปลี่ยนใหม่' }, { status: 400 });
        }

        await sql`
            INSERT INTO users (first_name, last_name, phone, username, password, role) 
            VALUES (${firstName}, ${lastName}, ${phone}, ${username}, ${password}, ${role})
        `;

        return NextResponse.json({ success: true, message: 'สมัครสมาชิกสำเร็จ!' });
    } catch (error) {
        console.error("=== 🚨 ERROR ระบบ Register ===", error);
        return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสมัคร' }, { status: 500 });
    }
}