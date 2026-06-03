// 🌟 เปลี่ยนมาอิมพอร์ต sql ของ Vercel แทน pool ของเก่า
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const recipeId = searchParams.get('recipeId');

    if (!recipeId) return NextResponse.json({ error: 'ไม่ได้ระบุ ID สูตร' }, { status: 400 });

    try {
        const { rows } = await sql`
            SELECT comments.*, users.first_name, users.last_name 
            FROM comments 
            JOIN users ON comments.username = users.username 
            WHERE comments.recipe_id = ${recipeId} 
            ORDER BY comments.created_at DESC
        `;
        
        return NextResponse.json(rows);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'ดึงข้อมูลคอมเมนต์ไม่สำเร็จ' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { recipe_id, username, comment_text } = await request.json();
        
        console.log("=== 📥 ข้อมูลที่ส่งมาคอมเมนต์ ===");
        console.log("Recipe ID:", recipe_id);
        console.log("Username:", username);
        console.log("ข้อความ:", comment_text);

        if (!recipe_id || !username || !comment_text) {
            return NextResponse.json({ error: 'ข้อมูลไม่ครบถ้วน' }, { status: 400 });
        }
        await sql`
            INSERT INTO comments (recipe_id, username, comment_text) 
            VALUES (${recipe_id}, ${username}, ${comment_text})
        `;

        return NextResponse.json({ success: true, message: 'คอมเมนต์สำเร็จ!' });
    } catch (error) {
        console.error("=== 🚨 ERROR บันทึกคอมเมนต์ ===", error);
        return NextResponse.json({ error: 'บันทึกคอมเมนต์ไม่สำเร็จ' }, { status: 500 });
    }
}