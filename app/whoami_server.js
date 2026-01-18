const express = require('express');
const router = express.Router();
const utils = require('./utils');


// ============================================================= 
// GET /whoami 
// Returns the authenticated user's data 
// =============================================================
router.get('/',utils.verifyToken, async (req,res, next) => {
    try{
        const userId = req.user.id;
        // Retrieve user by ID
        const user = await utils.getById("users",userId);
        if (!user) { 
            const err = new Error("User not found"); 
            err.status = 404; 
            err.type = "NOT_FOUND"; 
            return next(err); 
        }
        res.json(user);
    } catch (err) { 
        err.status = 500; 
        err.type = "SERVER_ERROR"; 
        err.message = "Failed to retrieve user"; 
        next(err); 
    }
});

module.exports = router;