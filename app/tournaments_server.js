const express = require('express');
const app = express();
const router = express.Router();
const { collections } = require('./db'); 
const {DateTime} = require('luxon');
const utils = require('./utils');
const time = require('./time');



// ============================================================= 
// POST /tournaments 
// Create a new tournament (requires authentication) 
// =============================================================
router.post('/', utils.verifyToken, async (req,res,next) => {
  try{
    const userId = req.user.id;
    let {name, sport, date, maxTeams, rulesId, match_min} = req.body;
    if (!name || !sport || !date || !maxTeams || !rulesId || !match_min ) { 
      const err = new Error("Missing required fields"); 
      err.status = 400; 
      err.type = "VALIDATION_ERROR"; 
      return next(err); 
    } 
    
    match_min = Number(match_min);
    maxTeams = Number(maxTeams);
    date = DateTime.fromISO(date).toISODate(); 
    rulesId = Number(rulesId);
    const rules = await utils.getById("rules",rulesId);
    const nextId = await utils.getNextId("tournaments");
    const tournamentDoc = {
      id: nextId,
      name,
      sport,
      date,
      maxTeams,
      creatorId: userId,
      points_rules: rules.rules,
      match_min,
      status: "ongoing"
    };
    await collections.tournaments.insertOne(tournamentDoc);
    res.json(tournamentDoc);
    console.log(tournamentDoc);
    
  } catch (err) { 
    err.status = 500;
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to create tournament"; 
    next(err); }
});


// ============================================================= 
// GET /tournaments
// Search tournaments by string (name or sport) 
// =============================================================
router.get('/', async function (req, res,next) {
  const q = req.query.q;
  const sport = req.query.sport;
  const status = req.query.status;
  const  creatorId = req.query.creatorId;
  const query = {};
  if (q) {
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { sport: { $regex: q, $options: 'i' } }
    ];
  }
  if (sport) { 
    query.sport = sport; 
  }
  if (status) { 
    query.status = status; 
  }

  if (creatorId) { 
    query.creatorId = Number(creatorId); 
  } 
    
  try {
    let tournaments = await collections.tournaments.find(query).toArray();

    if (tournaments.length === 0 && q) {
      const userQuery = {
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { surname: { $regex: q, $options: 'i' } },
          { username: { $regex: q, $options: 'i' } }
        ]
      };

      const users = await collections.users.find(userQuery).toArray();

      tournaments = [];
      for (const user of users) {
        const userTournaments = await collections.tournaments.find({ creatorId: user.id }).toArray();
        //per evitare l'annidamneto array
        tournaments.push(...userTournaments);
      }
    }

    res.json(tournaments);
  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to search tournaments"; 
    next(err); 
  }
});


// ============================================================= 
// GET /tournaments/mine 
// Get tournaments created by the authenticated user 
// =============================================================
router.get('/mine', utils.verifyToken, async (req, res, next) => {
  try {
  const userId = req.user.id; 
  const tournaments = await collections.tournaments.find({ creatorId:userId }).toArray();
  res.json(tournaments);
  } catch (err) { 
  err.status = 500; 
  err.type = "SERVER_ERROR"; 
  err.message = "Failed to retrieve user's tournaments"; 
  next(err); 
  }
});


// ============================================================= 
// DELETE /tournaments/:id 
// Delete a tournament (only creator can delete) 
// =============================================================
router.delete('/:id', utils.verifyToken, async (req,res, next) => {
  try{
    const tournamentId = parseInt(req.params.id);
    const tournament = await utils.getById("tournaments",tournamentId);
    if (!tournament) {
       const err = new Error("Tournament not found"); 
       err.status = 404; 
       err.type = "NOT_FOUND"; 
       return next(err); 
      }
    const userId = req.user.id;
    if (userId !== tournament.creatorId) { 
      const err = new Error("Authorization denied"); 
      err.status = 403; err.type = "FORBIDDEN"; 
      return next(err); 
    } else {
        await collections.tournaments.deleteOne({id:tournamentId});
        await collections.matches.deleteMany({tournamentId:tournamentId});
        await collections.bookings.deleteMany({tournamentId:tournamentId});
        await collections.standings.deleteMany({tournamentId:tournamentId});

        res.json({message: "Tournament deleted"});
    }
  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to delete tournament"; 
    next(err); }
});

// ============================================================= 
// GET /tournaments/:id 
// Get tournament by ID 
// =============================================================
router.get('/:id', async (req, res, next) => {
    try {
      const tournament = await utils.getById("tournaments",req.params.id);
      if (!tournament) { 
        const err = new Error("Tournament not found"); 
        err.status = 404; 
        err.type = "NOT_FOUND"; 
        return next(err); 
      }
      res.json(tournament);
    } catch (err) { 
      err.status = 500; 
      err.type = "SERVER_ERROR"; 
      err.message = "Failed to retrieve tournament"; 
      next(err); }
  });


