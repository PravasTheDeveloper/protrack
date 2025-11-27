import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
    try {
        const { text } = await req.json();

        if (!text) {
            return NextResponse.json({ error: 'Text is required' }, { status: 400 });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'GEMINI_API_KEY is not set' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-3-pro-preview" });

        const prompt = `
            Analyze the following project report text. 
            1. Detect the language.
            2. Translate it to English if it is not already.
            3. Extract the following details:
                - Project Name (create a concise, professional name based on the content)
                - Client Name (extract the client or company name if mentioned, otherwise infer or leave empty)
                - Budget (extract the numeric value, assume USD if not specified, return just the number)
                - Start Date (extract the project start date as YYYY-MM-DD. If not specified, use today's date)
                - Deadline (extract the date and format as YYYY-MM-DD. If not specified, estimate a reasonable deadline based on the scope, e.g., 1 month from today)
                - Status (Infer one of: "In Progress", "Completed", "Delayed", "On Hold". Default to "In Progress")
                - Description: Generate a HIGHLY DETAILED, COMPREHENSIVE project proposal in Markdown format. The output must be substantial, equivalent to a 4-page A4 report (approx. 2000+ words). Expand on every section with professional depth, specific examples, and strategic analysis. Fill in placeholders like [Client Name], [Project Name], [Date] based on the input text or context.

            Structure for Description:
            
            # Project Proposal: [Project Name]

            **Prepared For:** [Client Name / Company Name]
            **Prepared By:** [Your Name / Your Company]
            **Date:** [Current Date]

            ## 1. Abstract
            **Executive Summary**
            [Provide an extensive executive summary (3-4 paragraphs) that thoroughly outlines the business context, the specific problem being solved, the proposed solution, and the strategic value it delivers. Do not be brief.]

            ## 2. Introduction
            ### 2.1 Problem Statement
            **Defining the Core Challenge**
            [Analyze the current limitations in detail. Discuss the impact on efficiency, cost, and user satisfaction. Break down the problem into specific pain points.]

            ### 2.2 Operational Scenario
            **The "Before & After" Story**
            [This section must be very detailed and narrative-driven.]
            *   **Current State (Before):** [Write a detailed scenario describing a specific day-in-the-life workflow that is broken or inefficient. Mention specific roles, tasks, and frustrations. Quantify the delays and errors.]
            *   **Future State (After):** [Contrast the above with the new workflow using the proposed solution. Walk through the same steps but show how automation and AI make it seamless. Highlight the speed, accuracy, and user delight. Quantify the improvements.]

            ### 2.3 Objectives
            [List 5-7 detailed objectives, explaining *why* each is important.]

            ### 2.4 Scope of Work
            [Provide a comprehensive breakdown of the scope. Do not just list items; describe them.]
            *   **Frontend:** [Detailed description of UI/UX features]
            *   **Backend:** [Detailed description of API, database, and logic]
            *   **AI Integration:** [Detailed description of the AI model, training, and capabilities]
            *   **Integrations:** [Detailed description of external connections]
            *   **Deployment & Security:** [Hosting, CI/CD, and security measures]

            ## 3. Methodology
            [Describe the Agile/Scrum methodology in detail, explaining how sprints, reviews, and feedback loops will work for this specific project.]

            ### 3.1 Technology Stack
            [Provide a detailed justification for each technology choice.]
            *   **Frontend:** [Tech + Justification]
            *   **Backend:** [Tech + Justification]
            *   **Database:** [Tech + Justification]
            *   **AI Engine:** [Tech + Justification]

            ### 3.2 Development Phases
            [Break down the timeline into 4-5 detailed phases. For each phase, list specific deliverables and milestones.]
            1.  **Discovery & Planning:** ...
            2.  **Core Development:** ...
            3.  **AI Implementation:** ...
            4.  **Testing & QA:** ...
            5.  **Deployment & Training:** ...

            ### 3.3 Software Architecture
            [Describe the high-level architecture, data flow, and security model in text format. Explain how the components interact to deliver the solution. Do not use diagrams, but describe the flow clearly in words.]

            ## 4. Pricing and Time
            ### 4.1 Timeline
            [Provide a detailed timeline table with specific durations for each phase.]

            ### 4.2 Investment Breakdown
            [Provide a detailed cost breakdown table, categorizing costs by development phase or resource type.]

            ## 5. Result and Discussion
            ### 5.1 Deliverables
            [List and describe the final deliverables in detail.]

            ### 5.2 Expected Outcomes
            [Analyze the expected ROI, efficiency gains, and qualitative improvements. Be specific.]

            ### 5.3 Future Maintenance
            [Outline a comprehensive maintenance plan, including support tiers, updates, and future feature roadmap.]

            **Authorized Signature:** _____________________
            **Date:** _____________________

            Return the result as a valid JSON object with the following keys:
            {
                "name": "string",
                "clientName": "string",
                "budget": number,
                "startDate": "YYYY-MM-DD",
                "deadline": "YYYY-MM-DD",
                "status": "string",
                "description": "string (The full markdown report generated above)",
                "originalLanguage": "string",
                "translatedText": "string"
            }

            Do not include markdown formatting or code blocks in the response wrapper, just the raw JSON string.

            Project Report:
            "${text}"
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();

        // Clean up the response if it contains markdown code blocks
        const cleanedText = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const jsonResponse = JSON.parse(cleanedText);
            return NextResponse.json(jsonResponse);
        } catch (parseError) {
            console.error("Error parsing Gemini response:", textResponse);
            return NextResponse.json({ error: 'Failed to parse AI response', raw: textResponse }, { status: 500 });
        }

    } catch (error) {
        console.error("Error generating project:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
