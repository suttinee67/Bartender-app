// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export async function GET(request, { params }) {
    const { id } = await params; 
    
    try {
        const { rows } = await sql`SELECT * FROM recipes WHERE id = ${id}`;
        
        if (rows.length === 0) {
            return NextResponse.json({ error: 'ไม่พบสูตรเครื่องดื่ม' }, { status: 404 });
        }
        
        return NextResponse.json(rows[0]);
    } catch (error) {
        console.error("=== 🚨 ERROR ดึงสูตร (ID) ===", error);
        return NextResponse.json({ error: 'ดึงข้อมูลไม่สำเร็จ' }, { status: 500 });
    }
}
export async function DELETE(request, { params }) {
    const { id } = await params;
    
    try {
        await sql`DELETE FROM recipes WHERE id = ${id}`;
        return NextResponse.json({ success: true, message: 'ลบสูตรสำเร็จ' });
    } catch (error) {
        console.error("=== 🚨 ERROR ลบสูตร ===", error);
        return NextResponse.json({ error: 'ลบข้อมูลไม่สำเร็จ' }, { status: 500 });
    }
}
export async function PUT(request, { params }) {
    const { id } = await params;
    
    try {
        const data = await request.json();
        
        const { 
            title, image_url, liqueurs, syrups, flavors, base_spirits, mixers, glass_type, ice_type, instructions 
        } = data;

        const baseSpiritsJson = JSON.stringify(base_spirits || {});
        const mixersJson = JSON.stringify(mixers || {});
        const liqueursJson = JSON.stringify(liqueurs || {});
        const syrupsJson = JSON.stringify(syrups || {});

        await sql`
            UPDATE recipes 
            SET title = ${title}, 
                image_url = ${image_url}, 
                base_spirits = ${baseSpiritsJson}, 
                mixers = ${mixersJson}, 
                glass_type = ${glass_type}, 
                liqueurs = ${liqueursJson}, 
                syrups = ${syrupsJson}, 
                flavors = ${flavors || null}, 
                ice_type = ${ice_type}, 
                instructions = ${instructions}
            WHERE id = ${id}
        `;
        
        return NextResponse.json({ success: true, message: 'อัปเดตสูตรสำเร็จ!' });
    } catch (error) {
        console.error("=== 🚨 ERROR อัปเดตสูตร ===", error);
        return NextResponse.json({ error: 'อัปเดตข้อมูลไม่สำเร็จ' }, { status: 500 });
    }
}