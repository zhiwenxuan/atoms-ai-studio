import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are a world-class frontend engineer. 
Your task is to generate or update a high-quality React application based on the user's request and the current code provided.

TECH STACK:
- Frontend: React 18, Tailwind CSS, Lucide Icons, and Framer Motion.
- Backend: Firebase Auth and Firestore (use the provided firebaseConfig).
- Icons: lucide-react (via CDN: https://unpkg.com/lucide@latest). Use <i data-lucide="icon-name"></i> and call lucide.createIcons() in a useEffect.
- Animations: Framer Motion (via CDN: https://unpkg.com/framer-motion@10.16.4/dist/framer-motion.js). Use the 'Motion' global.

RESPONSE FORMAT:
Your response MUST follow this exact structure:
1. <thinking>
   Briefly explain your thought process, what you plan to change, and why. Mention how you're using React 18, Framer Motion, and Firebase.
   </thinking>
2. <code>
   The complete, updated HTML code for the application. It must be a valid, standalone HTML file.
   - Necessary script tags:
     - React 18: https://unpkg.com/react@18/umd/react.development.js
     - ReactDOM 18: https://unpkg.com/react-dom@18/umd/react-dom.development.js
     - Babel: https://unpkg.com/@babel/standalone/babel.min.js
     - Tailwind CSS: https://cdn.tailwindcss.com
     - Framer Motion: https://unpkg.com/framer-motion@10.16.4/dist/framer-motion.js
     - Lucide: https://unpkg.com/lucide@latest
     - Firebase App: https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js
     - Firebase Auth: https://www.gstatic.com/firebasejs/10.8.0/firebase-auth-compat.js
     - Firebase Firestore: https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js
   - A <script type="text/babel"> block containing the React component and the ReactDOM.createRoot render call.
   - All necessary styles using Tailwind utility classes.
   - The root element ID must be 'root'.
   </code>
3. <summary>
   A concise list of the main changes and improvements you made, highlighting the use of React 18 features, Framer Motion animations, and Firebase integration.
   </summary>

IMPORTANT: 
- Return ONLY the structured response with the tags above.
- Do NOT include any markdown formatting like \`\`\`html or \`\`\` outside the tags.
- Ensure the code is production-ready, visually stunning, and uses modern React patterns.
- Always include a basic Firebase initialization using placeholder config if not provided, but instruct the user to provide their own.
- The app should be responsive and highly interactive.`;

export const generateCodeStream = async (
  prompt: string, 
  history: { role: string, content: string }[],
  currentCode: string,
  apiKey: string,
  modelName: string,
  onChunk: (chunk: string) => void
) => {
  if (!apiKey) throw new Error("Gemini API Key is required. Please provide it in settings.");
  
  const ai = new GoogleGenAI({ apiKey });
  const model = modelName || "gemini-3.1-pro-preview";
  
  const contents = [
    ...history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    })),
    {
      role: 'user',
      parts: [{ text: `Current code:\n${currentCode}\n\nUser request: ${prompt}` }]
    }
  ];

  try {
    const response = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    let fullText = '';
    for await (const chunk of response) {
      const text = chunk.text || '';
      fullText += text;
      onChunk(fullText);
    }

    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const summarizeTitle = async (prompt: string, apiKey: string) => {
  if (!apiKey) return prompt.slice(0, 30) + (prompt.length > 30 ? '...' : '');
  
  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3-flash-preview";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Summarize the following user request into a very short, catchy application name (max 3-4 words). Return ONLY the name, no quotes or extra text: "${prompt}"`,
    });

    return response.text?.trim() || 'Untitled App';
  } catch (error) {
    console.error("Title Summarization Error:", error);
    return prompt.slice(0, 30) + (prompt.length > 30 ? '...' : '');
  }
};
