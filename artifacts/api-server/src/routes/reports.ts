import { Router, type IRouter, Response } from "express";
import { db, resumesTable } from "@workspace/db";
import { sql, count, eq } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../lib/auth.js";

const router: IRouter = Router();

router.get("/stats", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const [totalResult] = await db.select({ count: count() }).from(resumesTable);
    const [shortlistedResult] = await db.select({ count: count() }).from(resumesTable).where(eq(resumesTable.candidateStatus, "shortlisted"));
    const [rejectedResult] = await db.select({ count: count() }).from(resumesTable).where(eq(resumesTable.candidateStatus, "rejected"));
    const [pendingResult] = await db.select({ count: count() }).from(resumesTable).where(eq(resumesTable.candidateStatus, "new"));
    const [completedResult] = await db.select({ count: count() }).from(resumesTable).where(eq(resumesTable.status, "completed"));

    const allResumes = await db.select({ skills: resumesTable.skills }).from(resumesTable).where(sql`${resumesTable.skills} IS NOT NULL`);
    const skillCounts: Record<string, number> = {};
    for (const r of allResumes) {
      for (const skill of r.skills || []) {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      }
    }
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill, count]) => ({ skill, count }));

    res.json({
      totalResumes: Number(totalResult.count),
      totalCandidates: Number(completedResult.count),
      shortlisted: Number(shortlistedResult.count),
      rejected: Number(rejectedResult.count),
      pendingReview: Number(pendingResult.count),
      topSkills,
      recentUploads: Number(totalResult.count),
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.get("/skills", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const allResumes = await db.select({ skills: resumesTable.skills }).from(resumesTable).where(sql`${resumesTable.skills} IS NOT NULL`);
    const skillCounts: Record<string, number> = {};
    let total = 0;
    for (const r of allResumes) {
      for (const skill of r.skills || []) {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
        total++;
      }
    }
    const data = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, count, percentage: total > 0 ? Math.round((count / total) * 100) : 0 }));

    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.get("/experience", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const allResumes = await db.select({ experienceYears: resumesTable.experienceYears }).from(resumesTable).where(sql`${resumesTable.experience_years} IS NOT NULL`);

    const ranges: Record<string, number> = {
      "0-1 years": 0,
      "1-3 years": 0,
      "3-5 years": 0,
      "5-8 years": 0,
      "8-12 years": 0,
      "12+ years": 0,
    };

    for (const r of allResumes) {
      const exp = r.experienceYears || 0;
      if (exp < 1) ranges["0-1 years"]++;
      else if (exp < 3) ranges["1-3 years"]++;
      else if (exp < 5) ranges["3-5 years"]++;
      else if (exp < 8) ranges["5-8 years"]++;
      else if (exp < 12) ranges["8-12 years"]++;
      else ranges["12+ years"]++;
    }

    const data = Object.entries(ranges).map(([range, count]) => ({ range, count }));
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.get("/education", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const allResumes = await db.select({ education: resumesTable.education }).from(resumesTable).where(sql`${resumesTable.education} IS NOT NULL`);

    const educationCounts: Record<string, number> = {};
    for (const r of allResumes) {
      if (!r.education) continue;
      let level = "Other";
      const edu = r.education.toLowerCase();
      if (edu.includes("phd") || edu.includes("doctorate")) level = "PhD";
      else if (edu.includes("master")) level = "Master's";
      else if (edu.includes("bachelor")) level = "Bachelor's";
      else if (edu.includes("associate")) level = "Associate's";
      else if (edu.includes("high school") || edu.includes("diploma")) level = "High School";
      educationCounts[level] = (educationCounts[level] || 0) + 1;
    }

    const total = Object.values(educationCounts).reduce((a, b) => a + b, 0);
    const data = Object.entries(educationCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([level, count]) => ({ level, count, percentage: total > 0 ? Math.round((count / total) * 100) : 0 }));

    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.post("/export", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { format } = req.body;
    const allResumes = await db.select().from(resumesTable).where(eq(resumesTable.status, "completed"));

    const fileName = `candidates_export_${Date.now()}.${format}`;
    res.json({
      downloadUrl: `/api/reports/download/${fileName}`,
      fileName,
      recordCount: allResumes.length,
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

export default router;
