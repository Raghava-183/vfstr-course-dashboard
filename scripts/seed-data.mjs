export const SUBJECT = {
  slug: "agentic-tools",
  name: "Agentic Tools",
  code: "AT",
  tagline: "Quick reference & demonstration hub for faculty and students",
  accent: "#1d4ed8",
  sortOrder: 1,
};

export const UNITS = [
  {
    number: 1,
    title: "AI Writing, Research and Communication",
    primaryTools: ["ChatGPT", "Gemini"],
    additionalTools: ["Claude", "NotebookLM", "Perplexity", "Notion AI", "Shortwave", "Otter.ai"],
    objective:
      "Enable students to draft professional communications, conduct cited academic research, synthesize uploaded source documents, manage collaborative knowledge bases, and automate email and meeting workflows.",
    assignment:
      "Prepare a two-page report on 'Applications of AI in Education' using ChatGPT, Gemini and Claude. Gather at least four verified citations via Perplexity, synthesize a reference PDF using NotebookLM, and submit the prompts, outputs and a comparative reflection.",
    application: "Writing, summarization, communication and prompt engineering",
    topics: [
      { label: "Purpose, features and real-world applications of AI writing assistants", tool: "ChatGPT / Gemini" },
      { label: "Professional email generation — prompt, review structure and tone, refine", tool: "ChatGPT" },
      { label: "Repeating the same task in Gemini and comparing formatting and vocabulary", tool: "Gemini" },
      { label: "Summarization: condensing a 300-word passage into a 100-word executive summary", tool: "ChatGPT / Gemini" },
      { label: "Prompt engineering — vague prompt vs structured prompt with audience, format and examples", tool: "Both" },
      { label: "Source-grounded research: Briefing Doc, Audio Overview and inline citations", tool: "NotebookLM" },
      { label: "Live cited literature search and Focus modes", tool: "Perplexity" },
      { label: "Long-context rewriting of a policy draft", tool: "Claude" },
      { label: "Workspace notes and action-item extraction", tool: "Notion AI" },
      { label: "AI inbox triage and email thread summarization", tool: "Shortwave" },
      { label: "Lecture transcription with speaker diarization and takeaways", tool: "Otter.ai" },
    ],
    activities: [
      {
        title: "Activity 1 — Professional Email Generation",
        tools: "Primary Tools: ChatGPT & Gemini",
        steps: [
          "Open ChatGPT and enter the sample prompt below to generate a formal request email.",
          "Review the structure, salutation and tone; refine the prompt to add constraints such as a word limit and formal academic tone.",
          "Repeat the exact exercise in Gemini and compare formatting, conciseness and vocabulary.",
        ],
        prompt:
          "Write a professional email to the Head of the Department requesting permission to organize a one-day workshop on Artificial Intelligence. Include the purpose, proposed date, expected participants, and required arrangements.",
      },
      {
        title: "Activity 2 — Summarization & Prompt Engineering",
        tools: "Primary Tools",
        steps: [
          "Provide students with a 300-word technical passage on Artificial Intelligence.",
          "Have them generate a 100-word executive summary in ChatGPT and in Gemini.",
          "Compare a vague prompt ('Explain AI') against a structured prompt specifying audience, format and examples.",
        ],
      },
      {
        title: "Activity 3 — Specialized Research, Knowledge & Communication Tools",
        tools: "Additional Tools: Claude, NotebookLM, Perplexity, Notion AI, Shortwave, Otter.ai",
        steps: [
          "Source-grounded research (NotebookLM): upload two academic PDFs on AI ethics, generate a Briefing Doc and Audio Overview, and ask source-grounded questions with inline citations.",
          "Cited search and long-form drafting (Perplexity & Claude): run a real-time literature query in Perplexity to inspect live web citations, then paste a long policy draft into Claude to test nuanced long-context rewriting.",
          "Workspace, inbox and meeting productivity (Notion AI, Shortwave & Otter.ai): organize workshop notes in Notion AI with auto-extracted action items, demonstrate AI email thread summarization and triage in Shortwave, and show automated lecture transcription with action-item extraction in Otter.ai.",
        ],
      },
    ],
    comparison: {
      toolA: "ChatGPT",
      toolB: "Gemini",
      rows: [
        ["Content Generation", "Generates essays, reports, articles and notices with strong creative and structural flexibility.", "Generates structured essays, reports and academic content aligned with user instructions."],
        ["Email & Document Prep", "Drafts polished emails, letters, resumes and meeting minutes with customizable tone.", "Drafts professional emails and structured documents with seamless Google Workspace export."],
        ["Prompt Refinement", "Supports iterative multi-turn conversational refinement and custom instructions.", "Supports multi-turn follow-ups and quick response length/tone adjustments."],
        ["Summarization & Translation", "Condenses lengthy text into bulleted key points and translates across major languages.", "Summarizes documents accurately and translates across supported global and Indian languages."],
        ["Grammar & Clarity", "Corrects grammar, restructures complex sentences and adapts readability levels.", "Improves grammar, spelling, sentence flow and overall document clarity."],
        ["File & Image Analysis", "Analyzes uploaded PDFs, spreadsheets and images to extract insights and answer queries.", "Analyzes uploaded documents, images and multimodal inputs with detailed explanations."],
        ["Coding & Data Support", "Generates code snippets and performs Python-backed dataset analysis and charting.", "Generates and explains code across languages and assists with structured data interpretation."],
        ["Research & Learning", "Explains academic concepts, builds quizzes and assists with structured literature exploration.", "Explains academic concepts and supports real-time research via Google Search grounding."],
      ],
    },
    matrix: [
      ["Claude", "Long-Context LLM & Writing Assistant", "Nuanced academic writing, large document synthesis (200K+ context window), structured Artifacts creation and low-hallucination analytical reasoning."],
      ["NotebookLM", "Source-Grounded AI Research Assistant", "Answers strictly from uploaded PDFs, docs and links with clickable inline citations; generates Study Guides, FAQs, Briefing Docs and Audio Overviews."],
      ["Perplexity", "AI Answer Engine & Cited Search", "Combines conversational AI with live web search, returning verifiable numbered citations and Focus modes (Academic, Writing)."],
      ["Notion AI", "AI Knowledge Base & Note Workspace", "Generates meeting notes, summarizes project wikis, auto-fills database properties and extracts action items inside collaborative workspaces."],
      ["Shortwave", "AI-Powered Email Client", "Automates inbox triage, bundles related threads, summarizes long chains and drafts context-aware replies from past communication history."],
      ["Otter.ai", "AI Meeting Transcription & Notes", "Records live lectures or virtual meetings, generates real-time speaker-diarized transcripts, extracts takeaways and assigns follow-up action items."],
    ],
  },
  {
    number: 2,
    title: "AI-Based Presentation and Multimedia Creation",
    primaryTools: ["Canva", "Gamma"],
    additionalTools: ["InVideoAI", "PixVerse AI"],
    objective:
      "Enable students to design visual posters, generate structured slide decks from prompts, and produce AI-driven text-to-video and image-to-video multimedia assets.",
    assignment:
      "Create a technical workshop poster in Canva, a 5-slide deck in Gamma, and a 45-second promotional teaser video using InVideoAI or PixVerse AI. Evaluate visual hierarchy, readability and media coherence.",
    application: "Presentation preparation, poster design and visual content generation",
    topics: [
      { label: "Selecting an academic workshop poster template", tool: "Canva" },
      { label: "Inserting event details — title, date, venue", tool: "Canva" },
      { label: "AI Magic Media graphics, typography and colour palettes", tool: "Canva" },
      { label: "Exporting print-ready PDF and PNG", tool: "Canva" },
      { label: "Create New → Generate: prompt to a 5-slide deck", tool: "Gamma" },
      { label: "Reviewing outline cards and applying a cohesive visual theme", tool: "Gamma" },
      { label: "Refining layouts and exporting to PDF / PPTX", tool: "Gamma" },
      { label: "Script-to-video explainer with voiceover and subtitles", tool: "InVideoAI" },
      { label: "Text-to-video and image-to-video animated clips", tool: "PixVerse AI" },
      { label: "Canva vs Gamma — manual design against AI deck generation", tool: "Comparison" },
    ],
    activities: [
      {
        title: "Activity 1 — Event Poster Creation",
        tools: "Primary Tool: Canva",
        steps: [
          "Open Canva and select an academic workshop poster template.",
          "Insert event details — title, date and venue.",
          "Apply AI Magic Media graphics and customize typography and colour palettes.",
          "Export as a print-ready PDF and PNG.",
        ],
      },
      {
        title: "Activity 2 — AI Presentation Generation",
        tools: "Primary Tool: Gamma",
        steps: [
          "Open Gamma and select 'Create New → Generate'.",
          "Enter the sample prompt below for a 5-slide deck.",
          "Review the generated outline cards and apply a cohesive visual theme.",
          "Refine layouts and export to PDF or PPTX.",
        ],
        prompt:
          "Create a five-slide presentation on Applications of Artificial Intelligence in Education. Include an introduction, major applications, benefits, challenges, and conclusion. Use simple language, relevant visuals, and a professional academic design.",
      },
      {
        title: "Activity 3 — AI Video & Animation Production",
        tools: "Additional Tools: InVideoAI & PixVerse AI",
        steps: [
          "Script-to-video explainer (InVideoAI): enter a prompt such as 'Create a 60-second explainer video on How Generative AI Works for college students', review the auto-generated script, voiceover, stock footage and subtitles, then edit scenes via text commands.",
          "Text/image-to-video generation (PixVerse AI): upload a static poster graphic or enter a descriptive text prompt to generate a short animated clip suitable for embedding into a Gamma presentation.",
        ],
      },
    ],
    comparison: {
      toolA: "Canva",
      toolB: "Gamma",
      rows: [
        ["Presentation Creation", "Template-driven canvas requiring manual arrangement of slides, text boxes and graphics.", "Automatically generates full, multi-card presentations from a single topic prompt or outline."],
        ["AI Content Generation", "Magic Write assists with headlines, body copy and text rewriting inside designs.", "Generates complete slide outlines, headings, bullet points and speaker-ready text automatically."],
        ["Template & Layout Design", "Massive library of templates for posters, flyers, social media, brochures and slides.", "Fluid, responsive card layouts that auto-adjust spacing and visual structure when edited."],
        ["AI Image & Graphics", "Built-in Magic Media generates custom images, icons and illustrations on the canvas.", "Automatically selects or generates context-relevant AI visuals matched to each slide's theme."],
        ["Charts & Infographics", "Extensive drag-and-drop charts, timelines, mind maps and custom infographic elements.", "Converts bullet lists into clean visual diagrams, comparison grids and structured cards."],
        ["Animation & Video", "Supports slide transitions, element animations, timeline video editing and audio tracks.", "Supports interactive web-style card transitions and embedded videos (not a standalone video editor)."],
        ["Editing & Customization", "Granular pixel-level control over fonts, colors, layers, transparency and alignment.", "Fast theme-level customization; prioritizes speed and clean formatting over pixel-level nudging."],
        ["Collaboration & Export", "Real-time multi-user editing; exports to PDF, PNG, JPG, MP4 and PPTX.", "Real-time link sharing, analytics and export to PDF, Google Slides and PowerPoint."],
      ],
    },
    matrix: [
      ["InVideoAI", "AI Script-to-Video Generator", "Generates complete videos from a text prompt — scriptwriting, AI voiceover narration, scene selection, background music and editable subtitles."],
      ["PixVerse AI", "Text-to-Video & Image-to-Video AI", "Transforms text prompts or static images into high-definition animated video clips with camera motion controls, ideal for visual hooks and multimedia demos."],
    ],
  },
  {
    number: 3,
    title: "AI-Based Spreadsheet Analysis and Data Visualization",
    primaryTools: ["Google Sheets", "Rows AI"],
    additionalTools: ["SheetAI", "Looker Studio", "Power BI"],
    objective:
      "Enable students to perform spreadsheet calculations, execute AI-powered in-cell formulas, clean raw datasets, and build interactive business intelligence dashboards.",
    assignment:
      "Build a 10-student marksheet in Google Sheets using both standard formulas and SheetAI remarks, analyze it in Rows AI, and publish an interactive dashboard in Looker Studio or Power BI. Verify all AI calculations manually.",
    application: "Spreadsheet calculations, data analysis and visualization",
    topics: [
      { label: "Rows, columns, cells and spreadsheet structure", tool: "Google Sheets" },
      { label: "Total and average marks — =SUM(B2:D2) and =AVERAGE(B2:D2)", tool: "Google Sheets" },
      { label: "Conditional pass/fail logic — =IF(MIN(B2:D2)>=40,\"Pass\",\"Fail\")", tool: "Google Sheets" },
      { label: "Native bar and column charts for student performance", tool: "Google Sheets" },
      { label: "Importing the marksheet and running natural-language AI Analyst queries", tool: "Rows AI" },
      { label: "Flagging students below 40 and identifying the top performer", tool: "Rows AI" },
      { label: "In-cell AI formulas — =SHEETAI, =SHEETAI_LIST, =SHEETAI_EXTRACT", tool: "SheetAI" },
      { label: "Live shareable web dashboard with scorecards and filters", tool: "Looker Studio" },
      { label: "Power Query cleaning, DAX measures and Q&A / Copilot insights", tool: "Power BI" },
    ],
    activities: [
      {
        title: "Activity 1 — Structured Marksheet & Conditional Formulas",
        tools: "Primary Tool: Google Sheets",
        steps: [
          "Create a student marksheet using the sample dataset below.",
          "Demonstrate standard formulas and conditional pass/fail logic.",
          "Build native bar and column charts showing student performance.",
        ],
        table: {
          head: ["Student", "Sub 1", "Sub 2", "Sub 3", "Total (=SUM)", "Average (=AVERAGE)", "Result (=IF(MIN>=40))"],
          body: [
            ["Ravi", "85", "78", "90", "253", "84.33", "Pass"],
            ["Sita", "92", "88", "95", "275", "91.67", "Pass"],
            ["Kumar", "70", "75", "80", "225", "75.00", "Pass"],
            ["Priya", "80", "85", "88", "253", "84.33", "Pass"],
            ["Arun", "35", "65", "72", "172", "57.33", "Fail"],
          ],
        },
      },
      {
        title: "Activity 2 — Natural-Language Spreadsheet Analysis",
        tools: "Primary Tool: Rows AI",
        steps: [
          "Import the same marksheet into Rows AI.",
          "Use natural-language AI Analyst queries to compute totals and averages.",
          "Flag students scoring below 40 in any subject and auto-generate summary charts.",
          "Compare the results against the Google Sheets calculations.",
        ],
        prompt:
          "Analyze this student marks dataset. Calculate total and average marks, identify students who scored below 40 in any subject, determine the highest-performing student, and prepare a summary of overall student performance.",
      },
      {
        title: "Activity 3 — AI Spreadsheet Extensions & BI Visualization",
        tools: "Additional Tools: SheetAI, Looker Studio & Power BI",
        steps: [
          "In-cell AI formulas (SheetAI): demonstrate custom AI functions inside Google Sheets, for example =SHEETAI(\"Generate a 1-sentence performance remark for \" & A2 & \" who scored \" & G2), to automate bulk text categorization and feedback.",
          "Cloud web dashboards (Looker Studio): connect the Google Sheet directly to Looker Studio to build a live, shareable dashboard with subject-wise scorecards, pass/fail pie charts and interactive student filters.",
          "Enterprise BI and AI Q&A (Power BI): import the dataset into Power BI Desktop, demonstrate Power Query data cleaning, build DAX measures and use the Q&A visual / Copilot insights to query performance trends.",
        ],
      },
    ],
    comparison: {
      toolA: "Google Sheets",
      toolB: "Rows AI",
      rows: [
        ["Data Entry & Formatting", "Traditional grid interface for structured tabular data entry, cell styling and validation.", "Modern spreadsheet tables with built-in API data connectors and structured grid formatting."],
        ["Math & Logical Functions", "Comprehensive library of standard functions (SUM, AVERAGE, MIN, MAX, COUNT, IF, XLOOKUP).", "Supports standard spreadsheet formulas alongside native AI-driven analytical functions."],
        ["Formula Generation", "Manual formula entry supported by autocomplete and Gemini formula suggestions.", "Translates plain-English prompts directly into working formulas and calculated columns."],
        ["Sorting & Filtering", "Multi-column sorting, filter views and slicer controls for interactive record inspection.", "Quick filtering, sorting and AI-guided segmentation of records."],
        ["Charts & Visualization", "Built-in bar, line, pie, scatter and combo charts embedded directly on the sheet.", "Generates clean visual charts and executive summary cards automatically from queries."],
        ["Summarization & Pivots", "Robust Pivot Tables for multi-dimensional aggregation and cross-tabulation.", "AI Analyst automatically groups, aggregates and summarizes key statistical takeaways."],
        ["AI-Based Data Analysis", "Provides formula help and summary insights via the Gemini side panel.", "Dedicated AI Analyst chat that interrogates datasets, detects anomalies and writes reports."],
        ["Data Cleaning & Reporting", "Built-in duplicate removal, trim whitespace, split text-to-columns and PDF/XLSX export.", "AI-assisted text classification, data enrichment and shareable live web-app reporting."],
      ],
    },
    matrix: [
      ["SheetAI", "AI Spreadsheet Add-on", "Adds custom AI formulas (=SHEETAI, =SHEETAI_LIST, =SHEETAI_EXTRACT) inside Google Sheets for bulk text generation, sentiment tagging and data cleaning."],
      ["Looker Studio", "Cloud BI & Interactive Dashboarding", "Connects natively to Google Sheets and databases to create interactive, filterable web dashboards and automated visual reports with zero coding."],
      ["Power BI", "Enterprise Business Intelligence", "Provides Power Query ETL preparation, relational data modeling, DAX calculations, interactive visuals and natural-language Q&A exploration."],
    ],
  },
  {
    number: 4,
    title: "AI-Assisted Programming and Software Development",
    primaryTools: ["GitHub Copilot", "Cursor"],
    additionalTools: ["Replit", "CodeRabbit"],
    objective:
      "Enable students to generate, debug, refactor, test, deploy and review software applications using AI coding assistants, cloud IDEs and automated AI code reviewers.",
    assignment:
      "Generate a recursive factorial or Fibonacci program in GitHub Copilot, build a multi-file registration app in Cursor (or Replit), run an automated review via CodeRabbit (or a manual audit checklist), and submit source code, test logs and review findings.",
    application: "Program generation, debugging and software development",
    topics: [
      { label: "Installing VS Code and configuring the GitHub Copilot extension", tool: "GitHub Copilot" },
      { label: "Comment-driven C program generation with recursion", tool: "GitHub Copilot" },
      { label: "Explaining generated statements and program logic", tool: "GitHub Copilot" },
      { label: "Compiling with GCC and testing edge cases (0, 5, -3)", tool: "GitHub Copilot" },
      { label: "Composer / Agent mode — multi-file student registration webpage", tool: "Cursor" },
      { label: "Introducing a validation bug and resolving it with inline debug fixes", tool: "Cursor" },
      { label: "Cloud IDE, Replit Agent scaffolding and live preview URL", tool: "Replit" },
      { label: "Automated pull-request review, security warnings and refactor suggestions", tool: "CodeRabbit" },
      { label: "Why AI-generated code must be reviewed before use", tool: "Verification" },
    ],
    activities: [
      {
        title: "Activity 1 — C Program Generation & Verification",
        tools: "Primary Tool: GitHub Copilot",
        steps: [
          "Open VS Code with GitHub Copilot enabled and create factorial.c.",
          "Enter the sample prompt below as a comment or chat instruction.",
          "Inspect the recursive logic and input validation.",
          "Compile with GCC and test edge cases (0, 5, -3).",
        ],
        prompt:
          "Write a C program to calculate the factorial of a non-negative integer using recursion. Explain each statement, handle invalid negative inputs, and provide sample input and output.",
      },
      {
        title: "Activity 2 — Multi-File Web App & Debugging",
        tools: "Primary Tool: Cursor",
        steps: [
          "Open Cursor and create a project folder.",
          "Use Composer / Agent mode to generate a multi-file Student Registration Webpage (index.html, styles.css, script.js).",
          "Deliberately introduce a form-validation bug.",
          "Use Cursor's inline debug fix to resolve it, then test the application.",
        ],
      },
      {
        title: "Activity 3 — Cloud Development & Automated PR Review",
        tools: "Additional Tools: Replit & CodeRabbit",
        steps: [
          "Cloud IDE and instant deployment (Replit): launch a browser-based Python/HTML workspace, use Replit Agent to scaffold a student GPA calculator web app, run it live without a local compiler, and share a live preview URL.",
          "Automated AI code review (CodeRabbit): push the student registration code to a GitHub repository and open a Pull Request to demonstrate line-by-line reviews, security warnings and refactoring suggestions.",
        ],
      },
    ],
    comparison: {
      toolA: "GitHub Copilot",
      toolB: "Cursor",
      rows: [
        ["Code Generation", "Generates functions and blocks from natural-language comments or Copilot Chat prompts.", "Generates full functions, components and multi-file scaffolds inside an AI-native IDE."],
        ["Code Completion", "Real-time inline ghost-text autocomplete for single lines and code blocks.", "Multi-line 'Tab' prediction that anticipates cursor jumps and edits across surrounding lines."],
        ["Language Support", "Broad support across C, C++, Python, Java, JavaScript, HTML/CSS, SQL and more.", "Full support for all major languages with deep indexing of the entire project codebase."],
        ["Code Explanation", "Explains highlighted syntax, functions and algorithms via integrated IDE chat.", "Explains selected code with awareness of imported files, project structure and dependencies."],
        ["Debugging & Fixes", "Diagnoses compiler and runtime errors and suggests quick inline fixes.", "Reads terminal stack traces and applies targeted multi-line diffs to resolve bugs."],
        ["Code Refactoring", "Suggests readability improvements, docstrings and unit tests for active files.", "Refactors logic across multiple files simultaneously while maintaining consistent references."],
        ["Web & App Development", "Assists in writing frontend/backend components within VS Code or JetBrains IDEs.", "Excels at end-to-end web/app creation by generating and linking HTML, CSS, JS and API files."],
        ["Agentic Coding", "Copilot Agent mode executes multi-step edits and terminal tasks on supported plans.", "Built-in Composer/Agent mode plans tasks, edits multiple files and runs terminal commands."],
      ],
    },
    matrix: [
      ["Replit", "Browser-Based Cloud IDE & AI Agent", "Eliminates local environment setup; provides instant cloud compilers, collaborative coding, Replit Agent app scaffolding and one-click web hosting."],
      ["CodeRabbit", "AI Pull-Request & Code Reviewer", "Integrates with GitHub/GitLab to automatically review commits and PRs, detect logic bugs or security flaws, generate sequence diagrams and suggest fixes."],
    ],
  },
  {
    number: 5,
    title: "AI-Based Workflow Automation and Agent Development",
    primaryTools: ["Zapier", "n8n"],
    additionalTools: ["Make", "Reclaim AI", "Flowise"],
    objective:
      "Enable students to design event-driven automations, configure conditional logic, optimize time and task scheduling, and build custom LLM-powered AI agents with memory and human-in-the-loop safeguards.",
    assignment:
      "Build a form-to-email automation in Zapier (or Make), develop an AI student-enquiry workflow in n8n (or a syllabus RAG agent in Flowise), and submit workflow diagrams, execution logs and a comparative evaluation.",
    application: "Workflow automation and application integration",
    topics: [
      { label: "Understanding triggers and actions in no-code automation", tool: "Zapier" },
      { label: "Google Form + Sheet setup and the 'New Form Response' trigger", tool: "Zapier" },
      { label: "Send Email action via Gmail and testing with sample data", tool: "Zapier" },
      { label: "Visual node-based workflow canvas", tool: "n8n" },
      { label: "Webhook/Form trigger → AI Agent node → Human approval gate → Action", tool: "n8n" },
      { label: "Human-in-the-loop verification before external communication", tool: "n8n" },
      { label: "Router modules and multi-branch filters (Academic vs Administrative)", tool: "Make" },
      { label: "AI calendar defense and dynamic task time-blocking", tool: "Reclaim AI" },
      { label: "Drag-and-drop RAG agent: Document Loader → Vector Store → Chat Model", tool: "Flowise" },
    ],
    activities: [
      {
        title: "Activity 1 — Trigger-Action Registration Automation",
        tools: "Primary Tool: Zapier",
        steps: [
          "Create a Google Form and a linked Google Sheet.",
          "Explain triggers and actions.",
          "Configure a Zap where a 'New Form Response' trigger formats the student's details.",
          "Configure a 'Send Email' action via Gmail and test the automation with sample data.",
        ],
      },
      {
        title: "Activity 2 — AI-Powered Student Enquiry Agent",
        tools: "Primary Tool: n8n",
        steps: [
          "Trigger node: a student submits an enquiry via Web Form or Webhook.",
          "AI Agent node: processes the query using an attached LLM, conversation memory and approved syllabus/FAQ context.",
          "Human-in-the-loop gate: pauses execution for faculty or admin verification before sending external communication.",
          "Action and logging: sends the approved email reply and logs the ticket status in Google Sheets or a database.",
        ],
      },
      {
        title: "Activity 3 — Scenario Routing, Scheduling & Agent Building",
        tools: "Additional Tools: Make, Reclaim AI & Flowise",
        steps: [
          "Visual multi-branch routing (Make): build a scenario using a Router module and filters to split incoming student queries into Academic and Administrative branches with data transformation.",
          "AI calendar and task scheduling (Reclaim AI): demonstrate automatic scheduling of study and project blocks around fixed class hours, focus-time defense and dynamic rescheduling.",
          "Visual RAG and agent builder (Flowise): connect a Document Loader (course syllabus PDF), Vector Store, Chat Model and Conversational Retrieval Agent to deploy a custom Q&A chatbot.",
        ],
      },
    ],
    comparison: {
      toolA: "Zapier",
      toolB: "n8n",
      rows: [
        ["Workflow Creation", "Linear, step-by-step guided builder ('Zaps') designed for rapid no-code setup.", "Visual, free-form node canvas supporting complex branching, loops and custom code."],
        ["Triggers & Actions", "Event-based triggers (Form, Email, Sheet) paired with sequential app actions.", "Webhook, Schedule, App and Chat triggers feeding modular processing nodes."],
        ["App Integrations", "7,000+ pre-built SaaS connectors with simple OAuth authentication.", "400+ native nodes plus universal HTTP Request / Webhook nodes for any REST API."],
        ["Form & Email Automation", "Ideal for quick form-to-email notifications and CRM/spreadsheet logging.", "Handles multi-step form ingestion, validation, database writes and templated emails."],
        ["Conditional Logic", "Supports Filters and multi-branch Paths on eligible subscription plans.", "Native IF, Switch, Merge and Loop Over Items nodes available in all workflows."],
        ["Data Transformation", "Built-in Formatter utilities for text, dates, numbers and basic lookup tables.", "Full JSON manipulation plus embedded JavaScript and Python code nodes."],
        ["AI & Agent Capabilities", "Zapier AI steps and Zapier Agents for no-code AI task execution.", "Dedicated AI Agent nodes with LangChain integration, memory, vector stores and tool calling."],
        ["Hosting & Monitoring", "Fully cloud-hosted SaaS with task history logs and auto-replay error handling.", "Available as cloud SaaS or self-hosted via Docker with granular node-level execution logs."],
      ],
    },
    matrix: [
      ["Make", "Visual Workflow & Scenario Automation", "Provides a visual drag-and-drop canvas with Routers, Iterators, Aggregators and error handlers to build multi-branch app integrations and API workflows."],
      ["Reclaim AI", "AI Calendar & Time-Blocking Assistant", "Automatically schedules tasks, habits and focus blocks on Google/Outlook calendars around existing meetings, adapting dynamically when schedules shift."],
      ["Flowise", "Open-Source Visual LLM & Agent Builder", "Low-code drag-and-drop UI built on LangChain for visually assembling RAG pipelines, document Q&A chatbots, tool-using AI agents and embeddable chat widgets."],
    ],
  },
];

export const METHODOLOGY = [
  { step: 1, title: "Introduce the Concept", body: "Explain the purpose of the primary and additional tools in the unit, their core features, real-world enterprise and academic applications, and where each tool fits in the workflow." },
  { step: 2, title: "Demonstrate the Primary Tools", body: "Faculty demonstrate the two primary tools using a projector or smart board, walking through prompts, interfaces and step-by-step execution." },
  { step: 3, title: "Hands-On Student Practice", body: "Students replicate the core activity individually on their systems to build foundational operational fluency." },
  { step: 4, title: "Compare Primary & Additional Tools", body: "Students perform parallel tasks across the primary tools and the unit's additional tools to evaluate output quality, specialization and ease of use." },
  { step: 5, title: "Evaluate, Verify & Improve", body: "Students audit AI outputs for factual accuracy, hallucinations, logic errors or security issues, refine their prompts and workflows, and submit documented results." },
];
