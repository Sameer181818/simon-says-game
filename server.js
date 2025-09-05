const express = require("express");
const path = require("path");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ✅ 1. Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/amazingGameDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ✅ 2. Define Score Schema
const scoreSchema = new mongoose.Schema({
  player: { type: String, default: "Anonymous" }, // optional name
  score: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Score = mongoose.model("Score", scoreSchema);

// ✅ 3. Routes

// Save score
app.post("/score", async (req, res) => {
  try {
    const { score, player } = req.body;
    if (typeof score !== "number") {
      return res.status(400).json({ error: "Invalid score format" });
    }

    const newScore = new Score({ player: player || "Anonymous", score });
    await newScore.save();

    res.json({ message: "Score saved!", newScore });
  } catch (err) {
    console.error("Error saving score:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Get top 5 high scores
app.get("/highscores", async (req, res) => {
  try {
    const topScores = await Score.find().sort({ score: -1 }).limit(5);
    res.json({ topScores });
  } catch (err) {
    console.error("Error fetching scores:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Default route → serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "somethingspecial.html"));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Game running at http://localhost:${PORT}`);
});
