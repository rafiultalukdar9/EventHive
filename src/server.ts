import express from 'express';
import config from '../config/env.js';

const app = express();


app.get("/", (req, res) => {
  res.send("EventHive API is running!");
});

app.listen(config.port, () => {
  console.log(`EventHive server is running on port ${config.port}`);
});