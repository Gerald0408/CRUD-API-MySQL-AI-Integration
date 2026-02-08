import express from "express";
import { db } from "../db.js";
const router = express.Router();

// POST: Create a new mood entry
router.post("/", async (req, res) => {
    const { user_id, mood_text } = req.body;
    console.log("📥 Received request for user:", user_id);

    // ⭐ EXTRA CREDIT: Input Validation
    if (!mood_text || mood_text.trim() === "") {
        console.log("⚠️ Validation failed: Empty mood_text");
        return res.status(400).json({ error: "Mood text cannot be empty!" });
    }

    try {
        // 1. Insert the mood entry
        const [result] = await db.query(
            "INSERT INTO mood_entries (user_id, mood_text) VALUES (?, ?)",
            [user_id, mood_text]
        );
        
        const moodId = result.insertId;
        console.log("✅ Mood inserted into DB with ID:", moodId);

        // 🤖 OPTIONAL: Insert a simple AI response to fill Part 6 requirements
        const aiMsg = `Glad you shared that you are ${mood_text}! Keep going.`;
        await db.query(
            "INSERT INTO ai_responses (mood_entry_id, ai_message) VALUES (?, ?)",
            [moodId, aiMsg]
        );

        res.status(201).json({ 
            message: "Mood saved", 
            id: moodId,
            ai_note: aiMsg 
        });

    } catch (err) {
        console.error("❌ DATABASE ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET: Retrieve all moods for verification
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT m.id, u.full_name, m.mood_text, m.created_at 
            FROM mood_entries m
            JOIN users u ON m.user_id = u.id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

export default router;