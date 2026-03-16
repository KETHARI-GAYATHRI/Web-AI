import { pgTable, text, serial, timestamp, real, pgEnum, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const resumeStatusEnum = pgEnum("resume_status", ["pending", "processing", "completed", "failed"]);
export const candidateStatusEnum = pgEnum("candidate_status", ["new", "shortlisted", "rejected", "hired"]);

export const resumesTable = pgTable("resumes", {
  id: serial("id").primaryKey(),
  uploadedById: integer("uploaded_by_id").references(() => usersTable.id),
  candidateName: text("candidate_name"),
  email: text("email"),
  phone: text("phone"),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"),
  location: text("location"),
  education: text("education"),
  experienceYears: real("experience_years"),
  skills: text("skills").array(),
  summary: text("summary"),
  parsedText: text("parsed_text"),
  aiSummary: text("ai_summary"),
  interviewQuestions: text("interview_questions").array(),
  relevanceScore: real("relevance_score"),
  status: resumeStatusEnum("status").notNull().default("pending"),
  candidateStatus: candidateStatusEnum("candidate_status").notNull().default("new"),
  uploadDate: timestamp("upload_date").defaultNow().notNull(),
});

export const insertResumeSchema = createInsertSchema(resumesTable).omit({ id: true, uploadDate: true });
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumesTable.$inferSelect;
