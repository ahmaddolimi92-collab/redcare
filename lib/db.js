import mysql from "mysql2/promise";
function createPool() {
    return mysql.createPool({
        host: process.env.MYSQL_HOST ?? "localhost",
        port: Number(process.env.MYSQL_PORT ?? 3306),
        user: process.env.MYSQL_USER ?? "root",
        password: process.env.MYSQL_PASSWORD ?? "",
        database: process.env.MYSQL_DATABASE ?? "medcare",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
    });
}
const g = globalThis;
export const db = g.__mysqlPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
    g.__mysqlPool = db;
}
