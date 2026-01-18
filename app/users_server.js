const express = require('express');
const app = express();
const router = express.Router();
const { collections } = require('./db'); 
const utils = require('./utils');



// ============================================================= 
// GET /users
// Search users by username, name,surname
// =============================================================

router.get('/', async (req, res, next) => {
  try {
    const q = req.query.q;

    // Costruzione query di ricerca utenti
    const query = q
      ? {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { surname: { $regex: q, $options: 'i' } },
            { username: { $regex: q, $options: 'i' } }
          ]
        }
      : {};

    // Recupera utenti
    const users = await collections.users.find(query).toArray();
    res.json(users);

  } catch (err) {
    err.status = 500;
    err.type = "SERVER_ERROR";
    err.message = "Failed to load users";
    next(err);
  }
});

module.exports = router;

  
