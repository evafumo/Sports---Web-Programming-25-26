const { collections } = require('./db');
const jwt = require('jsonwebtoken');

 
 // =============================================================
 // Get a document by ID from a specific collection 
 // =============================================================
async function getById(nameCollection,id) {
    const collection = collections[nameCollection];
    if (!collection) { 
      const err = new Error(`Collection ${nameCollection} not found`); 
      err.status = 500; err.type = "COLLECTION_NOT_FOUND"; 
      throw err; }
    const item = await collection.findOne({ id: parseInt(id) }); 
    return item; } 
  
// ============================================================= 
// Generate the next incremental ID for a collection 
// =============================================================
async function getNextId(nameCollection) {
  const result = await collections.counters.findOneAndUpdate(
    { name: nameCollection },
    { $inc: { seq: 1 } },
    {
      upsert: true,
      returnOriginal: false // v3: ritorna il documento aggiornato
    }
  );

  if (!result.value) { 
    // Fallback: read the current document if value is unexpectedly null 
    const doc = await collections.counters.findOne({ name: nameCollection }); 
    if (!doc) {
      const err = new Error(`No counter document found for ${nameCollection}`); 
      err.status = 500; 
      err.type = "COUNTER_NOT_FOUND"; 
      throw err; } 
      return doc.seq; 
  }

  return result.value.seq;
}

   
  // ============================================================= 
  // Calculate the total number of matches for a tournament 
  // =============================================================
  async function findNumberMatches(id) {
    const nameCollection = "tournaments";
    tournament = await getById(nameCollection,id);
    if (!tournament) {
      return null;
    }
    nTeams = tournament.maxTeams;
    // Single round-robin formula
    totalMatches = (nTeams*(nTeams-1)/2);
    return totalMatches;
  }
  
  

  // ============================================================= 
  // Generate all matches for a tournament and save them 
  // =============================================================
  async function createListMatches(tournamentId) {
    const tournament = await getById('tournaments',tournamentId);
    //cerco per torneo
    const teams = await collections.teams.find({ tournamentId: tournamentId }, { projection: { id: 1, _id: 0 } }).toArray();
  
    totalMatches = await findNumberMatches(tournamentId);
    
    let matches = [];
    let count = 0;
  
    for (let i = 0; i < teams.length; i++){
      for (let j = i+1; j < teams.length; j++){
        if (count < totalMatches){
          const matchId = await getNextId('matches');
          const matchDoc = 
           { id: matchId,
            date: null,
            played: false,
            teams: [{teamId:teams[i].id, points: [0]},{teamId:teams[j].id, points: [0]}],
            winnerTeamId: null,
            sport: tournament.sport,
            fieldId: null,
            tournamentId: tournamentId            
          }

          matches.push(matchDoc);
          count++;
        }  
      }
    }
    await collections.matches.insertMany(matches);

   return matches;
  
  } 

// ============================================================= 
// Calculate points, conceded points, and difference for a match 
// =============================================================  
async function matchesPoints(matchId) {
  const match = await getById("matches",matchId);
  if (!match) { 
    const err = new Error("Match not found"); 
    err.status = 404; 
    err.type = "MATCH_NOT_FOUND"; 
    throw err; 
  }
  const results = [];

  // calcolo per ogni squadra
  for (let i = 0; i < match.teams.length; i++) {
    // Total points scored
    let scored = 0;
    for (let j = 0; j < match.teams[i].points.length; j++) {
      scored += match.teams[i].points[j];
    }

     // Total points conceded
    let conced = 0;
    for (let k = 0; k < match.teams.length; k++) {
      if (k !== i) {
        for (let h = 0; h < match.teams[k].points.length; h++) {
          conced += match.teams[k].points[h];
        }
      }
    }

    
    const difference = scored - conced;

    // Determine win/draw/loss
    let winner = null;
    if (match.winnerTeamId === null) {
      winner = null; // draw
    } else if (match.winnerTeamId === match.teams[i].teamId) {
      winner = 1; // win
    } else {
      winner = 0; // loss
    }

    results.push({
      teamId: match.teams[i].teamId,
      scored,
      conced,
      difference,
      winner
    });
  }

  return results;
}

 
// ============================================================= 
// Update standings after a match 
// =============================================================
async function updateStandings(tournamentId, matchId) {
  const results = await matchesPoints(matchId);
  // Update base stats
  for (const teamResult of results) {
    await collections.standings.updateOne(
      { tournamentId: tournamentId, teamId: teamResult.teamId },
      {
        $inc: {
          matchesPlayed: 1,
          scored: teamResult.scored,      
          conced: teamResult.conced,      
          difference: teamResult.difference 
        }
      },
      { upsert: true } //add one if it doesn't exist
    );
  }
 
  const tournament = await getById("tournaments",tournamentId);
  const rules = tournament.points_rules;
  // Apply win/loss/draw rules
  for (const teamResult of results) {
      if (teamResult.winner === 1){
          await collections.standings.updateOne(
              { tournamentId: tournamentId, teamId: teamResult.teamId },
              {
                  $inc: {
                      points: rules.win,
       
                      win: 1     
                  },
                  $set: { lastUpdate: new Date() }    
              });
      } else if (teamResult.winner === 0){
          await collections.standings.updateOne(
              { tournamentId: tournamentId, teamId: teamResult.teamId },
              {
                  $inc: {
                      points: rules.loss,
                      loss: 1     
                  },
                  $set: { lastUpdate: new Date() }
              });

     } else {
          await collections.standings.updateOne(
              { tournamentId: tournamentId, teamId: teamResult.teamId },
               {
                  $inc: {
                      points: rules.draw,
                      draw: 1      
                  },
                  $set: { lastUpdate: new Date() }
              });
     }
    }    
}  


// ============================================================= 
// Formatting the match points 
// =============================================================
function formatPoints(points, sport) {
  if (Array.isArray(points)) {
      return points.join(", ");
  }
  return points;
}


// ============================================================= 
// Verify JWT token middleware 
// =============================================================
function verifyToken(req, res, next) {
  const secretkey = 'fantaghiro';
  const bearerHeader = req.headers['authorization'];

  // Token mancante
  if (!bearerHeader) {
    return res.status(401).json({
      success: false,
      error: "Missing Token"
    });
  }

  // Estraggo il token dopo "Bearer"
  const parts = bearerHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      success: false,
      error: "Invalid Token Format"
    });
  }

  const bearerToken = parts[1];

  // Verifica token
  jwt.verify(bearerToken, secretkey, (err, authData) => {
    if (err) {
      return res.status(401).json({
        success: false,
        error: "Invalid or Expired Token"
      });
    }

    req.user = authData;
    next();
  });
}


module.exports = {getNextId, getById, findNumberMatches, 
                  createListMatches, matchesPoints, updateStandings,formatPoints,
                  verifyToken};