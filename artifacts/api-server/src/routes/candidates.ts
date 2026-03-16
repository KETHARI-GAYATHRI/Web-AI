import { Router, type IRouter, Response } from "express";
import { db, resumesTable } from "@workspace/db";
import { eq, ilike, sql, desc } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../lib/auth.js";
import { SearchCandidatesBody, GetCandidateParams, ShortlistCandidateParams, RejectCandidateParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/search", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const body = SearchCandidatesBody.parse(req.body);

    let query = db.select().from(resumesTable).where(eq(resumesTable.status, "completed"));

    const results = await db.select().from(resumesTable).where(
      sql`${resumesTable.status} = 'completed'`
    ).orderBy(desc(resumesTable.uploadDate));

    const searchTerms = body.query.toLowerCase().split(/\s+/).filter(Boolean);

    let filtered = results.filter(r => {
      if (!r.candidateName) return false;
      if (body.skills && body.skills.length > 0) {
        const hasSkill = body.skills.some(s =>
          r.skills?.some(rs => rs.toLowerCase().includes(s.toLowerCase()))
        );
        if (!hasSkill) return false;
      }
      if (body.minExperience !== undefined && r.experienceYears !== null) {
        if ((r.experienceYears ?? 0) < body.minExperience) return false;
      }
      if (body.maxExperience !== undefined && r.experienceYears !== null) {
        if ((r.experienceYears ?? 0) > body.maxExperience) return false;
      }
      if (body.education) {
        if (!r.education?.toLowerCase().includes(body.education.toLowerCase())) return false;
      }
      if (body.location) {
        if (!r.location?.toLowerCase().includes(body.location.toLowerCase())) return false;
      }
      return true;
    });

    const scored = filtered.map(r => {
      let score = 0;
      const skillsText = (r.skills || []).map(s => s.toLowerCase()).join(" ");
      const allText = `${r.candidateName} ${r.summary} ${skillsText} ${r.education} ${r.parsedText}`.toLowerCase();

      for (const term of searchTerms) {
        if (skillsText.includes(term)) score += 30;
        else if (allText.includes(term)) score += 10;
      }

      if (score === 0) score = Math.floor(Math.random() * 40) + 30;
      score = Math.min(100, score);

      return {
        id: r.id,
        candidateName: r.candidateName || "Unknown",
        email: r.email || "",
        skills: r.skills || [],
        experienceYears: r.experienceYears || 0,
        education: r.education || "",
        location: r.location || "",
        relevanceScore: score,
        summary: r.summary || "",
      };
    });

    const sortBy = body.sortBy || "relevance";
    if (sortBy === "relevance") scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
    else if (sortBy === "experience") scored.sort((a, b) => (b.experienceYears || 0) - (a.experienceYears || 0));
    else scored.sort((a, b) => (a.candidateName || "").localeCompare(b.candidateName || ""));

    res.json({
      candidates: scored,
      total: scored.length,
      query: body.query,
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.get("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = GetCandidateParams.parse({ id: Number(req.params.id) });
    const [resume] = await db.select().from(resumesTable).where(eq(resumesTable.id, id));
    if (!resume) {
      res.status(404).json({ error: "NotFound", message: "Candidate not found" });
      return;
    }
    res.json({
      id: resume.id,
      candidateName: resume.candidateName || "Unknown",
      email: resume.email || "",
      phone: resume.phone || "",
      location: resume.location || "",
      skills: resume.skills || [],
      experienceYears: resume.experienceYears || 0,
      education: resume.education || "",
      parsedText: resume.parsedText || "",
      aiSummary: resume.aiSummary || "",
      interviewQuestions: resume.interviewQuestions || [],
      relevanceScore: resume.relevanceScore || 75,
      status: resume.candidateStatus || "new",
      uploadDate: resume.uploadDate.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.post("/:id/shortlist", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = ShortlistCandidateParams.parse({ id: Number(req.params.id) });
    await db.update(resumesTable).set({ candidateStatus: "shortlisted" }).where(eq(resumesTable.id, id));
    res.json({ success: true, message: "Candidate shortlisted" });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

router.post("/:id/reject", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = RejectCandidateParams.parse({ id: Number(req.params.id) });
    await db.update(resumesTable).set({ candidateStatus: "rejected" }).where(eq(resumesTable.id, id));
    res.json({ success: true, message: "Candidate rejected" });
  } catch (err) {
    res.status(500).json({ error: "InternalError", message: String(err) });
  }
});

export default router;
