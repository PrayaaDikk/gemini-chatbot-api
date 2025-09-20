import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const genAi = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAi.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post("/api/chat", async (req, res) => {
    try {
        const userMessage = req.body.message;

        if (!userMessage) {
            return res.status(400).json({ error: "Message is required" });
        }

        // For a more robust implementation that supports chat history,
        // you would pass an array of message objects.
        // For now, we'll wrap the single message.
        const chatHistory = [{ role: "user", parts: [{ text: userMessage }] }];

        const result = await model.generateContent({
            contents: chatHistory,
        });
        const response = await result.response;
        const text =
            response.text() || "Sorry, I couldn't generate a response.";

        res.json({ reply: text });
    } catch (error) {
        console.error("Error processing chat request:", error);
        res.status(500).json({ error: "Something went wrong." });
    }
});

app.listen(port, () => {
    console.log(`Gemini Chatbot running on http://localhost:${port}`);
});
