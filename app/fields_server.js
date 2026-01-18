const express = require('express');
const app = express();
const router = express.Router();
const { collections  } = require('./db'); 
const utils = require('./utils');
const time = require('./time');


// =============================================================
//  GET /fields 
// List all fields (with optional search query) 
// =============================================================

router.get('/', async function (req, res, next) {
  const q = req.query.q;
  const sport = req.query.sport;
  const query = {};
  if (q) {
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { sport: { $regex: q, $options: 'i' } },
      { address: { $regex: q, $options: 'i' } }
    ];
  }
  // Sport Filter
  if (sport) { 
    query.sport = sport; 
  }
  try {
    const fields = await collections.fields.find(query).toArray();
    if (fields.length === 0) { 
      const err = new Error("No fields match the search query"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); 
    }
    res.json(fields);
  } catch (err) {
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to retrieve fields"; 
    next(err);
  }
  
});
 

// =====================================================
// GET /fields/:id 
// Retrieve a specific field by ID 
// =====================================================
router.get('/:id', async (req, res, next) => {
    try {  
      const field = await utils.getById("fields",req.params.id); 
      if (!field) { 
        const err = new Error("Field not found"); 
        err.status = 404; 
        err.type = "NOT_FOUND"; 
        return next(err); 
      }
      res.json(field);
    } catch (err) { 
      err.status = 500; 
      err.type = "SERVER_ERROR"; 
      err.message = "Failed to retrieve field"; 
      next(err); 
    }
  });

  
