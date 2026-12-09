import { projectsAPI, skillsAPI, certificatesAPI } from "./api-client";
import type { Certificate, PersonalInfo, Project, Skill } from "./types";

export type PortfolioData = {
  personalInfo: PersonalInfo;
  projects: Project[];
  certificates: Certificate[];
  skills: Skill[];
};

const fallbackPersonalInfo: PersonalInfo = {
  _id: "fallback-personal-info",
  name: "KALYAN BARRI",
  role: "FULL STACK Developer",
  bio:
    "I’m a Full-Stack Developer passionate about building scalable applications, solving real-world problems, and creating intuitive digital experiences. I work across frontend and backend technologies, combining clean code, thoughtful design, and modern technologies to turn ideas into impactful products.",
  email: "kalyanbarri4@gmail.com",
  phone: "+91 6302348336",
  image: {
    asset: {
      url: "/images/kalyan 1.jpeg",
    },
  },
  socialLinks: {
    github: "https://github.com/barrikalyan",
    linkedin: "https://linkedin.com/in/kalyan-barri",
    instagram: "https://instagram.com/kalyan__klm/",
  },
};

const fallbackProjects: Project[] = [
  {
    _id: "project-1",
    title: "RELIC RUSH",
    description:
      "A modern full-stack gaming platform built with the MERN stack, featuring immersive gameplay mechanics, responsive UI design, and smooth user interactions. Developed with TypeScript and Tailwind CSS to deliver high performance, scalability, and an engaging user experience across devices.",
    technologies: [
      "MongoDB",
      "Express.js",
      "React",
      "Node.js",
      "TypeScript",
      "Tailwind CSS",
    ],
    githubUrl: "https://github.com/Tejaraomutte/Relic-Rush.git",
    liveUrl: "https://relic-rush.vercel.app",
    featured: true,
    image: {
      asset: {
        url: "/images/relic.png",
      },
    },
  },
  {
    _id: "project-2",
    title: "QUANTUM BLOCH SIMULATOR",
    description:
      "An interactive quantum computing simulator designed to visualize qubit states and Bloch Sphere transformations in real time. Built using Python, Flask, Qiskit, and Aer Simulator to simplify complex quantum computing concepts through dynamic simulations and intuitive visual representation.",
    technologies: [
      "Python",
      "Flask",
      "Qiskit",
      "Aer Simulator",
      "Quantum Computing",
      "HTML",
      "CSS",
      "JavaScript",
    ],
    githubUrl: "https://github.com/barrikalyan/Quantum-bloch-simulator.git",
    liveUrl: "https://Quantum-bloch-simulator.onrender.com/",
    featured: false,
    image: {
      asset: {
        url: "/images/quantum.png",
      },
    },
  },
  {
    _id: "e1ob0zrjz",
    title: "Employee Salary Prediction",
    description:
      "Developed an AI/ML-based web application that predicts whether an employee’s salary exceeds a certain income threshold based on demographic and professional details. The system uses machine learning algorithms trained on the Adult Census Income dataset to analyze factors such as education, occupation, working hours, marital status, and experience.",
    technologies: [
      "Python",
      "Machine Learning",
      "Streamlit",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "Matplotlib",
    ],
    githubUrl: "https://github.com/kalyan-kim/employee_salary_prediction/",
    liveUrl: "https://employeesalarypredictionbykalyan.streamlit.app/",
    featured: false,
    image: {
      asset: {
        url: "/images/employee-salary-prediction.png",
      },
    },
  },
  {
    _id: "axzw0e0n8",
    title: "ATS Resume  Analyzer and AI interview",
    description:
      "Developed an AI-powered Applicant Tracking System (ATS) that analyzes resumes against job descriptions to evaluate candidate suitability. The system leverages Natural Language Processing (NLP) and Large Language Models (LLMs) to extract skills, calculate match scores, identify missing keywords, and provide actionable feedback to improve resume performance. Designed an intuitive web interface for resume uploads, job description input, and detailed candidate evaluation reports.",
    technologies: [
      "React.js",
      "Vite",
      "Python",
      "FastAPI",
      "Google Gemini API",
      "LangChain",
      "NLP",
      "Machine Learning",
      "PyPDF2",
      "PDFPlumber",
      "Pandas",
      "Scikit-learn",
      "TF-IDF",
      "Cosine Similarity",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "JavaScript",
      "Git",
      "GitHub",
      "Railway",
    ],
    githubUrl: "https://github.com/Dummu-Harika/ATS-Resume-Analyzer.git",
    liveUrl: "",
    featured: true,
    image: {
      asset: {
        url: "/images/ats-resume-analyzer.png",
      },
    },
  },
  {
    _id: "8xfhopm2c",
    title: "RAG Document AI Assistant",
    description:
      "Developed an intelligent Retrieval-Augmented Generation (RAG) based AI assistant that enables users to upload and interact with multiple documents through natural language conversations. The system extracts, indexes, and retrieves relevant information from PDFs and documents using vector embeddings and semantic search, generating accurate context-aware responses with Large Language Models (LLMs). Implemented a user-friendly interface for document management, real-time querying, and conversational AI-powered knowledge retrieval.",
    technologies: [
      "Python",
      "Streamlit",
      "LangChain",
      "Google Gemini API",
      "FAISS",
      "Vector Database",
      "RAG",
      "NLP",
      "Generative AI",
      "HuggingFace Embeddings",
      "PyPDF2",
      "PDF Processing",
      "Semantic Search",
      "Prompt Engineering",
      "Machine Learning",
      "Git",
      "GitHub",
      "Streamlit Cloud",
    ],
    githubUrl: "https://github.com/kalyan-kim/PaperTrail-AI.git",
    liveUrl: "https://papertrail-ai.streamlit.app/",
    featured: true,
    image: {
      asset: {
        url: "/images/rag-document-ai-assistant.png",
      },
    },
  },
];

