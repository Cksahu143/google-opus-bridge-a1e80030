import { z } from "zod";

import { SCOPES } from "@/lib/nexus/scopes";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

const BASE = "https://classroom.googleapis.com/v1";

/**
 * Google Classroom API — official, OAuth-based, works for both teachers and
 * students on a personal Google account (no Workspace admin needed for these
 * read scopes). https://developers.google.com/workspace/classroom
 */
export const classroomAdapter = defineAdapter({
  service: "classroom",
  label: "Google Classroom",
  description: "Read courses, coursework and rosters from Google Classroom.",
  status: "supported",
  statusNote: "Official Classroom API v1, read-only scopes.",
  docsUrl: "https://developers.google.com/workspace/classroom",
  healthCheck: async (ctx) => {
    await ctx.api(`${BASE}/courses?pageSize=1`);
    return { ok: true, detail: "Classroom API reachable" };
  },
  capabilities: [
    defineCapability({
      id: "classroom.list_courses",
      title: "List courses",
      description: "List the account's Classroom courses (as teacher or student).",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourses],
      input: z.object({
        courseStates: z.enum(["ACTIVE", "ARCHIVED", "PROVISIONED", "DECLINED"]).default("ACTIVE"),
        pageSize: z.number().int().min(1).max(100).default(20),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses?courseStates=${input.courseStates}&pageSize=${input.pageSize}`),
    }),
    defineCapability({
      id: "classroom.list_coursework",
      title: "List coursework",
      description: "List assignments/coursework for a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkMe, SCOPES.classroomCourseworkStudents],
      input: z.object({
        courseId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(20),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "classroom.list_students",
      title: "List a course roster",
      description: "List students enrolled in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRosters],
      input: z.object({
        courseId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(30),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/students?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "classroom.my_coursework",
      title: "List my assigned coursework",
      description:
        "List coursework assigned to the connected account across a course (student view).",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkMe],
      input: z.object({
        courseId: z.string().min(1),
        courseWorkId: z.string().default("-"),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}/studentSubmissions?userId=me`,
        ),
    }),
    defineCapability({
      id: "classroom.list_announcements",
      title: "List announcements",
      description: "List announcements posted to a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomAnnouncements],
      input: z.object({
        courseId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(20),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/announcements?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "classroom.get_course",
      title: "Get a course",
      description: "Read one Classroom course by id.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourses],
      input: z.object({ courseId: z.string().min(1) }),
      run: (ctx, input) => ctx.api(`${BASE}/courses/${encodeURIComponent(input.courseId)}`),
    }),
    defineCapability({
      id: "classroom.get_coursework",
      title: "Get coursework",
      description: "Read one assignment (courseWork) in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkMe, SCOPES.classroomCourseworkStudents],
      input: z.object({ courseId: z.string().min(1), courseWorkId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(input.courseWorkId)}`,
        ),
    }),
    defineCapability({
      id: "classroom.list_submissions",
      title: "List student submissions",
      description: "List every student's submission for one assignment (teacher view).",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudents],
      input: z.object({
        courseId: z.string().min(1),
        courseWorkId: z.string().min(1),
        states: z
          .array(z.enum(["NEW", "CREATED", "TURNED_IN", "RETURNED", "RECLAIMED_BY_STUDENT"]))
          .optional(),
        pageSize: z.number().int().min(1).max(100).default(30),
      }),
      run: (ctx, input) => {
        const params = new URLSearchParams({ pageSize: String(input.pageSize) });
        for (const state of input.states ?? []) params.append("states", state);
        return ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}/studentSubmissions?${params.toString()}`,
        );
      },
    }),
    defineCapability({
      id: "classroom.get_submission",
      title: "Get a student submission",
      description: "Read one student's submission for an assignment.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudents, SCOPES.classroomCourseworkMe],
      input: z.object({
        courseId: z.string().min(1),
        courseWorkId: z.string().min(1),
        submissionId: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}/studentSubmissions/${encodeURIComponent(input.submissionId)}`,
        ),
    }),
    defineCapability({
      id: "classroom.list_teachers",
      title: "List course teachers",
      description: "List the teachers of a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRosters],
      input: z.object({
        courseId: z.string().min(1),
        pageSize: z.number().int().min(1).max(100).default(30),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/teachers?pageSize=${input.pageSize}`,
        ),
    }),
    defineCapability({
      id: "classroom.get_student",
      title: "Get a roster student",
      description: "Read one enrolled student in a course by user id (or 'me').",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRosters],
      input: z.object({ courseId: z.string().min(1), userId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/students/${encodeURIComponent(input.userId)}`,
        ),
    }),
    defineCapability({
      id: "classroom.get_teacher",
      title: "Get a course teacher",
      description: "Read one teacher of a course by user id (or 'me').",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRosters],
      input: z.object({ courseId: z.string().min(1), userId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/teachers/${encodeURIComponent(input.userId)}`,
        ),
    }),
    defineCapability({
      id: "classroom.get_announcement",
      title: "Get an announcement",
      description: "Read one announcement in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomAnnouncements],
      input: z.object({ courseId: z.string().min(1), announcementId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/announcements/${encodeURIComponent(input.announcementId)}`,
        ),
    }),
    defineCapability({
      id: "classroom.list_invitations",
      title: "List my pending invitations",
      description: "List pending invitations to join Classroom courses as teacher or student.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRosters],
      input: z.object({ userId: z.string().default("me") }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/invitations?userId=${encodeURIComponent(input.userId)}`),
    }),
  ],
});

export default classroomAdapter;
