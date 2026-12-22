import app from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";

const startServer = async () => {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        app.listen(env.PORT, () => {
            console.log(`EventHive server running on port ${env.PORT}`);
            console.log(`Environment: ${env.NODE_ENV}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        await pool.end();
        process.exit(1);
    }
};

startServer();