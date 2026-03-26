// routes/pollRoutes.js
const express = require("express");
const router = express.Router();

// Temporary in-memory storage for polls
let polls = [];

// Create a new poll
router.post("/", (req, res) => {
  const { question, options } = req.body;

  // Validation: question must exist and at least 2 options
  if (!question || !options || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: "Invalid poll data. Please provide a question and at least 2 options." });
  }

  const newPoll = { question, options };
  polls.push(newPoll);

  // Send back the created poll
  res.json(newPoll);
});

// Get all polls (optional: useful if you want to display multiple polls)
router.get("/", (req, res) => {
  res.json(polls);
});

module.exports = router;