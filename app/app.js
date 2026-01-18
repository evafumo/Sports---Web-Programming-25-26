const express = require('express');
const app = express();
const errorHandler = require('./errorHandler');
const bodyParser = require("body-parser");
const { attachCollections, connectDB } = require('./db');
const seedDatabase = require("./seed");
const port = 3000;

// Middleware JSON (PRIMA di tutto)
app.use(express.json());
app.use(bodyParser.json());

// Routers (PRIMA dello static)
app.use('/fields', require('./fields_server'));
app.use('/tournaments', require('./tournaments_server'));
app.use('/matches', require('./matches_server'));
app.use('/auth', require('./auth'));
app.use('/users', require('./users_server'));
app.use('/whoami', require('./whoami_server'));
app.use('/teams', require('./teams_server'));

// Static (DOPO le API)
app.use(express.static('public'));

// Error handler (ULTIMO)
app.use(errorHandler);

// Startup sequenziale
async function startServer() {
  try {
    console.log("Connecting to Mongo...");
    const db = await connectDB(); // con retry se lo hai implementato

    console.log("Attaching collections...");
    await attachCollections();

    if (process.env.RUN_SEED === "true") {
      console.log("Running seed...");
      await seedDatabase(db);
    }

    app.listen(port, () => {
      console.log(`Server avviato su http://localhost:${port}/index.html`);
    });

  } catch (err) {
    console.error("Fatal startup error:", err);
    process.exit(1);
  }
}

startServer();

module.exports = app;

