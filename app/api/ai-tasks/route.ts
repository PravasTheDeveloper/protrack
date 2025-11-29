import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: NextRequest) {
    try {
        const { project } = await request.json();

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'Gemini API key not configured' },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        // Using gemini-3-pro-preview as explicitly requested by the user
        const model = genAI.getGenerativeModel({ model: 'gemini-3-pro-preview' });

        const prompt = `You are a project management assistant. Based on the following project details, generate a comprehensive list of tasks needed to complete this project successfully.

Project Name: ${project.name}
Description: ${project.description}
Budget: $${project.budget}
Deadline: ${project.deadline}
Client: ${project.clientName || 'Not specified'}
Team Members: ${project.team?.map((m: any) => `${m.name} (${m.role})`).join(', ') || 'No team assigned'}

Generate tasks categorized strictly into these 4 columns:
- Design (UI/UX, Wireframes, Design Systems)
- Frontend (React components, Pages, Client-side logic)
- Backend (API routes, Database schema, Server-side logic)
- Testing (Unit tests, Integration tests, QA)

Each task should include:
- title: Clear, actionable task name
- description: Detailed description
- category: MUST be one of: "Design", "Frontend", "Backend", "Testing"
- assignedTo: Suggested team role
- priority: High, Medium, or Low
- estimatedHours: Realistic time estimate
- deadline: Suggested completion date (format: YYYY-MM-DD)

Return ONLY a valid JSON object in this exact format:
{
  "tasks": [
    {
      "title": "string",
      "description": "string",
      "category": "Design|Frontend|Backend|Testing",
      "assignedTo": "string",
      "priority": "High|Medium|Low",
      "estimatedHours": number,
      "deadline": "YYYY-MM-DD"
    }
  ]
}`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Extract JSON from the response (in case there's markdown formatting)
        let jsonText = text;
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonText = jsonMatch[0];
        }

        const tasks = JSON.parse(jsonText);

        return NextResponse.json({ tasks: tasks.tasks });
    } catch (error) {
        console.error('Error generating tasks:', error);
        return NextResponse.json(
            { error: 'Failed to generate tasks', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
