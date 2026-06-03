// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export async function PUT(request, { params }) {
    const { id } = await params;
    try {
        const data = await request.json();
        const { option_name } = data;
        await sql`
            UPDATE form_options 
            SET option_name = ${option_name} 
            WHERE id = ${id}
        `;
        
        return NextResponse.json({ success: true, message: 'แก้ไขสำเร็จ' });
    } catch (error) {
        console.error("=== 🚨 ERROR แก้ไขวัตถุดิบ ===", error);
        return NextResponse.json({ error: 'แก้ไขไม่สำเร็จ' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const { id } = await params;
    try {
        await sql`DELETE FROM form_options WHERE id = ${id}`;
        
        return NextResponse.json({ success: true, message: 'ลบสำเร็จ' });
    } catch (error) {
        console.error("=== 🚨 ERROR ลบวัตถุดิบ ===", error);
        return NextResponse.json({ error: 'ลบไม่สำเร็จ' }, { status: 500 });
    }
}