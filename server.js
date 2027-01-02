
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname)));

app.post("/api/generate", async (req, res) => {
  try {
    const {
      request,
      projectName,
      projectType,
      extra
    } = req.body;

    if (!request || !request.trim()) {
      return res.status(400).json({
        error: "Please enter a project request."
      });
    }

    const prompt = `
You are BriefReady AI, an expert project manager.

Analyse the following client request and create a
professional project brief.

Project name: ${projectName || "Not specified"}
Project type: ${projectType || "Not specified"}
Client request: ${request}
Additional details: ${extra || "None"}

Include these sections:

1. Project Overview
2. Problem Statement
3. Project Objectives
4. Target Audience
5. Scope of Work
6. Key Features
7. Deliverables
8. Technology Recommendations
9. Timeline
10. Questions for the Client

Give practical, detailed and clear answers.
Do not invent confirmed client requirements.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);
      return res.status(500).json({
        error: data.error?.message || "Gemini AI failed."
      });
    }

    const brief =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n");

    if (!brief) {
      throw new Error("Gemini returned an empty response.");
    }

    res.json({ brief });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: error.message || "Server error."
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "BriefReady AI is running"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BriefReady running on port ${PORT}`);
});