// ========================================================== 
// GET /fields/:id/slots 
// Retrieve available time slots for a field on a given date 
// ==========================================================  
router.get('/:id/slots', async (req, res, next) => {
    const fieldId = parseInt(req.params.id, 10);
    const dateStr = req.query.date;
    const userZone = req.query.zone || "Europe/Rome";
    if (!dateStr) {
      return res.status(400).json({ error: "Missing date query parameter" });
    }
    try {
      const slots = await time.freeSlots(dateStr, fieldId);
      const slotsUser = [];
      for (const s of slots) {
        slotsUser.push({
          startTime: s.startTime.setZone(userZone).toFormat("HH:mm"),
          endTime:   s.endTime.setZone(userZone).toFormat("HH:mm")
      });
      }
      res.json({ fieldId, date:dateStr, slots:slotsUser });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  

// ========================================================== 
// POST /fields/:id/bookings
// Create a booking (optionally linked to a tournament match) 
// ==========================================================

router.post('/:id/bookings', utils.verifyToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { fieldId, date, startTime, endTime, tournamentName, homeTeam, visitTeam } = req.body;

    if (!fieldId || !date || !startTime || !endTime) { 
      const err = new Error("Missing required booking fields"); 
      err.status = 400; 
      err.type = "VALIDATION_ERROR"; 
      return next(err); }

    //Check double bookings
    const existingBooking = await collections.bookings.findOne({
      fieldId:parseInt(fieldId),
      startTime,
      endTime
    });

    if(existingBooking){
      const err = new Error("Field already booked for this time slot");
      err.status = 400;
      err.type = "DOUBLE_BOOKING"; 
      return next(err); 
    }
    const bookingId = await utils.getNextId("bookings");

    let tournament = null;
    let tournamentId = null;
    let matchId = null;

   // TOURNAMENT CHECK 

  if (tournamentName) {
    tournament = await collections.tournaments.findOne({ name: tournamentName });
    if (!tournament) { 
      const err = new Error("Tournament not found"); 
      err.status = 404; 
      err.type = "NOT_FOUND"; 
      return next(err); }

  tournamentId = tournament.id;

  // Validate date >= tournament start date

  if (tournament.date) {
    const selected = new Date(date);
    const start = new Date(tournament.date);

    if (selected < start) { 
      const err = new Error("Selected date is earlier than the tournament start date"); 
      err.status = 400; 
      err.type = "DATE_ERROR"; 
      return next(err); }
  }
}

    // MATCH CHECK
    if (homeTeam && visitTeam && tournament) {
      const home = await collections.teams.findOne({ name: homeTeam });
      const visit = await collections.teams.findOne({ name: visitTeam });

      if (!home || !visit) { 
        const err = new Error("One or both teams do not exist"); 
        err.status = 404; 
        err.type = "NOT_FOUND"; 
        return next(err); }

      const match = await collections.matches.findOne({
        tournamentId: tournament.id,
        "teams.teamId": { $all: [home.id, visit.id] }
      });

      if (match) {
        //if the match isn't booked alredy
        if (match.date === null) {
          matchId = match.id; 
          await collections.matches.updateOne(
            {id: matchId},
            {$set: 
              {
              date: date,
              fieldId: fieldId
              }
            }
          );
        } else { 
          const err = new Error("Match is already scheduled"); 
          err.status = 400; 
          err.type = "CONFLICT"; 
          return next(err); 
        }
      }
    }

    // BOOKING
  
    const newBooking = await collections.bookings.insertOne({
      id: bookingId,
      userId,
      fieldId,
      date,
      startTime: time.DateTime.fromISO(`${date}T${startTime}`, { zone: "Europe/Rome" }).toUTC().toISO(),
      endTime: time.DateTime.fromISO(`${date}T${endTime}`, { zone: "Europe/Rome" }).toUTC().toISO(),
      tournamentId,
      matchId
    });

    res.json(newBooking);

  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to create booking"; 
    next(err); }
});


// ====================================================== 
// DELETE /fields/:id/bookings/:bookingId 
// Delete a booking by ID 
// ======================================================
router.delete('/bookings/:bookingId', utils.verifyToken, async (req, res, next) => {
  try {
    const bookingId = Number(req.params.bookingId);
    const userId = req.user.id;

    // Recupero il booking PRIMA di cancellarlo
    const booking = await collections.bookings.findOne({ id: bookingId, userId });

    if (!booking) {
      const err = new Error("Booking not found");
      err.status = 404;
      return next(err);
    }

    // Controllo data
    const now = new Date();
    const bookingDate = new Date(booking.date);

    if (bookingDate <= now) {
      const err = new Error("You cannot delete a booking after its date");
      err.status = 400;
      return next(err);
    }

    // Se è un match, resetto il match
    if (booking.matchId !== null) {
      await collections.matches.updateOne(
        { id: booking.matchId },
        {
          $set: {
            date: null,
            fieldId: null
          }
        }
      );
    }

    // Ora posso cancellare
    await collections.bookings.deleteOne({ id: bookingId, userId });

    res.json({ message: "Booking deleted" });

  } catch (err) {
    err.status = 500;
    err.type = "SERVER_ERROR";
    err.message = "Failed to delete booking";
    next(err);
  }
});

// ====================================================== 
// GET /fields/bookings/user
// Retrieve booking  
// ======================================================
router.get('/bookings/user', utils.verifyToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const bookings = await collections.bookings.find({ userId }).toArray();

    if (!bookings || bookings.length === 0) {
      return res.status(200).json({
        tournamentBookings: [],
        freeBookings: []
      });
    }

    const tournamentBookings = [];
    const freeBookings = [];

    for (let i = 0; i < bookings.length; i++) {
      const b = bookings[i];
      const field = await collections.fields.findOne({ id: b.fieldId });

      let matchId = null;
      let tournamentName = null;
      let homeName = null;
      let awayName = null;

      if (b.matchId !== null) {
        const match = await collections.matches.findOne({ id: b.matchId });
        matchId = match.id;

        const tournament = await collections.tournaments.findOne({ id: match.tournamentId });
        tournamentName = tournament.name;

        const home = await utils.getById("teams", match.teams[0].teamId);
        homeName = home.name;

        const away = await utils.getById("teams", match.teams[1].teamId);
        awayName = away.name;
      }
      
      const startTime =  b.startTime.substring(11, 16);
      const endTime =  b.endTime.substring(11, 16);


      const bookingDoc = {
        id: b.id, 
        date: b.date,
        startTime: startTime,
        endTime: endTime,
        fieldId: b.fieldId,
        fieldName: field.name,
        matchId: matchId,
        homeTeam: homeName,
        awayTeam: awayName,
        tournamentName: tournamentName
      };

      if (b.matchId !== null) {
        tournamentBookings.push(bookingDoc);
      } else {
        freeBookings.push(bookingDoc);
      }
    }

    return res.status(200).json({
      tournamentBookings,
      freeBookings
    });

  } catch (err) {
    err.status = 500;
    err.type = "SERVER_ERROR";
    err.message = "Failed to retrieve booking";
    next(err);
  }
});


module.exports = router;
