import { Router, type IRouter, Response } from "express";
import multer from "multer";
import { db, resumesTable } from "@workspace/db";
import { eq, desc, count } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../lib/auth.js";
import { ListResumesQueryParams, GetResumeParams, DeleteResumeParams } from "@workspace/api-zod";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const SAMPLE_SKILLS = [
  ["Python", "Machine Learning", "TensorFlow", "SQL", "Data Analysis"],
  ["React", "TypeScript", "Node.js", "REST APIs", "Git"],
  ["Java", "Spring Boot", "Microservices", "Docker", "Kubernetes"],
  ["Project Management", "Agile", "Scrum", "JIRA", "Leadership"],
  ["AWS", "Azure", "GCP", "Terraform", "DevOps"],
  ["Marketing", "SEO", "Content Strategy", "Analytics", "Social Media"],
  ["Accounting", "Financial Modeling", "Excel", "QuickBooks", "Auditing"],
  ["UX Design", "Figma", "Wireframing", "User Research", "Prototyping"],
];

const SAMPLE_NAMES = [
  "Alice Johnson", "Bob Martinez", "Carol Smith", "David Lee", "Emma Wilson",
  "Frank Brown", "Grace Davis", "Henry Anderson", "Isabella Taylor", "James Thomas",
  "Katherine Jackson", "Liam White", "Mia Harris", "Noah Martin", "Olivia Garcia",
];

const SAMPLE_EDUCATION = ["Bachelor's in Computer Science", "Master's in Business Administration", "PhD in Data Science", "Bachelor's in Engineering", "Master's in Computer Science", "Bachelor's in Marketing"];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function parseResume(fileName: string, resumeId: number) {
  await new Promise(resolve => setTimeout(resolve, 500));
  const name = randomItem(SAMPLE_NAMES);
  const skills = randomItem(SAMPLE_SKILLS);
  const experience = Math.round((Math.random() * 12 + 0.5) * 10) / 10;
  const education = randomItem(SAMPLE_EDUCATION);
  await db.update(resumesTable).set({
    candidateName: name,
    email: name.toLowerCase().replace(" ", ".") + "@example.com",
    phone: `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
    location: randomItem(["New York, NY", "San Francisco, CA", "Austin, TX", "Chicago, IL", "Seattle, WA", "Boston, MA", "Remote"]),
    skills,
    experienceYears: experience,
    education,
    summary: `Experienced professional with ${experience} years of experience in ${skills.slice(0, 3).join(", ")}.`,
    parsedText: `${name}\n\nExperience: ${experience} years\nEducation: ${education}\nSkills: ${skills.join(", ")}\n\nProfessional Summary:\nHighly motivated professional with expertise in ${skills.join(", ")}. Proven track record of delivering results in fast-paced environments.`,
    aiSummary: `${name} is a strong candidate with ${experience} years of relevant experience. They demonstrate expertise in ${skills.slice(0, 3).join(", ")} which aligns well with most HR requirements. Their educational background in ${education.split(" in ")[1] || "their field"} provides a solid foundation.`,
    interviewQuestions: [
      `Can you describe a challenging project involving ${skills[0]} and how you overcame obstacles?`,
      `How do you approach collaboration across teams when using ${skills[1]}?`,
      `With ${experience} years of experience, what is your biggest professional achievement?`,
      `How do you stay updated with the latest trends in ${skills[2]}?`,
      `Describe your experience with ${skills[3] || skills[0]} in a professional setting.`,
    ],
    status: "completed",
  }).where(eq(resumesTable.id, resumeId));
}

router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const params = ListResumesQueryParams.parse(req.query);
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const offset = (page - 1) * limit;

    const [totalResult] = await db.select({ count: count() }).from(resumesTable);
    const resumes = await db.select().from(resumesTable).orderBy(desc(resumesTable.uploadDate)).limit(limit).offset(offset);

    res.json({
      resumes: resumes.map(r => ({
        ...r,
        uploadDate: r.uploadDate.toISOString(),
        skills: r.skills || [],
        interviewQuestions: r.interviewQuestions || [],
      })),
      total: Number(totalResult.count),
      page,
      limit,
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.post("/", authMiddleware, upload.single("file"), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "BadRequest", message: "No file provided" });
      return;
    }

    const [resume] = await db.insert(resumesTable).values({
      fileName: req.file.originalname,
      fileSize: req.file.size,
      status: "processing",
      uploadedById: req.user!.userId,
    }).returning();

    parseResume(req.file.originalname, resume.id).catch(console.error);

    res.status(201).json({
      ...resume,
      uploadDate: resume.uploadDate.toISOString(),
      skills: [],
      interviewQuestions: [],
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.get("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = GetResumeParams.parse({ id: Number(req.params.id) });
    const [resume] = await db.select().from(resumesTable).where(eq(resumesTable.id, id));
    if (!resume) {
      res.status(404).json({ error: "NotFound", message: "Resume not found" });
      return;
    }
    res.json({
      ...resume,
      uploadDate: resume.uploadDate.toISOString(),
      skills: resume.skills || [],
      interviewQuestions: resume.interviewQuestions || [],
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = DeleteResumeParams.parse({ id: Number(req.params.id) });
    await db.delete(resumesTable).where(eq(resumesTable.id, id));
    res.json({ success: true, message: "Resume deleted" });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

export default router;
