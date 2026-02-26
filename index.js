require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');

const app = express();
const port = process.env.PORT || 3000;

// Initialize Groq with the key from your .env file
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(cors());
app.use(express.json());

// Main endpoint for your VS Code Extension to call
app.post('/chat', async (req, res) => {
  try {
    const { messages, model } = req.body;

    const completion = await groq.chat.completions.create({
      messages: messages,
      model: model || "llama-3.3-70b-versatile",
    });

    res.json(completion.choices[0].message);
  } catch (error) {
    console.error("Groq Error:", error);
    res.status(500).json({ error: "Failed to connect to Groq" });
  }
});

// Demis VS Code extension endpoint
app.post('/ask', async (req, res) => {
  try {
    const { prompt } = req.body;

    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: "llama-3.3-70b-versatile",
      max_tokens: 2048
    });

    res.json({ result: completion.choices[0].message.content });
  } catch (error) {
    console.error("Groq /ask Error:", JSON.stringify(error));
    res.status(500).json({ error: error.message || error.toString() || 'Unknown error' });
  }
});

app.listen(port, () => {
  console.log(`Demis server running at http://localhost:${port}`);
});