import app from "./app.js";
import { initDB } from "./config/db";
import config from "./config/env";

const startServer = async () => {
  await initDB();

  app.listen(config.port, () => {
    console.log(`EventHive server is running on port ${config.port}`);
  });
};

startServer();