// ============================================================= 
// PUT /tournaments/:id 
// Update all tournament fields 
// =============================================================  
router.put('/:id', async (req,res, next) => {
  try {
    const tournament = await utils.getById("tournaments",req.params.id);
    if (!tournament) { 
      const err = new Error("Tournament not found"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); 
    }
    const newData = req.body;

    // Check if the tournament is alredy played
    if(tournament.status === "completed"){
      const err = new Error("Cannot modify tournament: tournament alredy played");
      err.status = 400; 
      err.type = "TOURNAMENT_ALREADY_CLOSED"; 
      return next(err);
    }
    // Check if matches already played
    const playedMatches = await collections.matches.find({ tournamentId: tournament.id, played: true }).toArray(); 
    if (playedMatches.length > 0) { 
      const err = new Error("Cannot modify tournament: some matches have already been played");
      err.status = 400; 
      err.type = "MATCHES_ALREADY_PLAYED"; 
      return next(err);
     }

    const result = await collections.tournaments.updateOne(
        { id: tournament.id },                 
        { $set: newData }        
    );  
    
    // Check if matches must be regenerated
    const fieldsThatAffectMatches = ["maxTeams", "sport", "match_min", "rulesId"]; 
    const mustRegenerate = fieldsThatAffectMatches.some(f => newData[f] !== tournament[f]);


    if (mustRegenerate) {
       await collections.matches.deleteMany({ tournamentId: tournament.id });
       await collections.bookings.deleteMany({ tournamentId: tournament.id });
      }

    let matches = await utils.createListMatches(tournament.id);    
    matches = await time.matchesDates(matches,tournament.id);
    //check per i booking
    bookings = await collections.bookings.find({tournamentId:tournament.id}).toArray();
    
    res.json(result);

  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to retrieve tournament"; 
    next(err); 
  }
})

// ============================================================= 
// GET /:id/matches
// Get matches by tournament's ID 
// =============================================================
router.get('/:id/matches', async (req,res, next) => {
  try{
    const tournamentId = parseInt(req.params.id);
    const matches = await collections.matches.find({tournamentId:tournamentId}).toArray();
    if (matches.length === 0) { 
      const err = new Error("No matches founded"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); 
    } 

    const matchesInfo = [];
    for(let i=0;i<matches.length;i++){

      const home = await utils.getById("teams",matches[i].teams[0].teamId);
      const away = await utils.getById("teams",matches[i].teams[1].teamId);
      let winnerTeam = null;

      // Determine winner team name
      if (matches[i].winnerTeamId === null) {
          winnerTeam = null;
      } else if (home.id === matches[i].winnerTeamId) {
          winnerTeam = home.name;
      } else {
          winnerTeam = away.name;
      }
      
      const matchDoc = {
        id: matches[i].id,
        away:away.name,
        home:home.name,
        winner:winnerTeam,
        date: matches[i].date,
        played: matches[i].played
      }
      matchesInfo.push(matchDoc);
    }
    
    res.json(matchesInfo);
  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to retrieve tournament"; 
    next(err); 
  }
});


// ============================================================= 
// POST /tournaments/:id/matches/generate 
// Generate match list for a tournament 
// =============================================================
router.post('/:id/matches/generate', async (req,res, next) => {
  try{
    const tournamentId = parseInt(req.params.id);
    //recupero la lista dei matches creata quando genero il torneo 
    let matches = await collections.matches.find({tournamentId:tournamentId}).toArray();
     if (matches.length === 0) { 
      const err = new Error("Unable to generate matches"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); 
    } 
    matches = await time.matchesDates(matches,tournamentId);
    res.json(matches);
  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to retrieve tournament"; 
    next(err); 
  }

});

// ============================================================= 
// GET /tournaments/:id/standings 
// Get standings for a tournament 
// =============================================================
router.get('/:id/standings', async (req,res, next) => {
  try{
    const tournamentId = Number(req.params.id);
    const teams = await collections.teams.find({tournamentId:tournamentId}).toArray();
    const tournament = await utils.getById("tournaments",tournamentId); 
    const standings = []
    for (var i=0; i<teams.length; i++){
      const standing = await collections.standings.findOne({teamId:teams[i].id})
      const standingDoc = {
      id:standing.id,  
      tournamentName: tournament.name,
      teamName: teams[i].name,
      teamId:teams[i].id,
      points:standing.points,
      matchesPlayed:standing.matchesPlayed ,
      win:standing.win,
      loss:standing.loss,
      draw:standing.draw,
      scored:standing.scored,
      conced:standing.conced,
      difference:standing.difference
      }
      standings.push(standingDoc);    
    }

    standings.sort((a, b) => {
            if (b.points !== a.points){
              return  b.points - a.points;
            }
              return b.scored - a.scored;
          });
      
    res.json(standings);

  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to retrieve tournament"; 
    next(err); 
  }

});


module.exports = router;