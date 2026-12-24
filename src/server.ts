import { app } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";
import { initializeDatabase } from "./database/init.js";

const startServer = async (): Promise<void> => {
  try {
    // Initialize database tables
    await initializeDatabase();

    // Start Express server
    const server = app.listen(
      env.PORT,
      "0.0.0.0",
      (error?: Error) => {
        if (error) {
          console.error("Server startup failed:", error);
          process.exit(1);
        }

        console.log(
          `EventHive API is running on port ${env.PORT}`
        );
      }
    );

    // Graceful shutdown
    const shutdown = () => {
      console.log("Shutting down server...");

      server.close(async () => {
        await pool.end();
        process.exit(0);
      });

      setTimeout(() => process.exit(1), 10000).unref();
    };

    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

if (process.env.VERCEL !== "1") {
  void startServer();
}

export default app;