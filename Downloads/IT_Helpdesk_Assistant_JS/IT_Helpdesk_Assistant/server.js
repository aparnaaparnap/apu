const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Groq = require("groq-sdk");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// Keep your existing Ticket model and Ticket APIs here.

// Groq AI Chat API
app.post("/api/chat", async (req, res) => {
    try {
        const { message, messages } = req.body;

        const chatMessages = Array.isArray(messages)
            ? messages
            : [{ role: "user", content: message || "" }];

        if (!chatMessages.length ||
            !chatMessages.some(msg => msg.role === "user")) {
            return res.status(400).json({
                message: "Please enter a message"
            });
        }

        const completion = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
            messages: [
                {
                    role: "system",
                    content: "You are a helpful IT Helpdesk Assistant. Answer IT-related questions clearly and simply. Give step-by-step troubleshooting instructions."
                },
                ...chatMessages
            ]
        });

        const reply =
            completion.choices[0]?.message?.content ||
            "Sorry, I could not generate a response.";

        res.json({ reply, response: reply });

    } catch (error) {
        console.error("Groq API error:", error.message);
        res.status(500).json({
            message: "AI assistant failed to respond"
        });
    }
});

// Start server
async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI missing in .env");
        }

        if (!process.env.GROQ_API_KEY) {
            throw new Error("GROQ_API_KEY missing in .env");
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();