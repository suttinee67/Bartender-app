/*import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'bartender_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
*/
import { sql } from '@vercel/postgres';

export const db = sql;