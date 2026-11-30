import cron from "node-cron";

export const startHealthMonitor = () => {
  cron.schedule("*/1 * * * *", async () => {
    try {
      console.log("Health monitor running...");

      // Check MongoDB
      // Check Redis
      // Check API endpoints
      // Check registered cron jobs

    } catch (error) {
      console.error("Health Monitor Error:", error);
    }
  });

  console.log("Health Monitor Cron Started");
};