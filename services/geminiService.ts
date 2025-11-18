import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateReadme = async (projectName: string, projectDescription: string, imageUrl?: string): Promise<string> => {
  try {
     const imageInstruction = imageUrl
      ? `IMPORTANT: Use the following specific image URL for the banner image at the top of the README: ![Project Banner](${imageUrl})`
      : `
IMPORTANT:
- Include one relevant, high-quality image near the top of the README (after the title) using Markdown syntax.
- For the image URL, you MUST generate a dynamic link from Unsplash Source (https://source.unsplash.com/1200x600/?<keywords>).
- To do this, pick 3-4 relevant, comma-separated keywords from the project name and description.
- Example for a 'react-dashboard' project: 'https://source.unsplash.com/1200x600/?dashboard,data,react,chart'.
- Example for a 'nodejs-api-server': 'https://source.unsplash.com/1200x600/?code,server,api,database'.
- Be creative with the keywords to get a visually appealing and contextually relevant image.
- The alt text for the image should be a descriptive "Project Banner".
      `;

    const prompt = `
      As an expert technical writer and senior software engineer, create a comprehensive and professional README.md file for a project named "${projectName}".

      The user-provided project description is: "${projectDescription}"

      The README should have the following sections, formatted clearly with Markdown:
      - Project Title (using the project name in a large heading).
      - A brief, engaging one-paragraph summary based on the user's description.
      - A "✨ Features" section with a bulleted list of key functionalities. Infer these from the project name and description.
      - A "🚀 Getting Started" section with "Prerequisites" and "Installation" subsections. Provide example code blocks for cloning (e.g., \`git clone ...\`) and installing dependencies (e.g., \`npm install\`).
      - A "Usage" section explaining how to run the project, with clear code examples.
      - A "🛠️ Technologies Used" section listing potential technologies based on the project context.
      - A "🤝 Contributing" section with simple guidelines for potential contributors.
      - A "📄 License" section (e.g., mentioning the MIT License).

      ${imageInstruction}

      - Use emojis to make the section titles more engaging (e.g., ✨ Features, 🚀 Getting Started).
      - Ensure all code blocks are properly formatted with Markdown backticks.

      Generate only the raw Markdown content for the README.md file. Do not include any explanatory text before or after the Markdown content.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating README:", error);
    return Promise.reject("Failed to generate README. Please check the console for details.");
  }
};