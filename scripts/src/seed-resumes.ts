import { db, resumesTable, usersTable } from "@workspace/db";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

const SAMPLE_SKILLS_SETS = [
  ["Python", "Machine Learning", "TensorFlow", "SQL", "Data Analysis"],
  ["React", "TypeScript", "Node.js", "REST APIs", "Git"],
  ["Java", "Spring Boot", "Microservices", "Docker", "Kubernetes"],
  ["Project Management", "Agile", "Scrum", "JIRA", "Leadership"],
  ["AWS", "Azure", "GCP", "Terraform", "DevOps"],
  ["Marketing", "SEO", "Content Strategy", "Analytics", "Social Media"],
  ["Accounting", "Financial Modeling", "Excel", "QuickBooks", "Auditing"],
  ["UX Design", "Figma", "Wireframing", "User Research", "Prototyping"],
  ["Go", "Rust", "C++", "Systems Programming", "Performance Optimization"],
  ["Salesforce", "CRM", "Sales Strategy", "Customer Success", "Negotiation"],
  ["Django", "FastAPI", "PostgreSQL", "Redis", "Celery"],
  ["Vue.js", "Angular", "CSS", "HTML5", "Webpack"],
  ["Data Science", "R", "Pandas", "NumPy", "Matplotlib"],
  ["iOS", "Swift", "SwiftUI", "Xcode", "App Store"],
  ["Android", "Kotlin", "Jetpack Compose", "Firebase", "Play Store"],
];

const SAMPLE_CANDIDATES = [
  { name: "Alice Johnson", location: "New York, NY", experienceYears: 5.5 },
  { name: "Bob Martinez", location: "San Francisco, CA", experienceYears: 3.0 },
  { name: "Carol Smith", location: "Austin, TX", experienceYears: 8.0 },
  { name: "David Lee", location: "Chicago, IL", experienceYears: 1.5 },
  { name: "Emma Wilson", location: "Seattle, WA", experienceYears: 12.0 },
  { name: "Frank Brown", location: "Boston, MA", experienceYears: 4.0 },
  { name: "Grace Davis", location: "Remote", experienceYears: 6.5 },
  { name: "Henry Anderson", location: "Los Angeles, CA", experienceYears: 9.0 },
  { name: "Isabella Taylor", location: "Denver, CO", experienceYears: 2.5 },
  { name: "James Thomas", location: "Miami, FL", experienceYears: 7.0 },
  { name: "Katherine Jackson", location: "Portland, OR", experienceYears: 3.5 },
  { name: "Liam White", location: "Atlanta, GA", experienceYears: 5.0 },
  { name: "Mia Harris", location: "Remote", experienceYears: 11.0 },
  { name: "Noah Martin", location: "Phoenix, AZ", experienceYears: 0.5 },
  { name: "Olivia Garcia", location: "Houston, TX", experienceYears: 8.5 },
  { name: "Peter Robinson", location: "San Diego, CA", experienceYears: 4.5 },
  { name: "Quinn Lewis", location: "Minneapolis, MN", experienceYears: 6.0 },
  { name: "Rachel Walker", location: "Nashville, TN", experienceYears: 2.0 },
  { name: "Samuel Hall", location: "Las Vegas, NV", experienceYears: 13.0 },
  { name: "Taylor Allen", location: "Remote", experienceYears: 3.0 },
];

const SAMPLE_EDUCATION = [
  "Bachelor's in Computer Science",
  "Master's in Business Administration",
  "PhD in Data Science",
  "Bachelor's in Engineering",
  "Master's in Computer Science",
  "Bachelor's in Marketing",
  "Master's in Information Systems",
  "Bachelor's in Economics",
  "Associate's in Computer Science",
  "Master's in Data Analytics",
];

const STATUSES = ["new", "shortlisted", "rejected", "new", "new"] as const;

async function seed() {
  console.log("Seeding database...");

  // Create a demo HR user
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, "hr@demo.com"));
  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash("demo1234", 10);
    await db.insert(usersTable).values({
      name: "Sarah HR Manager",
      email: "hr@demo.com",
      passwordHash,
      company: "Acme Corp",
      role: "hr",
    });
    console.log("Created demo user: hr@demo.com / demo1234");
  }

  // Seed resumes
  const existingResumes = await db.select().from(resumesTable);
  if (existingResumes.length < 10) {
    for (let i = 0; i < SAMPLE_CANDIDATES.length; i++) {
      const candidate = SAMPLE_CANDIDATES[i];
      const skills = SAMPLE_SKILLS_SETS[i % SAMPLE_SKILLS_SETS.length];
      const education = SAMPLE_EDUCATION[i % SAMPLE_EDUCATION.length];
      const candidateStatus = STATUSES[i % STATUSES.length];

      await db.insert(resumesTable).values({
        candidateName: candidate.name,
        email: candidate.name.toLowerCase().replace(" ", ".") + "@example.com",
        phone: `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        fileName: `${candidate.name.replace(" ", "_").toLowerCase()}_resume.pdf`,
        fileSize: Math.floor(Math.random() * 500000) + 50000,
        location: candidate.location,
        education,
        experienceYears: candidate.experienceYears,
        skills,
        summary: `Experienced professional with ${candidate.experienceYears} years of experience in ${skills.slice(0, 3).join(", ")}.`,
        parsedText: `${candidate.name}\n${candidate.location}\n\nEXPERIENCE: ${candidate.experienceYears} years\nEDUCATION: ${education}\nSKILLS: ${skills.join(", ")}\n\nProfessional with proven expertise in ${skills.join(", ")}. Strong track record delivering impactful results.`,
        aiSummary: `${candidate.name} is a strong candidate with ${candidate.experienceYears} years of relevant experience. They demonstrate expertise in ${skills.slice(0, 3).join(", ")} which aligns well with most requirements. Their educational background in ${education} provides a solid foundation for technical and strategic roles.`,
        interviewQuestions: [
          `Can you describe a challenging project involving ${skills[0]} and how you overcame obstacles?`,
          `How do you approach collaboration when using ${skills[1]}?`,
          `With ${candidate.experienceYears} years of experience, what is your biggest professional achievement?`,
          `How do you stay updated with the latest trends in ${skills[2]}?`,
          `Describe your experience with ${skills[3] || skills[0]} in a professional setting.`,
        ],
        status: "completed",
        candidateStatus,
      });
    }
    console.log(`Seeded ${SAMPLE_CANDIDATES.length} resumes`);
  } else {
    console.log(`Already have ${existingResumes.length} resumes, skipping`);
  }

  console.log("Done!");
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
