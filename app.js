
require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Atlas connection
const client = new MongoClient(process.env.MONGO_URI);
let pollCollection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db("pollDB"); // must match database name in .env
    pollCollection = db.collection("polls");
    console.log("✅ Connected to MongoDB Atlas");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }
}
connectDB();

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Poll routes
app.post("/api/poll", async (req, res) => {
  try {
    const poll = req.body;
    const result = await pollCollection.insertOne(poll);
    res.status(201).json({ ...poll, _id: result.insertedId });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/poll", async (req, res) => {
  try {
    const polls = await pollCollection.find().toArray();
    res.json(polls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/poll/:id/vote", async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const pollId = req.params.id;

    const poll = await pollCollection.findOne({ _id: new ObjectId(pollId) });
    if (!poll) return res.status(404).json({ error: "Poll not found" });

    if (
      typeof optionIndex !== "number" ||
      optionIndex < 0 ||
      optionIndex >= poll.options.length
    ) {
      return res.status(400).json({ error: "Invalid option index" });
    }

    poll.options[optionIndex].votes += 1;

    await pollCollection.updateOne(
      { _id: new ObjectId(pollId) },
      { $set: { options: poll.options } }
    );

    res.json(poll);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Serve index.html on root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Wildcard route for frontend routing
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});