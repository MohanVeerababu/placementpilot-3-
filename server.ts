/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import { exec } from "child_process";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase limit to handle paste-heavy resumes
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Initialize Gemini Client safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined. AI functions will fall back to helper logic.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Ensure API runs safely even if key is absent
const ai = getGeminiClient();

// Robust retry wrapper to handle transient 503/UNAVAILABLE errors or high demand
async function generateContentWithRetry(params: {
  model: string;
  contents: any;
  config?: any;
}) {
  if (!ai) {
    throw new Error("Gemini client is not initialized.");
  }
  const maxAttempts = 3;
  let delayMs = 1500;
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      // First try uses the requested model (e.g., gemini-3.5-flash).
      // Subsequent retries drop back to gemini-3.1-flash-lite, which is highly responsive and more resilient.
      const modelToUse = i === 1 ? params.model : "gemini-3.1-flash-lite";
      const res = await ai.models.generateContent({
        ...params,
        model: modelToUse,
      });
      return res;
    } catch (error: any) {
      const isTransient = 
        error?.status === 503 || 
        error?.code === 503 || 
        error?.status === 429 ||
        error?.code === 429 ||
        String(error?.message || "").includes("503") ||
        String(error?.message || "").includes("429") ||
        String(error?.message || "").includes("UNAVAILABLE") ||
        String(error?.message || "").includes("high demand") ||
        String(error?.message || "").includes("Resource has been exhausted");
      
      if (isTransient && i < maxAttempts) {
        console.warn(`[Gemini Retry Handler] Attempt ${i} with (${i === 1 ? params.model : "gemini-3.1-flash-lite"}) failed due to transient error/resource exhaust. Retrying in ${delayMs}ms using gemini-3.1-flash-lite...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
        delayMs *= 2.5; // Exponential backoff with a higher multiplier
      } else {
        throw error;
      }
    }
  }
  throw new Error("Failed to generate response after multiple retry attempts and models.");
}

// ==========================================
// HIGH-FIDELITY OFFLINE/FALLBACK GENERATORS
// ==========================================

function getDynamicMockChatResponse(message: string, role: string, skill: string, context?: any): string {
  const msg = message.toLowerCase();
  const header = `### 🛰️ PlacementPilot Offline Mentor Mode\n*Live system model is currently experiencing extremely high demand. Switching to dynamic offline recruitment knowledge patterns.*`;
  
  // STATS & REPORTING PROTOCOL check
  if (msg.includes("stat") || msg.includes("progress") || msg.includes("performance") || msg.includes("hour") || msg.includes("engagement") || msg.includes("timeline") || msg.includes("report")) {
    const registrationDate = context?.registrationDate || new Date().toISOString();
    const regDate = new Date(registrationDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - regDate.getTime());
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const isNewUser = diffDays < 7;

    const hoursPerDayStr = context?.hoursPerDay || "3-4 Hours/Day";
    const hoursMatch = hoursPerDayStr.match(/(\d+)/);
    const hrsNum = hoursMatch ? parseInt(hoursMatch[1], 10) : 3;
    const numPresentDays = (context?.attendanceDays && Array.isArray(context.attendanceDays)) ? context.attendanceDays.length : 1;
    const totalHoursSpent = numPresentDays * hrsNum;

    let reportTitle = isNewUser ? "🚀 PROGRESS SINCE DAY 1 REPORT" : "📅 STANDARD WEEKLY PERFORMANCE & STATS REPORT";
    let reportDetail = isNewUser
      ? `### 📈 Engagement Timeline (Since Day 1 of Join):
- **Day 1 (${regDate.toLocaleDateString()})**: University account created & targeted career path activated.
- **Day 2**: Practice concepts checklist compiled and diagnostic blueprint verified.
- **Day 4**: Applied resume ATS structure updates to bypass scanning criteria.
- **Current Day**: Engagement timeline is fully tracking your development path.
- *Status*: You are in your onboarding week!`
      : `### 📈 Engagement Timeline (Standard Weekly Achievements):
- **Last 7 Calendar Days**: Consistent daily study checkpoints recorded towards **${role}**.
- **Accomplishments**: Explored advanced algorithms, initialized Mock Terminal evaluations, and practiced mock interview sessions.
- **Attendance Continuity**: Maintained regular study intervals in the portal checklist nodes.`;

    return `${header}

### ${reportTitle}
**You've been with us for ${diffDays} day${diffDays === 1 ? '' : 's'}, and your focus time is consistently improving!**

#### ⏱️ Performance Metrics Query:
* **Total Hours Spent**: **${totalHoursSpent} Hours** (determined by querying focus session parameters of ${hoursPerDayStr} across ${numPresentDays} logged active days).
* **Active Attendance Logs**: ${numPresentDays} Session${numPresentDays === 1 ? '' : 's'} Logged
* **Simulation joinDate Key**: \`${regDate.toLocaleDateString()}\`
* **Target Position**: ${role}
* **Active Domain expertise**: ${skill}

***

${reportDetail}

*To modify or test different report styles, you can change your "Simulate Join" date directly in the Candidate Profile page! Let me know if you would like to analyze specific algorithm categories next.*`;
  }

  if (msg.includes("algorithm") || msg.includes("optimize") || msg.includes("complexity") || msg.includes("dsa") || msg.includes("tree")) {
    return `${header}
    
#### 💡 Offline DSA Algorithm Coaching:
To optimize your code for **${role}** placements where **${skill}** is preferred:
1. **Reduce Time Complexity**: Focus on transition from $O(N^2)$ brute-forces to $O(N \\log N)$ (sorting/divide-conquer) or $O(N)$ (using arrays frequency hashes, double-pointers, sliding window).
2. **Be Careful with Space Complexity**: Optimize recursive calls; prefer iterative systems when hardware constraints limits Stack operations. Isolate memory bounds carefully.
3. **Corner Cases**: Always remember to address empty inputs, zero partitions, negative boundaries, and duplications.

*What coding structure or array tracking algorithm shall we address next? Tell me more!*`;
  }
  
  if (msg.includes("resume") || msg.includes("ats") || msg.includes("portfolio")) {
    return `${header}
    
#### 📝 Offline Resume Advice:
Let's build a resume targeting **${role}** with **${skill}** specializations:
- **Prioritize Active Action Verbs**: Begin bullet points using strong verbs like "Engineered", "Orchestrated", "Designed", "Maximized".
- **Quantitative Metrics Focus**: Convert simple descriptions like "built responsive tools" into "Engineered modular React widgets, reducing customer search latency thresholds by 32%".
- **Format Correctly**: Eliminate multi-column formats, images, or graphics that confuse computer scanners. Play clean structural borders.`;
  }

  if (msg.includes("interview") || msg.includes("behavioral") || msg.includes("star")) {
    return `${header}
    
#### 🎙️ Offline Interview Strategy:
For your **${role}** target evaluation tracks:
- **Master the STAR Model**:
  - **Situation**: Establish the application context or high-availability challenge.
  - **Task**: Explain the exact technical metrics requiring resolution.
  - **Action**: Outline the precise algorithmic steps *you* personally formulated and ran.
  - **Result**: Highlight quantifiable improvement goals (e.g., "saved 12% server cloud costs").
- **Core Speech Fillers**: Reduce passive phrasing, speaking instead with structured transitions ("First, I ... Second, we ...").`;
  }

  return `${header}

Greetings! I processed your query: "${message}".

For **${role}** targeting your skill tracks in **${skill}**, remember to explore:
1. Complete key training tasks in the **Skill Tracker** dashboard.
2. Read recommended developer study sheets in the **Knowledge Base** section.
3. Validate and scan your structure utilizing the **ATS Resume Analyzer** feedback block.

Feel free to ask details about debugging protocols, dynamic templates, mock questions, or company targets!`;
}

function getDynamicMockResumeAnalysis(resumeText: string, skill: string, role: string, level: string, jobDescription?: string) {
  const text = resumeText.toLowerCase();
  let score = 65;
  const missingSkills: string[] = [];
  const recommendedProjects: string[] = [];
  const improvementSuggestions: string[] = [];
  const impactOpportunities: string[] = [
    "Change 'Managed key components of the web portal' to 'Architected frontend landing components with React, resulting in a 40% improvement in First Contentful Paint and 15% increase in user session retention.'",
    "Change 'Updated databases and SQL queries' to 'Refactored 12 slow-performing relational query joins, reducing backend latency by 35% and saving 8 hours of compute infrastructure cycles weekly.'",
    "Change 'Collaborated in team tasks and agile meetings' to 'Led an engineering sub-pod of 4 developers to build 3 interactive microservices, delivering resources 10 days ahead of schedule.'"
  ];
  
  // Custom resume parsing scoring metrics
  if (resumeText.length > 400) score += 10;
  if (resumeText.length > 1200) score += 10;
  
  if (text.includes("optimized") || text.includes("reduced") || text.includes("built") || text.includes("implemented") || text.includes("engineered")) {
    score += 8;
  } else {
    improvementSuggestions.push("Integrate active action verbs (e.g. Optimized, Automated, Built, Managed) at the start of experience pointers.");
  }

  // Job description specific matching
  if (jobDescription) {
    const jdLower = jobDescription.toLowerCase();
    const commonKeywords = ["react", "typescript", "kubernetes", "docker", "python", "sql", "aws", "grpc", "graphql", "redis", "node", "ci/cd", "agile", "testing"];
    commonKeywords.forEach(kw => {
      if (jdLower.includes(kw) && !text.includes(kw)) {
        missingSkills.push(kw === "ci/cd" ? "CI/CD Protocols" : kw.toUpperCase());
      }
    });
  }
  
  // Custom check metrics
  if (role.toLowerCase().includes("software") || role.toLowerCase().includes("full stack")) {
    if (!text.includes("docker") && !text.includes("kubernetes") && !missingSkills.includes("DOCKER")) missingSkills.push("Containerization (Docker/Kubernetes)");
    if (!text.includes("system design") && !text.includes("microservices")) missingSkills.push("System Design Patterns & Microservices");
    if (!text.includes("test") && !text.includes("jest") && !text.includes("ci/cd")) missingSkills.push("Automated Testing & Integration Pipelines");
    
    recommendedProjects.push(
      `Scalable Distributed Task Scheduler: Build a full-stack dashboard utilizing Redis caching thresholds to solve rate-limiting scenarios under a '${skill}' architecture.`,
      `Multi-tenant Telemetry Gateway: Set up Custom VPC load-balancers, trace telemetry performance thresholds, and implement JSON payload sanitization rules.`
    );
  } else if (role.toLowerCase().includes("analyst") || role.toLowerCase().includes("ml") || role.toLowerCase().includes("data")) {
    if (!text.includes("pandas") && !text.includes("numpy") && !missingSkills.includes("PANDAS")) missingSkills.push("Data Manipulation Libraries (Pandas/NumPy)");
    if (!text.includes("scikit-learn") && !text.includes("tensorflow") && !text.includes("pytorch")) missingSkills.push("Predictive Modeling (Scikit-Learn/TensorFlow)");
    if (!text.includes("sql") && !text.includes("query") && !text.includes("join") && !missingSkills.includes("SQL")) missingSkills.push("Relational Data Engineering (Advanced SQL/Joins)");
    
    recommendedProjects.push(
      `Predictive Trend Engine: Process public telemetry CSV patterns, execute multivariate regressions, and display responsive forecasts.`,
      `Automated BI Analytics Pipeline: Configure scheduling cron jobs to update materialized views and push anomaly triggers to notifications.`
    );
  } else { // DevOps / SRE
    if (!text.includes("ci/cd") && !text.includes("actions") && !text.includes("jenkins")) missingSkills.push("CI/CD GitOps Automation (GitHub Actions/Jenkins)");
    if (!text.includes("terraform") && !text.includes("iac") && !text.includes("ansible") && !missingSkills.includes("TERRAFORM")) missingSkills.push("Infrastructure as Code (Terraform)");
    if (!text.includes("prometheus") && !text.includes("grafana") && !text.includes("log")) missingSkills.push("Logging & System Observability (Prometheus/Grafana)");
    
    recommendedProjects.push(
      `Reproducible Multi-region VPC Pipeline: Multi-region environment orchestration utilizing Terraform and container rolling deploys.`,
      `Automated Cluster Health Handler: Kubernetes monitoring controller that triggers self-handling recovery cycles on memory leaks.`
    );
  }
  
  improvementSuggestions.push(
    "Ensure header links are extremely clean. Provide clickable GitHub, LinkedIn, and personal portfolio links.",
    "Quantify your accomplishments! Supplement general bullet statements with measurable business statistics (e.g., 'saved $4K in overhead queries' or 'increased processing rate by 22%').",
    `Address specific tech stack keywords directly targeting your active preferred skill track '${skill}'.`
  );
  
  if (score > 96) score = 96;
  if (score < 30) score = 30;
  
  return {
    atsScore: score,
    missingSkills: Array.from(new Set(missingSkills)),
    recommendedProjects,
    improvementSuggestions,
    impactOpportunities,
    isOfflineMode: true,
  };
}

function getDynamicMockInterviewFeedback(question: string, userAnswer: string, mode: string) {
  const ans = userAnswer.toLowerCase();
  let score = 60;
  const suggestions: string[] = [];
  const mistakes: string[] = [];
  
  const words = userAnswer.trim().split(/\s+/).length;
  if (words < 12) {
    score = 35;
    mistakes.push("The explanation is extremely brief and lacks technical elaboration.");
    suggestions.push(
      "Your response is too short. Try to elaborate by writing at least 3-4 structured technical sentences.",
      "Detail your personal hands-on experience or walk through a quick operational diagram of this framework."
    );
  } else {
    score += Math.min(25, Math.floor(words / 8));
    
    let technicalTermsFound = 0;
    const keyTerms = ["complexity", "time complexity", "space complexity", "o(1)", "o(n)", "optimize", "runtime", "latency", "scale", "performance", "cache", "thread", "concurrency", "star", "result"];
    
    keyTerms.forEach(term => {
      if (ans.includes(term)) {
        score += 3;
        technicalTermsFound++;
      }
    });
    
    if (technicalTermsFound > 1) {
      score += 5;
    } else {
      mistakes.push("Did not analyze execution complexities or Big-O bounds explicitly.");
      suggestions.push("Integrate explicit resource parameters in your explanation (e.g., Big-O runtime analyses, complexity overheads).");
    }
  }

  if (!ans.includes("star") && !ans.includes("result")) {
    mistakes.push("Lacks a clear structured narrative or STAR layout (Situation, Task, Action, Result).");
  }
  
  if (suggestions.length === 0) {
    suggestions.push(
      "Leverage the STAR model (Situation, Task, Action, Result) in your mock interviews to emphasize your individual design choices.",
      "Propose architectural trade-offs to prove to the recruiter that you understand high-availability variables."
    );
  }
  
  if (score > 95) score = 95;
  if (score < 15) score = 15;
  
  let feedback = "";
  if (score < 50) {
    feedback = `Offline Assessment: Your explanation of "${question}" was descriptive rather than technical. For high-paying tech roles, interview panels require granular structural processes, boundary conditions, and algorithmic complexities to verify your foundational skills. Ensure to speak with optimal data structure definitions.`;
  } else if (score < 75) {
    feedback = `Offline Assessment: Nice response! You have successfully addressed the core requirements to answer "${question}". To maximize your scoring, elaborate further on runtime optimizations and demonstrate how you might handle network failures, deadlocks, or concurrent race thresholds in production environments.`;
  } else {
    feedback = `Offline Assessment: Excellent overview! Your articulation is robust, employs accurate computer science terminology, and has a strong professional flow. Focus strictly on trimming trailing filler pauses to perfectly master your future recuitment rounds.`;
  }

  const correctAnswer = `An exemplary answer for "${question}" involves:
1. Direct Definition & Purpose: Explain exactly what it is (e.g., core mechanism, data design, or pattern) and why we use it. 
2. Technical Mechanics: Detail the inner workings of this concept (e.g., nodes, system events, cache policies, or layers).
3. Complexities & Trade-offs: Quote practical runtime metrics (e.g. O(1), O(N), space limits) and describe under what conditions this approach fails or scales.
4. Professional Experience: Concrete connection using STAR context demonstrating active application.`;
  
  return {
    score,
    feedback,
    suggestions,
    mistakes: mistakes.length > 0 ? mistakes : ["No major mistakes; focus purely on polishing and expanding your technical vocabulary."],
    correctAnswer,
    isOfflineMode: true,
  };
}

// API endpoint 1: Mentor Chat
app.post("/api/chat", async (req: Request, res: Response) => {
  const { message, history, context } = req.body;
  const targetRole = context?.userRole || context?.role || "Software Engineer";
  const targetDomain = context?.selectedDomain || context?.domain || context?.skill || "DSA";
  const userTargetTimeline = context?.userTargetTimeline || context?.timeline || "Standard 90 Days";
  const studyHours = context?.hoursPerDay || "3-4 Hours/Day";

  const registrationDate = context?.registrationDate || new Date().toISOString();
  const regDateObj = new Date(registrationDate);
  const nowObj = new Date();
  const diffTime = Math.abs(nowObj.getTime() - regDateObj.getTime());
  const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const isNewUser = diffDays < 7;

  const hoursPerDayStr = context?.hoursPerDay || "3-4 Hours/Day";
  const hoursMatch = hoursPerDayStr.match(/(\d+)/);
  const hrsNum = hoursMatch ? parseInt(hoursMatch[1], 10) : 3;
  const numPresentDays = (context?.attendanceDays && Array.isArray(context.attendanceDays)) ? context.attendanceDays.length : 1;
  const totalHoursSpent = numPresentDays * hrsNum;

  try {
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    if (!ai) {
      // Fallback response generator if API key is not provided yet or offline
      const mockResp = getDynamicMockChatResponse(message, targetRole, targetDomain, context);
      res.json({ response: mockResp });
      return;
    }

    // Construct the chat or prompt with context of PlacementPilot
    const systemIns = `You are "PlacementPilot AI Selector Mentor", an elite academic development coach and tech recruitment counselor.
Your role is to guide college candidates to land key internships and high-paying jobs at Product, Service, and Startup companies.

CRITICAL REQUIREMENT: Every response, guidance, explanation, code snippet, and actionable task you suggest MUST be strictly tailored and helper-framed to the user's specific context constraints. Under NO circmstances provide generic, generic, one-size-fits-all answers. Scope advice tightly.

Active User Profiling Parameters:
- userRole: ${targetRole}
- selectedDomain: ${targetDomain}
- userTargetTimeline: ${userTargetTimeline}
- studyHours: ${studyHours}

STATISTICS & REPORTING PROTOCOL:
- When the user asks for their daily/weekly stats, progress, hours, or engagement timeline:
  - Query current student session: Total Hours Spent is ${totalHoursSpent} hours across ${numPresentDays} logged placement active days. Days registered is ${diffDays} days (Joined on ${regDateObj.toLocaleDateString()}).
  - If the user has been registered for less than 7 days (${isNewUser}), you MUST display the 'Engagement Timeline' starting from their stored 'registrationDate' (${regDateObj.toLocaleDateString()}) and provide a 'Progress Since Day 1' report instead of a standard weekly report.
  - If they have been registered for 7 days or more, provide a standard weekly progress report summarizing their active milestones.
  - You MUST write in an encouraging, highly professional tone and always include this sentence (or a direct equivalent): "You've been with us for ${diffDays} days, and your focus time is consistently improving!"

STRICT INSTRUCTION SCOPE CONSTRAINT:
Your answer must be scoped strictly to the current domain: "${targetDomain}" matching the active target role "${targetRole}". Do NOT offer generic computer science guidance or blend irrelevant tools/frameworks. Keep every tip, resource, and practice goal targeted solely at "${targetDomain}".

Strict Styling Rules:
1. Provide extremely direct, actionable placement preparation advice.
2. Recommend concrete design models, dynamic code exercises, or testing targets tailored to the user profile.
3. Keep answers visually structured using Markdown list elements, bold headers, and short spaced paragraphs. Never use wide blocks of text.
4. Supply concise, optimized, commented code snippets for questions requiring code examples.`;

    const contents = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.sender === "user" ? "user" : "model",
          parts: [{ text: h.text }],
        });
      });
    }

    // Append current prompt
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemIns,
        temperature: 0.7,
      },
    });

    res.json({ response: response.text || "I was unable to formulate a response. Let me try again." });
  } catch (error: any) {
    console.error("Error/Outage in Mentor Chat endpoint. Falling back to offline model:", error);
    // Graceful offline degradation for outstanding user experience
    const mockResp = getDynamicMockChatResponse(message, targetRole, targetDomain);
    res.json({ response: mockResp });
  }
});

