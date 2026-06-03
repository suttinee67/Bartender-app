// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export async function GET() {
    try {
        const { rows } = await sql`SELECT * FROM recipes ORDER BY created_at DESC`;
        return NextResponse.json(rows);
    } catch (error) {
        console.error("=== 🚨 ERROR ดึงข้อมูลสูตร ===", error);
        return NextResponse.json({ error: 'ดึงข้อมูลสูตรไม่สำเร็จ' }, { status: 500 });
    }
}
export async function POST(request) {
    try {
        const data = await request.json();
        const { 
            title, image_url, mix_methods, base_spirits, liqueurs, mixers, 
            syrups, flavors, juices, glass_type, ice_type, garnishes, instructions, author_id 
        } = data;
        const mixMethodsJson = JSON.stringify(mix_methods || {});
        const baseSpiritsJson = JSON.stringify(base_spirits || {});
        const liqueursJson = JSON.stringify(liqueurs || {});
        const mixersJson = JSON.stringify(mixers || {});
        const syrupsJson = JSON.stringify(syrups || {});
        const juicesJson = JSON.stringify(juices || {});
        const garnishesJson = JSON.stringify(garnishes || {});
        const safeAuthorId = author_id || 1;

        const { rows } = await sql`
            INSERT INTO recipes (
                title, image_url, mix_methods, base_spirits, liqueurs, mixers, 
                syrups, flavors, juices, glass_type, ice_type, garnishes, instructions, author_id
            ) VALUES (
                ${title}, 
                ${image_url}, 
                ${mixMethodsJson}, 
                ${baseSpiritsJson}, 
                ${liqueursJson}, 
                ${mixersJson}, 
                ${syrupsJson}, 
                ${flavors || null}, 
                ${juicesJson}, 
                ${glass_type}, 
                ${ice_type}, 
                ${garnishesJson}, 
                ${instructions}, 
                ${safeAuthorId}
            )
            RETURNING id
        `;
        
        return NextResponse.json({ success: true, message: 'บันทึกสูตรสำเร็จ!', id: rows[0].id });
    } catch (error) {
        console.error("=== 🚨 ERROR บันทึกสูตรใหม่ ===", error);
        return NextResponse.json({ error: 'บันทึกข้อมูลไม่สำเร็จ' }, { status: 500 });
    }
}