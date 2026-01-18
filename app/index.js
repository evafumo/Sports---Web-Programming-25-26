const express = require("express");
const server = require("./fields.js");
const path = require('path');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));
//app.use("/api/users", users);
app.use("/api", server);
//app.use("/api/auth", auth);

// Avvio del server
app.listen(port, () => {
    console.log(`Server in ascolto su http://localhost:${port}`);
});
app.get('/', (req, res) => {
    res.sendFile('home.html', { root: 'public' }); 
});
