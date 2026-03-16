import { 
  DashboardStats, 
  ResumeListResponse, 
  SearchResponse, 
  CandidateDetail,
  SkillsReport,
  ExperienceReport,
  EducationReport,
  CandidateResult,
  Resume
} from "@workspace/api-client-react";

export const MOCK_DASHBOARD_STATS: DashboardStats = {
  totalResumes: 1248,
  totalCandidates: 856,
  shortlisted: 142,
  rejected: 305,
  pendingReview: 409,
  recentUploads: 24,
  topSkills: [
    { skill: "React", count: 420 },
    { skill: "TypeScript", count: 380 },
    { skill: "Node.js", count: 310 },
    { skill: "Python", count: 250 },
    { skill: "AWS", count: 190 },
  ]
};

export const MOCK_RESUMES: ResumeListResponse = {
  total: 45,
  page: 1,
  limit: 10,
  resumes: [
    {
      id: 1,
      candidateName: "Alex Johnson",
      email: "alex.j@example.com",
      fileName: "alex_johnson_cv_2024.pdf",
      uploadDate: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      status: "completed",
      skills: ["React", "TypeScript", "Node.js"],
      experienceYears: 5,
    },
    {
      id: 2,
      candidateName: "Sarah Miller",
      email: "s.miller@example.com",
      fileName: "SMiller_Resume.pdf",
      uploadDate: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      status: "completed",
      skills: ["Python", "Django", "AWS"],
      experienceYears: 3,
    },
    {
      id: 3,
      fileName: "unknown_candidate_draft.docx",
      uploadDate: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      status: "processing",
    },
    {
      id: 4,
      fileName: "corrupt_file_upload.pdf",
      uploadDate: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      status: "failed",
    }
  ]
};

export const MOCK_SEARCH_RESULTS: SearchResponse = {
  total: 24,
  query: "Frontend Developer",
  candidates: [
    {
      id: 1,
      candidateName: "Alex Johnson",
      email: "alex.j@example.com",
      skills: ["React", "TypeScript", "Next.js", "Tailwind", "Node.js"],
      experienceYears: 5,
      education: "B.S. Computer Science",
      location: "San Francisco, CA",
      relevanceScore: 94,
      summary: "Senior frontend developer with 5 years building scalable enterprise React apps."
    },
    {
      id: 5,
      candidateName: "Emily Chen",
      email: "emily.chen@dev.io",
      skills: ["React", "JavaScript", "CSS", "HTML", "Figma"],
      experienceYears: 3,
      education: "Bootcamp Graduate",
      location: "Remote",
      relevanceScore: 82,
      summary: "Creative UI developer specializing in accessible and performant React interfaces."
    },
    {
      id: 8,
      candidateName: "Marcus Williams",
      email: "mwilliams@example.com",
      skills: ["Vue", "React", "TypeScript", "Python"],
      experienceYears: 7,
      education: "M.S. Software Engineering",
      location: "New York, NY",
      relevanceScore: 76,
      summary: "Full-stack lean leaning towards frontend. Transitioning to React stack."
    }
  ]
};

export const MOCK_CANDIDATE_DETAIL: CandidateDetail = {
  id: 1,
  candidateName: "Alex Johnson",
  email: "alex.j@example.com",
  phone: "+1 (555) 123-4567",
  location: "San Francisco, CA",
  skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Node.js", "GraphQL", "Jest"],
  experienceYears: 5,
  education: "B.S. Computer Science - University of California, Berkeley",
  status: "new",
  relevanceScore: 94,
  uploadDate: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  aiSummary: "Alex is a strong match for the Senior Frontend Developer role. They have extensive experience with the required stack (React, TypeScript) and have previously led migrations to Next.js. Their background in both UI development and API integration (GraphQL) makes them highly autonomous.",
  interviewQuestions: [
    "Can you describe your process for migrating a legacy React app to Next.js?",
    "How do you handle state management in complex React applications?",
    "Describe a time you had to optimize the performance of a React component.",
    "What is your approach to testing frontend applications?"
  ],
  parsedText: "ALEX JOHNSON\nFrontend Engineer\n\nEXPERIENCE\nTechCorp Inc. - Senior Frontend Engineer (2021-Present)\n- Led a team of 4 to migrate legacy monolithic app to Next.js\n- Improved Core Web Vitals by 40% through code splitting and lazy loading\n\nWebSolutions - Web Developer (2019-2021)\n- Developed responsive interfaces using React and Tailwind CSS\n- Integrated RESTful APIs and managed application state with Redux\n\nEDUCATION\nB.S. Computer Science, UC Berkeley (2015-2019)"
};

export const MOCK_SKILLS_REPORT: SkillsReport = {
  data: [
    { skill: "React", count: 420, percentage: 49 },
    { skill: "TypeScript", count: 380, percentage: 44 },
    { skill: "Node.js", count: 310, percentage: 36 },
    { skill: "Python", count: 250, percentage: 29 },
    { skill: "AWS", count: 190, percentage: 22 },
  ]
};

export const MOCK_EXPERIENCE_REPORT: ExperienceReport = {
  data: [
    { range: "0-2 years", count: 120 },
    { range: "3-5 years", count: 350 },
    { range: "6-8 years", count: 210 },
    { range: "9-12 years", count: 110 },
    { range: "13+ years", count: 66 },
  ]
};

export const MOCK_EDUCATION_REPORT: EducationReport = {
  data: [
    { level: "High School / Bootcamp", count: 150, percentage: 17 },
    { level: "Bachelor's Degree", count: 480, percentage: 56 },
    { level: "Master's Degree", count: 190, percentage: 22 },
    { level: "PhD", count: 36, percentage: 4 },
  ]
};
