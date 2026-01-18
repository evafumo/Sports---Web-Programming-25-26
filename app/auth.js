const express = require('express');
const app = express();
const router = express.Router();
const { collections } = require('./db'); 
const {getNextId, verifyToken}= require('./utils');
const jwt = require('jsonwebtoken');


// ============================================================= 
// POST /auth/signup 
// Register a new user 
// =============================================================
router.post('/signup', async (req, res, next) => {
    try{      
        const {name, surname, username, password} = req.body;
        // Basic validation
        if (!name || !surname || !username || !password) { 
          const err = new Error("Missing required fields"); 
          err.status = 400; 
          err.type = "VALIDATION_ERROR"; 
          return next(err); 
        } 

        // Check if user already exists 
        const check = await collections.users.findOne({ name, username });
        if (check) { 
          const err = new Error("User already registered"); 
          err.status = 400; 
          err.type = "USER_EXISTS"; 
          return next(err); 
        }

        const userId  = await getNextId("users");
        //const hashedPassword = await bcrypt.hash(password, 10);  ---> quando è tutto finito se proprio vuoi
        const user = await collections.users.insertOne({
            id : userId,
            name,
            surname,
            username,
            password
        });

        res.json({
          success: true,
          message: "Welcome on  board!",
          data: {
            user: {
              id: user.id,
              username: user.username,
              name: user.name,
              surname: user.surname,
              password: user.password
            }          
          }
        });
    } catch (err) { 
      err.status = 500; 
      err.type = "SERVER_ERROR"; 
      err.message = "Failed to register user"; 
      next(err); 
      }

    });


router.post('/signin', async (req, res, next) => {
        try{           
            const {username, password} = req.body;
            const user = await collections.users.findOne({username,password});

            if (!user) {
              return res.status(404).json({
                success: false,
                message: "User not found",
                error: "UserNotFound"
              });
            }

             // Genera token che dove viene salvato? lato client ok, ma dove? 
             const token = jwt.sign(
                { id: user.id, username: user.username },
                'fantaghiro',
                { expiresIn: '1h' }
              );
          
              res.json({
                success: true,
                message: "Welcome back!",
                token,
                //per vedere se è tutto ok!
                user: {
                    id: user.id,
                    username: user.username,
                    name: user.name,
                    surname: user.surname,
                    password: user.password
                  }
              });
        } catch (err) {
          console.error('Query not valid:', err);
          res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
          });
        }
});    
       

module.exports =router;    