const fallbackCertificates: Certificate[] = [
  {
    _id: "certificate-1",
    title: "ARTIFICIAL INTELLIGENCE FUNDAMENTALS",
    issuer: "IBM",
    date: "2025",
    certificateUrl: "/certificates/ai fundamentals.jpeg",
    image: {
      asset: {
        url: "/certificates/ai fundamentals.jpeg",
      },
    },
  },
  {
    _id: "certificate-3",
    title: "Ethical Hacking",
    issuer: "Infosys Springboard",
    date: "2025",
    certificateUrl: "/certificates/ethical hacking.jpeg",
    image: {
      asset: {
        url: "/certificates/ethical hacking.jpeg",
      },
    },
  },
   {
    _id: "certificate-3",
    title: "Cyber Security Fundamentals",
    issuer: "Coursera ",
    date: "2025",
    certificateUrl: "/certificates/cyberfundamentals.jpeg",
    image: {
      asset: {
        url: "/certificates/cyberfundamentals.jpeg",
      },
    },
  },
 
  {
    _id: "certificate-4",
    title: "Python for Data Science",
    issuer: "IBM",
    date: "2024",
    certificateUrl: "/certificates/datascience.jpeg",
    image: {
      asset: {
        url: "/certificates/datascience.jpeg",
      },
    },
  },
];

const fallbackSkills: Skill[] = [
  { _id: "skill-1", category: "Frontend", name: "HTML", proficiency: 95 },
  { _id: "skill-2", category: "Frontend", name: "CSS", proficiency: 90 },
  { _id: "skill-3", category: "Frontend", name: "JavaScript", proficiency: 92 },
  { _id: "skill-4", category: "Frontend", name: "React", proficiency: 95 },
  { _id: "skill-5", category: "Frontend", name: "Tailwind CSS", proficiency: 95 },
  { _id: "skill-6", category: "Backend", name: "Python", proficiency: 88 },
  { _id: "skill-7", category: "Backend", name: "Java", proficiency: 85 },
  { _id: "skill-8", category: "Backend", name: "C", proficiency: 80 },
  { _id: "skill-9", category: "Backend", name: "C++", proficiency: 85 },
  { _id: "skill-10", category: "Backend", name: "Node.js", proficiency: 88 },
  { _id: "skill-11", category: "Backend", name: "Express.js", proficiency: 85 },
  { _id: "skill-12", category: "Backend", name: "Django/Flask", proficiency: 80 },
  { _id: "skill-13", category: "Backend", name: "API/REST", proficiency: 90 },
  { _id: "skill-14", category: "Database", name: "MongoDB", proficiency: 85 },
  { _id: "skill-15", category: "Database", name: "MySQL", proficiency: 82 },
  { _id: "skill-16", category: "AI/ML", name: "Prompt Engineering", proficiency: 89 },
  { _id: "skill-17", category: "AI/ML", name: "n8n workflow automation", proficiency: 86 },
  { _id: "skill-18", category: "Tools", name: "Git", proficiency: 93 },
  { _id: "o6f8hpq1d", category: "Tools", name: "Docker", proficiency: 75 },
  { _id: "ucmwwq8n8", category: "Database", name: "Postgresql", proficiency: 81 },
];

export async function getPortfolioData(
  options: { fallbackOnError?: boolean } = {},
): Promise<PortfolioData> {
  if (import.meta.env.PROD) {
    return {
      personalInfo: fallbackPersonalInfo,
      projects: fallbackProjects,
      certificates: fallbackCertificates,
      skills: fallbackSkills,
    };
  }

  const fallbackOnError = options.fallbackOnError ?? true;
  const loadWithFallback = <T>(load: () => Promise<T>, fallback: T) =>
    load().catch((error: unknown) => {
      if (!fallbackOnError) throw error;
      return fallback;
    });

  const [projects, certificates, skills] = await Promise.all([
    loadWithFallback(() => projectsAPI.getAll(), fallbackProjects),
    loadWithFallback(() => certificatesAPI.getAll(), fallbackCertificates),
    loadWithFallback(() => skillsAPI.getAll(), fallbackSkills),
  ]);

  return {
    personalInfo: fallbackPersonalInfo,
    projects,
    certificates,
    skills,
  };
}