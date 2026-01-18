const express = require('express');
const router = express.Router();
const utils = require('./utils');
const { collections } = require('./db'); 


// ============================================================= 
// GET /teams
// Retrieve a specific team by ID 
// =============================================================
router.get("/", async (req,res,next) =>{
  try{
    const q = req.query.q;
    const query = {};
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { players: { $elemMatch: { $regex: q, $options: "i" } } }
      ];
    }

    const teams = await collections.teams.find(query).toArray();
    
    if(teams.length === 0){
      const err = new Error("No teams"); 
      err.status = 404; err.type = "NOT_FOUND"; 
      return next(err); 
    }

    const teamsInfo = [];
    for (let i=0; i<teams.length; i++){
      const tournament = await collections.tournaments.findOne({id:teams[i].tournamentId});
      if(!tournament){ 
      const err = new Error("Tournament not found for this team"); 
      err.status = 404; err.type = "NOT_FOUND"; 
      return next(err); }
      const teamDoc = {
        id : teams[i].id,
        name: teams[i].name,
        tournament: tournament.name,
        tournamentId: teams[i].tournamentId,
        sport: tournament.sport,
        players: teams[i].players
      }
      teamsInfo.push(teamDoc);

    }
    res.json(teamsInfo);
  } catch(err){
    err.status = 500;
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to fetch teams"; 
    next(err);
  }
});




// ============================================================= 
// GET /teams/:id 
// Retrieve a specific team by ID 
// =============================================================
router.get("/:id", async (req,res,next) =>{
  try{
    const id = parseInt(req.params.id);
    const team = await collections.teams.findOne({id:id});
    
    if(!team){
      const err = new Error("Team not found"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); 
    }

    const tournament = await collections.tournaments.findOne({id:team.tournamentId});
    if(!tournament){ 
      const err = new Error("Tournament not found for this team"); 
      err.status = 404; err.type = "NOT_FOUND"; 
      return next(err); }

    const teamDoc = {
      id : team.id,
      name: team.name,
      tournament: tournament.name,
      players: team.players
    }
    res.json(teamDoc);
  } catch(err){
    err.status = 500;
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to fetch teams"; 
    next(err);
  }
});



// ============================================================= 
// GET /teams/:id/roster
// Retrieve players info by a specifc Team ID
// =============================================================
router.get("/:id/roster", async (req,res,next) =>{
  try{
    const teamId = parseInt(req.params.id);
    console.log("ID ricevuto:", req.params.id);
    console.log("ID dopo parseInt:", parseInt(req.params.id));

    const players = await collections.players.find({teamId:teamId}).toArray();
    
    if(players.length===0){
      const err = new Error("Players not found"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); 
    }
    res.json(players);
  
  } catch(err){
    err.status = 500;
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to fetch players"; 
    next(err);
  }
});

// ============================================================= 
// POST /teams 
// Insert multiple teams into a tournament and generate standings 
// =============================================================
router.post("/", async (req, res, next) => {
    try {
      const teams = req.body.teams;
      const tournamentId = Number(req.body.tournamentId);

      const docs = [];
      let nextId = await utils.getNextId("teams");
  
      for (let i = 0; i < teams.length; i++) {
        const t = teams[i];

        // Split players string into an array and trim spaces
        const rawPlayers = t.players.split(",");
        const players = [];

        for (const p of rawPlayers) {
            players.push(p.trim());
        }

        // Build the team document
        const teamDoc = {
          id: nextId,
          tournamentId,
          name: t.name,
          players: players
        };

        // Check if team already exists in this tournament 
        const existingTeam = await collections.teams.findOne({ 
          name: teamDoc.name, 
          tournamentId: teamDoc.tournamentId }); 
        if (!existingTeam) { 
          docs.push(teamDoc); nextId++; 
        } else { 
          const err = new Error("Team already signed up"); 
          err.status = 400; 
          err.type = "TEAM_ALREADY_EXISTS"; 
          return next(err); 
        }
      } 
    
      // Insert all new teams 
      await collections.teams.insertMany(docs);

      // Generate matches for the tournament
      const matches = await utils.createListMatches(tournamentId);
      console.log(matches);

      // Create initial standings for each team 
      const standings = [];

      for (let i = 0; i < docs.length; i++) {
        const team = docs[i];
        const standingDoc = {
          tournamentId: tournamentId,
          teamId: team.id,
          points: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          scored: 0,
          conceded: 0
        };

        standings.push(standingDoc);
      }

      await collections.standings.insertMany(standings);

      res.json({
        message: "Teams inserted",
        teams: docs,
        standings:standings
      });
  
    } catch (err) {
       err.status = 500;
       err.type = "SERVER_ERROR"; 
       err.message = "Failed to insert teams"; 
       next(err); } 
  });
  

module.exports = router;