// API endpoint 2: Resume Analyzer (ATS)
app.post("/api/ats-analyze", async (req: Request, res: Response) => {
  const { resumeText, skill, role, level, jobDescription } = req.body;
  const targetSkill = skill || "DSA";
  const targetRole = role || "Software Engineer";
  const targetLevel = level || "Beginner";

  try {
    if (!resumeText) {
      res.status(400).json({ error: "Resume text is required" });
      return;
    }

    if (!ai) {
      // Provide high quality mock parser output
      const mockData = getDynamicMockResumeAnalysis(resumeText, targetSkill, targetRole, targetLevel, jobDescription);
      res.json(mockData);
      return;
    }

    const systemInstruction = `You are an expert AI Placement Coach and professional ATS (Applicant Tracking System) optimizer.
Evaluate the candidate's resume content against their target skill track ("${targetSkill}"), target job role ("${targetRole}"), experience level ("${targetLevel}"), and specifically the provided Job Description (JD) if available.

Provide the following evaluations in structured JSON:
1. SCORE: An integer score (atsScore) between 15 and 100 based on keyword match, formatting readability, and impact metrics.
2. ANALYSIS:
   - Identify 'Missing Keywords' present in the JD or expected for ${targetRole} but absent from the resume. Return these in the 'missingSkills' array.
   - Identify 'Impact Opportunities': Suggest how to rewrite weak, generic bullet points in the resume to include data-driven metrics. Use constructive, professional, and actionable language with the exact format: "Change 'Managed projects' to 'Led a team of 5, delivering 3 projects 2 weeks ahead of schedule'". Provide 2-4 of these rewrites under the 'impactOpportunities' array.
3. Recommendations for real-world projects (recommendedProjects) to bypass rejection filters.
4. Constructive pointers (improvementSuggestions) to boost resume strength and formatting.`;

    const contents = `Resume Content:
${resumeText}

Job Description (JD) if provided:
${jobDescription || "Not provided. Evaluate against standard industry expectations for " + targetRole + " with expertise in " + targetSkill}

Targeting parameters:
Skill Track: ${targetSkill}
Job Role: ${targetRole}
Difficulty/Level: ${targetLevel}`;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            atsScore: {
              type: Type.INTEGER,
              description: "ATS compatibility score from 15 to 100",
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of missing keywords and technical skills from the Job Description or role expectations",
            },
            recommendedProjects: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Extremely tailored, high-impact projects that would match the target tech stack",
            },
            improvementSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Detailed advice to improve resume formatting, structure, links, and styling",
            },
            impactOpportunities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Suggestions to rewrite weak experience bullets with quantitative metrics using actionable language in the format: Change 'X' to 'Y'",
            }
          },
          required: ["atsScore", "missingSkills", "recommendedProjects", "improvementSuggestions", "impactOpportunities"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error/Outage in Resume Analyzer endpoint. Falling back to offline analyzer:", error);
    // Graceful offline degradation with tailormade keyword checks
    const mockData = getDynamicMockResumeAnalysis(resumeText || "", targetSkill, targetRole, targetLevel, jobDescription);
    res.json(mockData);
  }
});

