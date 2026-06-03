// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

// ป้องกัน Next.js จำข้อมูลเก่า
export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const { rows } = await sql`
            SELECT * FROM form_options 
            ORDER BY category, option_name
        `;
        return NextResponse.json(rows);
    } catch (error) {
        console.error("=== 🚨 ERROR ดึงข้อมูลวัตถุดิบ ===", error);
        return NextResponse.json({ error: 'ดึงข้อมูลไม่สำเร็จ' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const data = await request.json();
        const { category, option_name } = data;
        const { rows } = await sql`
            INSERT INTO form_options (category, option_name) 
            VALUES (${category}, ${option_name})
            RETURNING id
        `;
        return NextResponse.json({ success: true, message: 'เพิ่มวัตถุดิบสำเร็จ', id: rows[0].id });
    } catch (error) {
        console.error("=== 🚨 ERROR เพิ่มวัตถุดิบ ===", error);
        return NextResponse.json({ error: 'เพิ่มข้อมูลไม่สำเร็จ' }, { status: 500 });
    }
}