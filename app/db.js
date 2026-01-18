const express = require('express');
const {MongoClient} = require('mongodb');
const URI = process.env.MONGO_URI || "mongodb://localhost:27017/sports";
const dbName = 'testdb';

let cacheDB 

async function connectDB(){
        if (cacheDB) {
            console.log("Già connesso")
            return cacheDB;
        }
        try{
            const client = new MongoClient(URI);
            await client.connect();
            const db = client.db(dbName) ;
            console.log('Connesso al database');
            cacheDB = db;
            return cacheDB;

            

        } catch(error){
            console.log('Errore acquisizione database');
            console.log(error);
        }
}

let collections = {};

async function attachCollections(req, res) {
    try {
      const db = await connectDB();
      collections.counters = db.collection("counters"),
      collections.users = db.collection("users"),
      collections.tournaments = db.collection("tournaments"),
      collections.rules = db.collection("rules"),
      collections.matches = db.collection("matches"),
      collections.fields =  db.collection("fields"),
      collections.teams = db.collection("teams"),
      collections.rules = db.collection("rules"),
      collections.bookings = db.collection("bookings"),
      collections.standings = db.collection("standings"),
      collections.players = db.collection("players")
      
      return collections     
      
    } catch (err) {
      console.error("Errore connessione DB:", err);
      res.status(500).json({ success: false, message: "Errore DB", error: err.message });
    }
  }

module.exports = {connectDB,attachCollections, collections};

