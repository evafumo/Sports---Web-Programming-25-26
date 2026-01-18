const { DateTime } = require("luxon");
const { collections } = require("./db");
const {getById , getNextId} = require ("./utils");



// ============================================================= 
// // Create all time slots for a given field and date 
// =============================================================
async function createSlots(fieldId, dateStr) {
  const field = await getById("fields", fieldId);
  if (!field) { 
    const err = new Error("Field not found"); 
    err.status = 404; 
    err.type = "FIELD_NOT_FOUND"; 
    throw err; 
  }
  const slotTime = field.slot_min;
  const start = DateTime.fromISO(`${dateStr}T${field.openTime}`, { zone: "Europe/Rome" });
  const end   = DateTime.fromISO(`${dateStr}T${field.closeTime}`, { zone: "Europe/Rome" });

  let slots = [];
  let current = start;

  while (current.plus({ minutes: slotTime }) <= end) {
    const slotStart = current;
    const slotEnd   = current.plus({ minutes: slotTime });

    slots.push({
      startTime: slotStart,    // DateTime
      endTime: slotEnd         // DateTime
    });

    current = current.plus({ minutes: slotTime });
  }

  return slots;
}


// ============================================================= 
// Find all free slots for a field on a given date 
// ============================================================= 
async function freeSlots(dateStr,fieldId){
  try{
    const booked = await collections.bookings.find({date:dateStr}).toArray(); 
    const slots = await createSlots(fieldId,dateStr);
    const bookedIntervals = [];
    for (const b of booked) {
      bookedIntervals.push({
        start: DateTime.fromISO(`${b.startTime}`, { zone: "Europe/Rome" }),
        end:   DateTime.fromISO(`${b.endTime}`,   { zone: "Europe/Rome" })
      });
    }

    // Filtra gli slot liberi
    const availables = [];
    for (const slot of slots) {
      let overlap = false;
      for (const b of bookedIntervals) {
        if (slot.startTime < b.end && slot.endTime > b.start) {
          overlap = true;
          break;
        }
      }
      if (!overlap) {
        availables.push(slot);
      }
    }
    return availables;
  } catch (err) {
     err.status = 500; 
     err.type = "SERVER_ERROR"; 
     err.message = "Failed to retrieve free slots"; 
     throw err; 
    }
}
 
// ============================================================= 
// Find available slot sequences long enough for a match 
// =============================================================
async function findSlotsMatch (fields, dateStr, matchTime){
  try{
    const candidates = [];
    if(matchTime === null){
       matchTime = 60;
    }
    for (const field of fields) {
      const slotsNeeded = Math.ceil(matchTime / field.slot_min);
      const slots = await freeSlots(dateStr, field.id);
      const tournamentDt = DateTime.fromFormat(dateStr, "yyyy-MM-dd", { zone: "Europe/Rome" });
    
      for (let i = 0; i <= slots.length - slotsNeeded; i++) {
        let sequence = [slots[i]];
        let count = 1;

        // gli slots sono gia salvati come luxon objects 
        while (count < slotsNeeded) {
          const prevEnd = slots[i + count - 1].endTime;
          const currStart = slots[i + count].startTime;
          if (prevEnd.equals(currStart)) {
            sequence.push(slots[i + count]);
            count++;
          } else {
            break;
          }
        }

        if (sequence.length === slotsNeeded) {
          const seqStart = sequence[0].startTime;
          const seqEnd =  sequence[sequence.length -1].endTime;
          const diff = Math.abs(seqStart.diff(tournamentDt, "minutes").minutes);

          candidates.push({
            fieldId: field.id,
            date: tournamentDt,
            slots: sequence,
            seqStart,
            seqEnd,
            diff
          });
        }
      }
    }
    return candidates;
  } catch (err) 
  { err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to find match slots"; 
    throw err; } 
} 



// ============================================================= 
// Sort candidate slot sequences by proximity to tournament date 
// =============================================================
function orderingCandidates (candidates){
  try{
    candidates.sort((a, b) => {
      if (a.diff !== b.diff) return a.diff - b.diff;
      const aStart = a.seqStart.toMillis();
      const bStart = b.seqStart.toMillis();
      if (aStart !== bStart) return aStart - bStart;
      return a.fieldId - b.fieldId;
    });
    return candidates;
  } catch (err) { 
    err.status = 500;
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to find match slots"; 
    throw err; 
  }

};

// ============================================================= 
// Assign a match to a specific slot sequence and create booking 
// =============================================================
async function assignMatch(match, bestCandidate, userId) {
  try{
      const dateStr = bestCandidate.date.toFormat("yyyy-MM-dd");
      await collections.matches.updateOne(
      { id: match.id },
      {
        $set: {
           date: dateStr,
           fieldId: bestCandidate.fieldId
        }
      }
    );

    const bookingId = await getNextId("bookings");
    await collections.bookings.insertOne({
      id: bookingId,
      userId: userId,
      fieldId: bestCandidate.fieldId,
      date: dateStr,
      startTime: bestCandidate.seqStart.toISO({ suppressMilliseconds: true }),
      endTime: bestCandidate.seqEnd.toISO({ suppressMilliseconds: true }),
      tournamentId: match.tournamentId,
      matchId: match.id
    });
  } catch (err) { 
    err.status = 500; 
    err.type = "SERVER_ERROR"; 
    err.message = "Failed to assign match"; 
    throw err; 
  } 
}

// ============================================================= 
// Assign dates and fields to all matches in a tournament 
// =============================================================
async function matchesDates(matches, tournamentId) {
  try{
    const tournament = await getById("tournaments", tournamentId);
    const sport = tournament.sport;
    const tournamentDate = DateTime.fromISO(tournament.date, { zone: "Europe/Rome" });
    const userId = tournament.creatorId;
    const matchTime = tournament.match_min; // minutes

    const fields = await collections.fields.find({ sport }).toArray();

    let assignedMatches = 0;
    let dayOffset = 0;

    while (assignedMatches < matches.length) {
      const day = tournamentDate.plus({ days: dayOffset });
      //solo finchè non sistemi i formati definitivamente
      const dateStr = day.toFormat("yyyy-MM-dd");
      const candidates = await findSlotsMatch(fields, dateStr, matchTime);
      //sorting per data
      const orderCandidates = orderingCandidates(candidates);

      for (const match of matches) {
        if (match.date != null) continue; // salta se già assegnato
        //prendo il primo elemento dell'array e poi lo tolgo così non lo riutilizzo ogni volta
        const best = orderCandidates.shift();
        if (!best) { 
          const err = new Error("No available slots for match scheduling"); 
          err.status = 409; 
          err.type = "NO_AVAILABLE_SLOTS"; 
          throw err; } 

        await assignMatch(match, best, userId);   
        assignedMatches++;
      }
    
      dayOffset++; 
      if (dayOffset > 90) { 
        const err = new Error("Maximum scheduling window exceeded"); 
        err.status = 500; 
        err.type = "SCHEDULING_LIMIT_REACHED"; 
        throw err; 
      }
    } 
    return await collections.matches.find({ tournamentId }).toArray(); 
  } catch (err) { 
    err.status = err.status || 500; 
    err.type = err.type || "SERVER_ERROR"; 
    err.message = err.message || "Failed to assign match dates"; 
    throw err; } 
}


module.exports = {DateTime,createSlots, freeSlots, matchesDates, findSlotsMatch};