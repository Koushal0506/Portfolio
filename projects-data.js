window.PORTFOLIO_PROJECTS = [
  {
    slug: "college-event-management",
    arenaLabel: "ARENA 01 // WEB & BACKEND",
    title: "College Event Management System",
    subtitle: "EventHub — Student, College & Admin Portals",
    featured: true,
    previewType: "iframe",
    liveUrl: "https://koushal0506.github.io/College_Event_management/frontend/",
    githubUrl: "https://github.com/Koushal0506/College_Event_management",
    description:
      "A centralized college event management platform featuring dedicated student, college, and admin dashboards backed by a secure Spring Boot REST API.",
    features: [
      "Built student, college and admin dashboards for event discovery, registration and centralized event administration.",
      "Created a secure REST backend using Spring Security, JWT authentication, MongoDB and role-based workflows."
    ],
    techStack: ["HTML", "Tailwind CSS", "Java 17", "Spring Boot", "MongoDB", "JWT"]
  },
  {
    slug: "sentinel-eye",
    arenaLabel: "ARENA 02 // FULL-STACK & AI",
    title: "Sentinel Eye",
    subtitle: "AI-Assisted Satellite Land Change Investigation",
    featured: true,
    previewType: "iframe",
    liveUrl: "https://sentinel-eye-git-main-koushal0506s-projects.vercel.app/",
    githubUrl: "https://github.com/koushal0506/Sentinel-Eye",
    description:
      "An AI-assisted satellite land-change investigation platform enabling geo-tagged citizen complaints, satellite comparison, and officer verification workflows.",
    features: [
      "Developed citizen and officer dashboards for geo-tagged complaints, historical-versus-current satellite comparison and AI-generated investigation reports.",
      "Implemented coordinate capture, evidence upload, unique case IDs, status tracking, role-based access and municipal-permission verification workflow."
    ],
    techStack: ["JavaScript", "Node.js", "Express.js", "Leaflet", "Gemini API", "MySQL/Supabase"]
  },
  {
    slug: "gesture-strings",
    arenaLabel: "ARENA 03 // ARDUINO & SENSORS",
    title: "Gesture Strings – Air Guitar",
    subtitle: "Motion-Controlled IoT Musical Prototype",
    featured: true,
    previewType: "image",
    imageUrl: "assets/gesture-strings-hardware.jpg",
    imageAlt:
      "Gesture Strings IoT hardware setup featuring an electric guitar, Arduino board, MPU6050 (GY-521) gyroscope and accelerometer sensor, and jumper wires",
    imageTag: "IoT HARDWARE PROTOTYPE",
    liveUrl: "",
    githubUrl: "https://github.com/Koushal0506/Gesture_Strings",
    description:
      "An Arduino-based wearable air guitar prototype using an MPU6050 (GY-521) motion sensor to translate real-time wrist tilt and orientation into musical interaction.",
    features: [
      "Created an IoT prototype that detects wrist tilt, orientation and movement in real time to produce guitar-like musical interaction.",
      "Integrated wearable motion sensing (Arduino, MPU6050 / GY-521 sensor, and jumper wires) with microcontroller data processing for hardware-software communication."
    ],
    techStack: ["Arduino", "MPU6050 / GY-521", "Jumper Wires", "Sensor Integration"]
  },
  {
    slug: "researchmate",
    arenaLabel: "ARENA 04 // MULTI-AGENT AI",
    title: "ResearchMate",
    subtitle: "Multi-Agent AI Research Assistant",
    featured: false,
    previewType: "pipeline",
    liveUrl: "https://researchmate-koushal0506s-projects.vercel.app/",
    githubUrl: "https://github.com/Koushal0506/researchmate",
    description:
      "A full-stack Flask application coordinating five specialized AI agents with LangGraph, Google Gemini, and Tavily Search to conduct web-backed research, verify claims, and generate downloadable PDF reports.",
    features: [
      "Full-stack Flask application coordinating five specialized AI agents with LangGraph, Google Gemini, and Tavily Search for web-backed research and claim verification.",
      "Includes streaming NDJSON API endpoints, MongoDB Atlas persistence, and downloadable multi-section PDF report generation via ReportLab."
    ],
    techStack: ["Python", "Flask", "LangGraph", "Gemini API", "Tavily", "MongoDB", "ReportLab"],
    pipelineNodes: [
      { num: "01", name: "Research", sub: "Tavily Search" },
      { num: "02", name: "Analysis", sub: "Gemini API" },
      { num: "03", name: "Verify", sub: "Fact Check" },
      { num: "04", name: "Summary", sub: "Executive Brief" },
      { num: "05", name: "Report", sub: "ReportLab PDF" }
    ]
  }
];
