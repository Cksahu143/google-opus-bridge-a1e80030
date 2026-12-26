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
  description: "Read and manage courses, coursework, announcements, topics and invitations in Google Classroom.",
  status: "supported",
  statusNote:
    "Official Classroom API v1. Reads use read-only scopes; writes (courses, coursework, announcements, topics, materials, submission grading and invitations) use the matching write scopes and are marked mutating.",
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
    defineCapability({
      id: "classroom.create_course",
      title: "Create a course",
      description: "Create a Classroom course owned by the connected teacher account.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCoursesWrite],
      mutating: true,
      input: z.object({
        name: z.string().min(1),
        section: z.string().optional(),
        description: z.string().optional(),
        room: z.string().optional(),
        courseState: z.enum(["PROVISIONED", "ACTIVE"]).default("PROVISIONED"),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses`, {
          body: {
            ownerId: "me",
            name: input.name,
            courseState: input.courseState,
            ...(input.section === undefined ? {} : { section: input.section }),
            ...(input.description === undefined ? {} : { description: input.description }),
            ...(input.room === undefined ? {} : { room: input.room }),
          },
        }),
    }),
    defineCapability({
      id: "classroom.update_course",
      title: "Update a course",
      description: "Change a Classroom course's name, section, description, room or state.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCoursesWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        name: z.string().min(1).optional(),
        section: z.string().optional(),
        description: z.string().optional(),
        room: z.string().optional(),
        courseState: z.enum(["ACTIVE", "ARCHIVED", "PROVISIONED", "DECLINED"]).optional(),
      }),
      run: (ctx, input) => {
        const fields = ["name", "section", "description", "room", "courseState"] as const;
        const body: Record<string, unknown> = {};
        for (const field of fields) if (input[field] !== undefined) body[field] = input[field];
        if (Object.keys(body).length === 0) throw new Error("Provide at least one field to update.");
        const mask = Object.keys(body).join(",");
        return ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}?updateMask=${mask}`,
          { method: "PATCH", body },
        );
      },
    }),
    defineCapability({
      id: "classroom.delete_course",
      title: "Delete a course",
      description: "Delete a Classroom course the connected account owns.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCoursesWrite],
      mutating: true,
      input: z.object({ courseId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses/${encodeURIComponent(input.courseId)}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "classroom.create_coursework",
      title: "Create coursework",
      description: "Create an assignment, short-answer or multiple-choice item in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudentsWrite, SCOPES.classroomCourseworkMeWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        title: z.string().min(1),
        description: z.string().optional(),
        workType: z
          .enum(["ASSIGNMENT", "SHORT_ANSWER_QUESTION", "MULTIPLE_CHOICE_QUESTION"])
          .default("ASSIGNMENT"),
        state: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
        maxPoints: z.number().min(0).optional(),
        topicId: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork`, {
          body: {
            title: input.title,
            workType: input.workType,
            state: input.state,
            ...(input.description === undefined ? {} : { description: input.description }),
            ...(input.maxPoints === undefined ? {} : { maxPoints: input.maxPoints }),
            ...(input.topicId === undefined ? {} : { topicId: input.topicId }),
          },
        }),
    }),
    defineCapability({
      id: "classroom.update_coursework",
      title: "Update coursework",
      description: "Change the title, description, state, points or topic of an assignment.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudentsWrite, SCOPES.classroomCourseworkMeWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        courseWorkId: z.string().min(1),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        state: z.enum(["PUBLISHED", "DRAFT"]).optional(),
        maxPoints: z.number().min(0).optional(),
        topicId: z.string().optional(),
      }),
      run: (ctx, input) => {
        const fields = ["title", "description", "state", "maxPoints", "topicId"] as const;
        const body: Record<string, unknown> = {};
        for (const field of fields) if (input[field] !== undefined) body[field] = input[field];
        if (Object.keys(body).length === 0) throw new Error("Provide at least one field to update.");
        const mask = Object.keys(body).join(",");
        return ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}?updateMask=${mask}`,
          { method: "PATCH", body },
        );
      },
    }),
    defineCapability({
      id: "classroom.delete_coursework",
      title: "Delete coursework",
      description: "Delete one assignment in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudentsWrite, SCOPES.classroomCourseworkMeWrite],
      mutating: true,
      input: z.object({ courseId: z.string().min(1), courseWorkId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}`,
          { method: "DELETE" },
        ),
    }),
    defineCapability({
      id: "classroom.create_announcement",
      title: "Post an announcement",
      description: "Post an announcement to a course stream (published or draft).",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomAnnouncementsWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        text: z.string().min(1),
        state: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses/${encodeURIComponent(input.courseId)}/announcements`, {
          body: { text: input.text, state: input.state },
        }),
    }),
    defineCapability({
      id: "classroom.update_announcement",
      title: "Update an announcement",
      description: "Change the text or state of an announcement.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomAnnouncementsWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        announcementId: z.string().min(1),
        text: z.string().min(1).optional(),
        state: z.enum(["PUBLISHED", "DRAFT"]).optional(),
      }),
      run: (ctx, input) => {
        const fields = ["text", "state"] as const;
        const body: Record<string, unknown> = {};
        for (const field of fields) if (input[field] !== undefined) body[field] = input[field];
        if (Object.keys(body).length === 0) throw new Error("Provide at least one field to update.");
        const mask = Object.keys(body).join(",");
        return ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/announcements/${encodeURIComponent(
            input.announcementId,
          )}?updateMask=${mask}`,
          { method: "PATCH", body },
        );
      },
    }),
    defineCapability({
      id: "classroom.delete_announcement",
      title: "Delete an announcement",
      description: "Delete one announcement in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomAnnouncementsWrite],
      mutating: true,
      input: z.object({ courseId: z.string().min(1), announcementId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/announcements/${encodeURIComponent(
            input.announcementId,
          )}`,
          { method: "DELETE" },
        ),
    }),
    defineCapability({
      id: "classroom.patch_submission",
      title: "Update a student submission",
      description: "Set the draft or assigned grade on one student submission (teacher).",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudentsWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        courseWorkId: z.string().min(1),
        submissionId: z.string().min(1),
        draftGrade: z.number().min(0).optional(),
        assignedGrade: z.number().min(0).optional(),
      }),
      run: (ctx, input) => {
        const fields = ["draftGrade", "assignedGrade"] as const;
        const body: Record<string, unknown> = {};
        for (const field of fields) if (input[field] !== undefined) body[field] = input[field];
        if (Object.keys(body).length === 0) throw new Error("Provide a grade to update.");
        const mask = Object.keys(body).join(",");
        return ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}/studentSubmissions/${encodeURIComponent(input.submissionId)}?updateMask=${mask}`,
          { method: "PATCH", body },
        );
      },
    }),
    defineCapability({
      id: "classroom.return_submission",
      title: "Return a student submission",
      description: "Return one turned-in submission to the student (teacher).",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseworkStudentsWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        courseWorkId: z.string().min(1),
        submissionId: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWork/${encodeURIComponent(
            input.courseWorkId,
          )}/studentSubmissions/${encodeURIComponent(input.submissionId)}:return`,
          { body: {} },
        ),
    }),
    defineCapability({
      id: "classroom.create_topic",
      title: "Create a topic",
      description: "Create a topic to group coursework and materials in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomTopics],
      mutating: true,
      input: z.object({ courseId: z.string().min(1), name: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses/${encodeURIComponent(input.courseId)}/topics`, {
          body: { name: input.name },
        }),
    }),
    defineCapability({
      id: "classroom.update_topic",
      title: "Rename a topic",
      description: "Change the name of a topic in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomTopics],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        topicId: z.string().min(1),
        name: z.string().min(1),
      }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/topics/${encodeURIComponent(
            input.topicId,
          )}?updateMask=name`,
          { method: "PATCH", body: { name: input.name } },
        ),
    }),
    defineCapability({
      id: "classroom.delete_topic",
      title: "Delete a topic",
      description: "Delete a topic in a course. Items under it are kept.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomTopics],
      mutating: true,
      input: z.object({ courseId: z.string().min(1), topicId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/topics/${encodeURIComponent(
            input.topicId,
          )}`,
          { method: "DELETE" },
        ),
    }),
    defineCapability({
      id: "classroom.create_course_material",
      title: "Create a course material",
      description: "Create a course material post (non-graded resource) in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseWorkMaterials],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        title: z.string().min(1),
        description: z.string().optional(),
        state: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
        topicId: z.string().optional(),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWorkMaterials`, {
          body: {
            title: input.title,
            state: input.state,
            ...(input.description === undefined ? {} : { description: input.description }),
            ...(input.topicId === undefined ? {} : { topicId: input.topicId }),
          },
        }),
    }),
    defineCapability({
      id: "classroom.update_course_material",
      title: "Update a course material",
      description: "Change the title, description, state or topic of a course material.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseWorkMaterials],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        materialId: z.string().min(1),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        state: z.enum(["PUBLISHED", "DRAFT"]).optional(),
        topicId: z.string().optional(),
      }),
      run: (ctx, input) => {
        const fields = ["title", "description", "state", "topicId"] as const;
        const body: Record<string, unknown> = {};
        for (const field of fields) if (input[field] !== undefined) body[field] = input[field];
        if (Object.keys(body).length === 0) throw new Error("Provide at least one field to update.");
        const mask = Object.keys(body).join(",");
        return ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWorkMaterials/${encodeURIComponent(
            input.materialId,
          )}?updateMask=${mask}`,
          { method: "PATCH", body },
        );
      },
    }),
    defineCapability({
      id: "classroom.delete_course_material",
      title: "Delete a course material",
      description: "Delete one course material post in a course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomCourseWorkMaterials],
      mutating: true,
      input: z.object({ courseId: z.string().min(1), materialId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(
          `${BASE}/courses/${encodeURIComponent(input.courseId)}/courseWorkMaterials/${encodeURIComponent(
            input.materialId,
          )}`,
          { method: "DELETE" },
        ),
    }),
    defineCapability({
      id: "classroom.create_invitation",
      title: "Invite a user to a course",
      description: "Invite a user (by id or email) to a course as student or teacher.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRostersWrite],
      mutating: true,
      input: z.object({
        courseId: z.string().min(1),
        userId: z.string().min(1),
        role: z.enum(["STUDENT", "TEACHER", "OWNER"]),
      }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/invitations`, {
          body: { courseId: input.courseId, userId: input.userId, role: input.role },
        }),
    }),
    defineCapability({
      id: "classroom.delete_invitation",
      title: "Delete an invitation",
      description: "Cancel a pending invitation to a Classroom course.",
      implementation: "google-rest-api",
      scopes: [SCOPES.classroomRostersWrite],
      mutating: true,
      input: z.object({ invitationId: z.string().min(1) }),
      run: (ctx, input) =>
        ctx.api(`${BASE}/invitations/${encodeURIComponent(input.invitationId)}`, {
          method: "DELETE",
        }),
    }),
  ],
});

export default classroomAdapter;