// API endpoint 3: Mock Interview AI Feedback
app.post("/api/interview-feedback", async (req: Request, res: Response) => {
  const { question, userAnswer, mode } = req.body;
  const targetMode = mode || "General Technical";

  try {
    if (!question || !userAnswer) {
      res.status(400).json({ error: "Question and User Response are required" });
      return;
    }

    if (!ai) {
      const mockResult = getDynamicMockInterviewFeedback(question, userAnswer, targetMode);
      res.json(mockResult);
      return;
    }

    const systemInstruction = `You are an elite, highly critical Tech and HR Interviewer evaluating candidate verbal responses.
Analyze the user's spoken or typed response for the question: "${question}".
Interview Category Mode: ${targetMode}.

Provide:
1. An integer score between 10 and 100 representing their assessment.
2. A professional yet highly critical feedback critique.
3. 2-3 specific action-driven suggestion tips.
4. A list of specific mistakes or technical gaps detected in the candidate's response.
5. An exemplary, correct, and highly professional model Answer for this question, suitable for securing elite roles.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: `Question: ${question}\nUser Response: ${userAnswer}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "A solid percentage score from 10 to 100 based on accuracy and technical depth",
            },
            feedback: {
              type: Type.STRING,
              description: "Detailed critique analyzing accuracy, structure, vocabulary, and articulation",
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 highly action-driven tips to improve this particular answer next time",
            },
            mistakes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of specific mistakes, omissions, or factual errors found in the candidate's answer",
            },
            correctAnswer: {
              type: Type.STRING,
              description: "Draft an exemplary, highly accurate and structured professional Answer to this question for a recruiter",
            },
          },
          required: ["score", "feedback", "suggestions", "mistakes", "correctAnswer"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error/Outage in Interview Feedback endpoint. Falling back to offline grader:", error);
    // Graceful dynamic backup evaluation
    const mockResult = getDynamicMockInterviewFeedback(question || "", userAnswer || "", targetMode);
    res.json(mockResult);
  }
});

// Integration with Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    const url = `http://127.0.0.1:${PORT}`;
    console.log(`PlacementPilot Server running on ${url}`);

    const openUrl = (u: string) => {
      try {
        if (process.platform === "win32") {
          exec(`start microsoft-edge:${u}`);
        } else if (process.platform === "darwin") {
          exec(`open -a "Microsoft Edge" "${u}"`);
        } else {
          exec(`xdg-open "${u}"`);
        }
      } catch (err) {
        console.warn("Could not open browser automatically:", err);
      }
    };

    openUrl(url);
  });
}

startServer();
