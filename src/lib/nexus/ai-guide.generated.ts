// Generated from the capability catalog by docs/ai-guide.md. Regenerate when capabilities change.
export const TOOL_GUIDE: Record<string, { rw: "R" | "W"; status: string; service: string; inputs: string[]; description: string }> = {
  "appsscript.create_deployment": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "versionNumber",
      "description",
      "manifestFileName"
    ],
    "description": "Create a deployment pinned to a saved version number."
  },
  "appsscript.create_project": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "title",
      "parentId"
    ],
    "description": "Create a standalone Apps Script project."
  },
  "appsscript.create_version": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "description"
    ],
    "description": "Freeze the project's current files as a new numbered version."
  },
  "appsscript.delete_deployment": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "deploymentId"
    ],
    "description": "Delete one deployment of a project. The script's versions and files are kept."
  },
  "appsscript.get_content": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId"
    ],
    "description": "Read the files of an Apps Script project."
  },
  "appsscript.get_deployment": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "deploymentId"
    ],
    "description": "Read one deployment of a project by deployment id."
  },
  "appsscript.get_project": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId"
    ],
    "description": "Read an Apps Script project's title, parent and timestamps (not its files)."
  },
  "appsscript.get_version": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "versionNumber"
    ],
    "description": "Read one saved version's metadata by version number."
  },
  "appsscript.list_deployments": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "pageSize"
    ],
    "description": "List the deployments (web apps, add-ons, API executables) of a project."
  },
  "appsscript.list_versions": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "pageSize"
    ],
    "description": "List the immutable saved versions of an Apps Script project."
  },
  "appsscript.run": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "functionName",
      "parameters",
      "devMode"
    ],
    "description": "Run a function of a script deployed as an API executable and return its result. The script must share this connector's Cloud project."
  },
  "appsscript.update_content": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "files"
    ],
    "description": "Replace the files of an Apps Script project. Provide files as {name, type: SERVER_JS|HTML|JSON, source}."
  },
  "appsscript.update_deployment": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "deploymentId",
      "versionNumber",
      "description"
    ],
    "description": "Point an existing deployment at another saved version or change its description."
  },
  "appsscript.update_project": {
    "rw": "W",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId",
      "title"
    ],
    "description": "Change an Apps Script project's title."
  },
  "bigquery.get_job": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId",
      "jobId",
      "location"
    ],
    "description": "Check the status and statistics of a BigQuery job, such as a long-running query."
  },
  "bigquery.get_table": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId",
      "datasetId",
      "tableId"
    ],
    "description": "Read the schema and metadata of one BigQuery table."
  },
  "bigquery.list_datasets": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId"
    ],
    "description": "List datasets visible to the connected Google account in a project."
  },
  "bigquery.list_table_rows": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId",
      "datasetId",
      "tableId",
      "maxResults",
      "pageToken"
    ],
    "description": "Read a page of rows directly from a BigQuery table without writing a query."
  },
  "bigquery.list_tables": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId",
      "datasetId",
      "maxResults"
    ],
    "description": "List the tables in one BigQuery dataset."
  },
  "bigquery.query": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId",
      "query",
      "location",
      "maxResults"
    ],
    "description": "Run a read-only SQL query in a Google Cloud project."
  },
  "browser.get_content": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "waitForSelector",
      "ignoreRobotsTxt"
    ],
    "description": "Load a page with a real browser (runs JavaScript) and return the fully rendered HTML — unlike a plain fetch, this sees content that JS added after load."
  },
  "browser.get_cookies": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "ignoreRobotsTxt"
    ],
    "description": "Load a page in a fresh browser and return the cookies it sets. Cookies belong to that one browser run and are not saved anywhere."
  },
  "browser.get_links": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "ignoreRobotsTxt"
    ],
    "description": "Load a page and return every link found on it after JavaScript runs."
  },
  "browser.get_markdown": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "ignoreRobotsTxt"
    ],
    "description": "Load a page and return its main content converted to markdown — good for reading an article without HTML noise."
  },
  "browser.get_pdf": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "ignoreRobotsTxt"
    ],
    "description": "Load a page with a real browser and return it as a PDF file, base64-encoded."
  },
  "browser.inspect_dom": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "selectors",
      "waitForSelector",
      "ignoreRobotsTxt"
    ],
    "description": "Query a rendered page with CSS selectors and get back each matching element's text, inner HTML, and attributes — real DOM inspection, not a guess from raw markup."
  },
  "browser.interact": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "script",
      "context",
      "ignoreRobotsTxt"
    ],
    "description": "Run a real multi-step interaction: click buttons, fill forms, wait for navigation, then read the result — everything a REST content/screenshot call can't do because those are single-action only. Provide the full Browserless function body as a string, e.g. `export default async ({ page, context }) => { await page.goto(context.url); await page.click('#accept'); await page.type('#search', 'query'); await page.waitForSelector('.results'); return { data: await page.$eval('.results', el => el.textContent) }; }`. `context.url` is set to the url you pass in."
  },
  "browser.screenshot": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "fullPage",
      "waitForSelector",
      "ignoreRobotsTxt"
    ],
    "description": "Render a page and capture a real screenshot (visible viewport or full page)."
  },
  "browser.scroll_and_read": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "scrolls",
      "pauseMs",
      "ignoreRobotsTxt"
    ],
    "description": "Load a page, scroll down a set number of times (waiting between scrolls for lazy-loaded content), and return the visible text."
  },
  "browser.set_cookies": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Browser",
    "inputs": [
      "url",
      "cookies",
      "ignoreRobotsTxt"
    ],
    "description": "Set the given cookies in a fresh browser, load the page, and return the cookies in place afterward. Used to test pages as a signed-in user with cookies you provide. The cookies are not stored."
  },
  "calendar.clear_calendar": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId"
    ],
    "description": "Delete every event on a primary calendar. This cannot be undone."
  },
  "calendar.create_acl_rule": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "role",
      "type",
      "value",
      "sendNotifications"
    ],
    "description": "Share a calendar with a user, group, domain or everyone, at a given role (none, freeBusyReader, reader, writer, owner)."
  },
  "calendar.create_calendar": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "summary",
      "description",
      "location",
      "timeZone"
    ],
    "description": "Create a new secondary calendar owned by the account."
  },
  "calendar.create_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "summary",
      "description",
      "location",
      "start",
      "end",
      "timeZone",
      "attendees",
      "addMeetLink"
    ],
    "description": "Create a calendar event. Set addMeetLink to attach a Google Meet conference to the event."
  },
  "calendar.delete_acl_rule": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "ruleId"
    ],
    "description": "Remove one sharing rule from a calendar, revoking that access."
  },
  "calendar.delete_calendar": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId"
    ],
    "description": "Delete a secondary calendar owned by the account. The primary calendar cannot be deleted."
  },
  "calendar.delete_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId"
    ],
    "description": "Delete an event from a calendar."
  },
  "calendar.get_calendar": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId"
    ],
    "description": "Get metadata (name, description, time zone) for one calendar."
  },
  "calendar.get_calendar_list_entry": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId"
    ],
    "description": "Get the account's own settings for one calendar (colour, visibility, name override)."
  },
  "calendar.get_event": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId",
      "timeZone"
    ],
    "description": "Get one event with its full resource (attendees, reminders, recurrence, conference data)."
  },
  "calendar.insert_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "event",
      "conferenceDataVersion",
      "sendUpdates",
      "supportsAttachments",
      "maxAttendees"
    ],
    "description": "Create an event from a complete Calendar API event resource (any field: recurrence, reminders, attendees with optional flags, conferenceData, visibility, colorId, transparency). Use calendar.create_event for simple events."
  },
  "calendar.list_acl_rules": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId"
    ],
    "description": "List who a calendar is shared with and their access roles."
  },
  "calendar.list_calendars": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [],
    "description": "List the calendars the account can access."
  },
  "calendar.list_colors": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [],
    "description": "List the event and calendar colour ids and their hex values."
  },
  "calendar.list_event_instances": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId",
      "timeMin",
      "timeMax",
      "maxResults",
      "pageToken"
    ],
    "description": "List the individual occurrences of a recurring event within an optional time window."
  },
  "calendar.list_events": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "timeMin",
      "timeMax",
      "query",
      "maxResults"
    ],
    "description": "List events in a time window (RFC3339 timestamps). Defaults to the next 7 days of the primary calendar."
  },
  "calendar.list_settings": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [],
    "description": "List the account's Calendar settings (time zone, week start, date format and so on)."
  },
  "calendar.move_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId",
      "destinationCalendarId",
      "sendUpdates"
    ],
    "description": "Move an event from one calendar to another calendar the account can write to."
  },
  "calendar.patch_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId",
      "event",
      "conferenceDataVersion",
      "sendUpdates",
      "supportsAttachments"
    ],
    "description": "Change any fields of an event by sending a partial Calendar API event resource. Fields you omit are unchanged. Use calendar.update_event for simple edits."
  },
  "calendar.query_freebusy": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "timeMin",
      "timeMax",
      "calendarIds",
      "timeZone",
      "groupExpansionMax",
      "calendarExpansionMax"
    ],
    "description": "Return busy time ranges for one or more calendars within a time window (RFC3339 timestamps), without revealing event details."
  },
  "calendar.quick_add_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "text",
      "sendUpdates"
    ],
    "description": "Create an event from a natural-language sentence such as 'Lunch with Sam Friday at noon'. Google parses the time and title."
  },
  "calendar.replace_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId",
      "event",
      "conferenceDataVersion",
      "sendUpdates",
      "supportsAttachments"
    ],
    "description": "Overwrite an event with a complete Calendar API event resource. Any field left out is cleared."
  },
  "calendar.update_acl_rule": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "ruleId",
      "role"
    ],
    "description": "Change the role of an existing calendar sharing rule."
  },
  "calendar.update_calendar": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "summary",
      "description",
      "location",
      "timeZone"
    ],
    "description": "Change a calendar's name, description, location or time zone. Only the given fields change."
  },
  "calendar.update_calendar_list_entry": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "fields"
    ],
    "description": "Change how one calendar appears to the account: colour, colorId, hidden, selected, summaryOverride or notifications. Only the given fields change."
  },
  "calendar.update_event": {
    "rw": "W",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [
      "calendarId",
      "eventId",
      "summary",
      "description",
      "start",
      "end"
    ],
    "description": "Patch fields of an existing event."
  },
  "chat.create_membership": {
    "rw": "W",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "space",
      "user"
    ],
    "description": "Add a human user (users/{id} or email) to a Chat space."
  },
  "chat.create_space": {
    "rw": "W",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "displayName",
      "externalUserAllowed"
    ],
    "description": "Create a named Chat space (SPACE type) for the connected user."
  },
  "chat.delete_membership": {
    "rw": "W",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "membership"
    ],
    "description": "Delete one membership (spaces/{id}/members/{id}) from a Chat space."
  },
  "chat.delete_message": {
    "rw": "W",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "message"
    ],
    "description": "Delete a message the connected account posted."
  },
  "chat.get_message": {
    "rw": "R",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "message"
    ],
    "description": "Read one message by its full resource name (spaces/{id}/messages/{id})."
  },
  "chat.get_space": {
    "rw": "R",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "space"
    ],
    "description": "Read one Chat space or DM by id (spaces/{id})."
  },
  "chat.list_memberships": {
    "rw": "R",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "space",
      "maxResults"
    ],
    "description": "List the memberships of a Chat space (spaces/{id})."
  },
  "chat.list_messages": {
    "rw": "R",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "space",
      "maxResults"
    ],
    "description": "Read recent messages from a Chat space (spaces/{id})."
  },
  "chat.list_spaces": {
    "rw": "R",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "maxResults"
    ],
    "description": "List Chat spaces and DMs the user belongs to."
  },
  "chat.send_message": {
    "rw": "W",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "space",
      "text"
    ],
    "description": "Post a text message into a Chat space the user is a member of."
  },
  "chat.update_message": {
    "rw": "W",
    "status": "partial",
    "service": "Google Chat",
    "inputs": [
      "message",
      "text"
    ],
    "description": "Change the text of a message the connected account posted."
  },
  "classroom.create_announcement": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "text",
      "state"
    ],
    "description": "Post an announcement to a course stream (published or draft)."
  },
  "classroom.create_course": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "name",
      "section",
      "description",
      "room",
      "courseState"
    ],
    "description": "Create a Classroom course owned by the connected teacher account."
  },
  "classroom.create_course_material": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "title",
      "description",
      "state",
      "topicId"
    ],
    "description": "Create a course material post (non-graded resource) in a course."
  },
  "classroom.create_coursework": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "title",
      "description",
      "workType",
      "state",
      "maxPoints",
      "topicId"
    ],
    "description": "Create an assignment, short-answer or multiple-choice item in a course."
  },
  "classroom.create_invitation": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "userId",
      "role"
    ],
    "description": "Invite a user (by id or email) to a course as student or teacher."
  },
  "classroom.create_topic": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "name"
    ],
    "description": "Create a topic to group coursework and materials in a course."
  },
  "classroom.delete_announcement": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "announcementId"
    ],
    "description": "Delete one announcement in a course."
  },
  "classroom.delete_course": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId"
    ],
    "description": "Delete a Classroom course the connected account owns."
  },
  "classroom.delete_course_material": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "materialId"
    ],
    "description": "Delete one course material post in a course."
  },
  "classroom.delete_coursework": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId"
    ],
    "description": "Delete one assignment in a course."
  },
  "classroom.delete_invitation": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "invitationId"
    ],
    "description": "Cancel a pending invitation to a Classroom course."
  },
  "classroom.delete_topic": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "topicId"
    ],
    "description": "Delete a topic in a course. Items under it are kept."
  },
  "classroom.get_announcement": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "announcementId"
    ],
    "description": "Read one announcement in a course."
  },
  "classroom.get_course": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId"
    ],
    "description": "Read one Classroom course by id."
  },
  "classroom.get_coursework": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId"
    ],
    "description": "Read one assignment (courseWork) in a course."
  },
  "classroom.get_student": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "userId"
    ],
    "description": "Read one enrolled student in a course by user id (or 'me')."
  },
  "classroom.get_submission": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId",
      "submissionId"
    ],
    "description": "Read one student's submission for an assignment."
  },
  "classroom.get_teacher": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "userId"
    ],
    "description": "Read one teacher of a course by user id (or 'me')."
  },
  "classroom.list_announcements": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "pageSize"
    ],
    "description": "List announcements posted to a course."
  },
  "classroom.list_courses": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseStates",
      "pageSize"
    ],
    "description": "List the account's Classroom courses (as teacher or student)."
  },
  "classroom.list_coursework": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "pageSize"
    ],
    "description": "List assignments/coursework for a course."
  },
  "classroom.list_invitations": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "userId"
    ],
    "description": "List pending invitations to join Classroom courses as teacher or student."
  },
  "classroom.list_students": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "pageSize"
    ],
    "description": "List students enrolled in a course."
  },
  "classroom.list_submissions": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId",
      "states",
      "pageSize"
    ],
    "description": "List every student's submission for one assignment (teacher view)."
  },
  "classroom.list_teachers": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "pageSize"
    ],
    "description": "List the teachers of a course."
  },
  "classroom.my_coursework": {
    "rw": "R",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId"
    ],
    "description": "List coursework assigned to the connected account across a course (student view)."
  },
  "classroom.patch_submission": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId",
      "submissionId",
      "draftGrade",
      "assignedGrade"
    ],
    "description": "Set the draft or assigned grade on one student submission (teacher)."
  },
  "classroom.return_submission": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId",
      "submissionId"
    ],
    "description": "Return one turned-in submission to the student (teacher)."
  },
  "classroom.update_announcement": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "announcementId",
      "text",
      "state"
    ],
    "description": "Change the text or state of an announcement."
  },
  "classroom.update_course": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "name",
      "section",
      "description",
      "room",
      "courseState"
    ],
    "description": "Change a Classroom course's name, section, description, room or state."
  },
  "classroom.update_course_material": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "materialId",
      "title",
      "description",
      "state",
      "topicId"
    ],
    "description": "Change the title, description, state or topic of a course material."
  },
  "classroom.update_coursework": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "courseWorkId",
      "title",
      "description",
      "state",
      "maxPoints",
      "topicId"
    ],
    "description": "Change the title, description, state, points or topic of an assignment."
  },
  "classroom.update_topic": {
    "rw": "W",
    "status": "supported",
    "service": "Google Classroom",
    "inputs": [
      "courseId",
      "topicId",
      "name"
    ],
    "description": "Change the name of a topic in a course."
  },
  "cloudai.analyze_entities": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "text",
      "languageCode"
    ],
    "description": "Find people, places, organizations and other entities in text with Cloud Natural Language."
  },
  "cloudai.analyze_syntax": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "text",
      "languageCode"
    ],
    "description": "Break text into tokens with parts of speech and dependency info using Cloud Natural Language."
  },
  "cloudai.batch_transcribe": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location",
      "recognizer",
      "audioUris",
      "languageCodes",
      "model"
    ],
    "description": "Start a Speech-to-Text v2 batch job for audio files in Cloud Storage (gs:// URIs). Returns a long-running operation to check later."
  },
  "cloudai.classify_text": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "text",
      "languageCode"
    ],
    "description": "Assign content categories to text with Cloud Natural Language."
  },
  "cloudai.detect_language": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location",
      "contents",
      "mimeType"
    ],
    "description": "Detect the language of one or more strings with Cloud Translation."
  },
  "cloudai.detect_speech": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location",
      "recognizer",
      "audioBase64",
      "languageCodes",
      "model",
      "autoDecoding"
    ],
    "description": "Transcribe inline base64 audio with Speech-to-Text v2 using a configured recognizer."
  },
  "cloudai.document_ai": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location",
      "processorId",
      "mimeType",
      "documentBase64",
      "fieldMask"
    ],
    "description": "Run a Document AI processor on an inline base64 PDF or image."
  },
  "cloudai.list_document_processors": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location"
    ],
    "description": "List the Document AI processors set up in a project and location."
  },
  "cloudai.list_recognizers": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location"
    ],
    "description": "List the Speech-to-Text v2 recognizers configured in a project."
  },
  "cloudai.list_translation_languages": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location",
      "displayLanguageCode"
    ],
    "description": "List the languages Cloud Translation supports, optionally with display names in another language."
  },
  "cloudai.list_voices": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "languageCode"
    ],
    "description": "List the Cloud Text-to-Speech voices available for a language."
  },
  "cloudai.moderate_text": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "text",
      "languageCode"
    ],
    "description": "Score text against safety categories with Cloud Natural Language moderation."
  },
  "cloudai.sentiment": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "text",
      "languageCode"
    ],
    "description": "Analyze sentiment and language syntax using Cloud Natural Language."
  },
  "cloudai.synthesize_speech": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "text",
      "ssml",
      "languageCode",
      "voiceName",
      "speakingRate",
      "audioEncoding"
    ],
    "description": "Convert text or SSML to audio with Cloud Text-to-Speech. Returns base64 audio content."
  },
  "cloudai.translate": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "projectId",
      "location",
      "sourceLanguageCode",
      "targetLanguageCode",
      "contents",
      "mimeType"
    ],
    "description": "Translate one or more strings with Cloud Translation Advanced."
  },
  "cloudai.vision_ocr": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud AI",
    "inputs": [
      "imageBase64",
      "features",
      "maxResults"
    ],
    "description": "Run Cloud Vision OCR or general image features against base64 image data."
  },
  "cloudstorage.get_bucket": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "bucket"
    ],
    "description": "Read the metadata and settings of one Cloud Storage bucket."
  },
  "cloudstorage.get_object": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "bucket",
      "object",
      "maxCharacters"
    ],
    "description": "Read an object from Cloud Storage as UTF-8 text when it is a text-like asset."
  },
  "cloudstorage.get_object_metadata": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "bucket",
      "object"
    ],
    "description": "Read the size, type and timestamps of one Cloud Storage object without downloading it."
  },
  "cloudstorage.list_buckets": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId",
      "maxResults"
    ],
    "description": "List the Cloud Storage buckets in a project."
  },
  "cloudstorage.list_objects": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "bucket",
      "prefix",
      "maxResults"
    ],
    "description": "List objects in a Cloud Storage bucket, optionally under a prefix."
  },
  "contacts.batch_get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceNames"
    ],
    "description": "Read up to 50 contacts by resource name in one call."
  },
  "contacts.create": {
    "rw": "W",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "givenName",
      "familyName",
      "email",
      "phone"
    ],
    "description": "Create a contact with a name and optional email and phone number."
  },
  "contacts.create_group": {
    "rw": "W",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "name"
    ],
    "description": "Create a contact group (label) by name."
  },
  "contacts.delete": {
    "rw": "W",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceName"
    ],
    "description": "Delete a contact by resource name (people/{id}). Only contacts you created or own can be deleted."
  },
  "contacts.delete_group": {
    "rw": "W",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceName"
    ],
    "description": "Delete a contact group. The contacts in it are kept."
  },
  "contacts.get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceName"
    ],
    "description": "Read one contact by resource name (people/{id})."
  },
  "contacts.get_group": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceName",
      "maxMembers"
    ],
    "description": "Read one contact group and its member resource names."
  },
  "contacts.list": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "maxResults"
    ],
    "description": "List the account's contacts."
  },
  "contacts.list_directory": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "maxResults"
    ],
    "description": "List people in the signed-in Google Workspace domain directory (requires a Workspace account)."
  },
  "contacts.list_groups": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "pageSize"
    ],
    "description": "List the account's contact groups (labels) with member counts."
  },
  "contacts.list_other": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "maxResults"
    ],
    "description": "List 'Other contacts' (people you interacted with but did not save)."
  },
  "contacts.modify_group_members": {
    "rw": "W",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceName",
      "add",
      "remove"
    ],
    "description": "Add and/or remove contacts (people/{id} names) from a contact group."
  },
  "contacts.search": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "query"
    ],
    "description": "Search contacts by name, email or phone."
  },
  "contacts.update": {
    "rw": "W",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "resourceName",
      "givenName",
      "familyName",
      "emails",
      "phones"
    ],
    "description": "Change a contact's name, email or phone. Fields you omit are left unchanged; a provided list replaces that field."
  },
  "custom_tools.call": {
    "rw": "W",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug",
      "operation",
      "args"
    ],
    "description": "Run one operation of a custom tool with its arguments. Secrets are injected by the server and never shown."
  },
  "custom_tools.create": {
    "rw": "W",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug",
      "title",
      "description",
      "spec"
    ],
    "description": "Create a tool for a free public API from a declarative spec: baseUrl, auth, operations, optional oauth and webhook, and a free attestation with a note on the free tier."
  },
  "custom_tools.delete": {
    "rw": "W",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug"
    ],
    "description": "Delete one custom tool, its webhook events and its secrets."
  },
  "custom_tools.get": {
    "rw": "R",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug"
    ],
    "description": "Read one custom tool's full spec (secrets are never included)."
  },
  "custom_tools.list": {
    "rw": "R",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [],
    "description": "List this account's custom tools with their operations."
  },
  "custom_tools.oauth_start": {
    "rw": "R",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug"
    ],
    "description": "Return a one-time link where the user connects their account for an OAuth-based custom tool."
  },
  "custom_tools.request_secret_link": {
    "rw": "R",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug",
      "name"
    ],
    "description": "Return a one-time link where the user types a secret such as an API key. Never ask the user to paste secrets into chat."
  },
  "custom_tools.webhook_events": {
    "rw": "R",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug",
      "limit"
    ],
    "description": "Read the most recent webhook events received for a custom tool."
  },
  "custom_tools.webhook_info": {
    "rw": "R",
    "status": "supported",
    "service": "Custom tools",
    "inputs": [
      "slug"
    ],
    "description": "Return the URL that the vendor should POST events to for this tool."
  },
  "daytona.archive_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "Archive a stopped sandbox to move its state into cheaper long-term storage. Archived sandboxes must be started again before use."
  },
  "daytona.create_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "language",
      "image"
    ],
    "description": "Create a new persistent Docker sandbox — a real Linux environment with a terminal, for one task or an ongoing project."
  },
  "daytona.create_session": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "sessionId"
    ],
    "description": "Create a named shell session inside a sandbox. Commands run in the session keep their working directory and environment between calls."
  },
  "daytona.delete_file": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "path"
    ],
    "description": "Permanently delete a file or folder at a path inside a sandbox."
  },
  "daytona.delete_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "Permanently delete a sandbox and its state. Sandboxes are not deleted automatically — clean up when a task is done."
  },
  "daytona.delete_session": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "sessionId"
    ],
    "description": "Close a named shell session inside a sandbox and end any process still running in it."
  },
  "daytona.download_file": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "path"
    ],
    "description": "Downloads a file's contents from a sandbox, base64-encoded — for pulling back results after running something."
  },
  "daytona.exec": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "command",
      "cwd",
      "timeoutSeconds"
    ],
    "description": "Run a real shell command inside an existing sandbox — the actual terminal-access capability."
  },
  "daytona.get_preview_url": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "port"
    ],
    "description": "Get a public preview URL for a web server running on a port inside a sandbox, so it can be opened in a browser."
  },
  "daytona.get_sandbox": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "Fetch one sandbox's details, including its current state, resources and labels."
  },
  "daytona.git_add": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "repoPath",
      "files"
    ],
    "description": "Stage files in a repository inside a sandbox so they can be committed."
  },
  "daytona.git_branches": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "repoPath"
    ],
    "description": "List the local branches of a repository inside a sandbox."
  },
  "daytona.git_clone": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "url",
      "path",
      "branch"
    ],
    "description": "Clone a public git repository into a folder inside a sandbox. Private repositories are not supported by this capability."
  },
  "daytona.git_commit": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "repoPath",
      "message",
      "authorName",
      "authorEmail"
    ],
    "description": "Create a commit from the staged changes in a repository inside a sandbox."
  },
  "daytona.git_pull": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "repoPath"
    ],
    "description": "Pull the latest changes from the remote into a repository inside a sandbox."
  },
  "daytona.git_push": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "repoPath"
    ],
    "description": "Push local commits from a repository inside a sandbox to its remote. Only works for remotes that accept unauthenticated pushes in this connector."
  },
  "daytona.git_status": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "repoPath"
    ],
    "description": "Show the current branch and which files are modified, staged or untracked in a repository inside a sandbox."
  },
  "daytona.list_files": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "path"
    ],
    "description": "List the files and folders at a path inside a sandbox."
  },
  "daytona.list_sandboxes": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [],
    "description": "List every sandbox currently running or stopped in your Daytona account."
  },
  "daytona.list_sessions": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "List the named shell sessions currently open inside a sandbox."
  },
  "daytona.resize_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [],
    "description": "Change a sandbox's CPU, memory or disk allocation. Values are whole numbers in the units Daytona uses (CPU cores, GiB of memory, GiB of disk)."
  },
  "daytona.run_code": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "code"
    ],
    "description": "Run a snippet of Python/JS/TS code inside an existing sandbox and get its output back directly."
  },
  "daytona.session_exec": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "sessionId",
      "command",
      "runAsync"
    ],
    "description": "Run a shell command in an existing named session. State such as cwd and exported variables persists across calls."
  },
  "daytona.start_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "Start a stopped sandbox so it can run commands again."
  },
  "daytona.stop_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "Stop a running sandbox. Its files are kept, but it stops consuming compute until started again."
  },
  "daytona.upload_file": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId",
      "path",
      "contentBase64"
    ],
    "description": "Uploads a file (base64-encoded content) into a sandbox at the given path — the piece needed to get a .zip (or any file) into the sandbox before running 'unzip' or any other command against it via daytona.exec."
  },
  "design_system.check_contrast": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "foregroundHex",
      "backgroundHex"
    ],
    "description": "Computes the WCAG 2.x contrast ratio between two hex colors and whether it passes AA and AAA for normal and large text."
  },
  "design_system.export_tokens_tailwind": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "brandColorHex"
    ],
    "description": "Returns the same type, spacing and brand color-ramp tokens as a Tailwind CSS v4 @theme block, ready to paste into a stylesheet."
  },
  "design_system.generate_motion_spec": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "preset",
      "durationMs"
    ],
    "description": "Generates a real CSS @keyframes animation for a named preset (fade-in, slide-up, scale-in, stagger-reveal, scroll-reveal), following 2026 CSS-first motion guidance (native scroll-driven animations preferred over JS where possible)."
  },
  "design_system.generate_scroll_sequence": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "object",
      "title"
    ],
    "description": "Generates a real, working HTML/CSS scroll sequence where an object's parts fly apart as the page scrolls (e.g. a phone disassembling) -- pure CSS Scroll-Driven Animations, no JS library, ready to render directly."
  },
  "design_system.generate_tokens": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "brandColorHex"
    ],
    "description": "Returns a real design token set (type scale, spacing scale, and a generated color ramp from a single brand color) as CSS custom properties and JSON."
  },
  "design_system.generate_wireframe": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "layout",
      "width",
      "height"
    ],
    "description": "Generates a labeled-region wireframe as SVG for a landing page, dashboard, or form layout, at a given canvas size."
  },
  "docs.append_text": {
    "rw": "W",
    "status": "supported",
    "service": "Google Docs",
    "inputs": [
      "documentId",
      "text"
    ],
    "description": "Append text to the end of a Google Doc."
  },
  "docs.batch_update": {
    "rw": "W",
    "status": "supported",
    "service": "Google Docs",
    "inputs": [
      "documentId",
      "requests",
      "writeControl"
    ],
    "description": "Apply a batchUpdate to a Google Doc with a full 'requests' array. Covers inserting and deleting text (insertText, deleteContentRange), paragraph and text styles (updateTextStyle, updateParagraphStyle), lists (createParagraphBullets), tables (insertTable, insertTableRow, updateTableCellStyle), images (insertInlineImage), page and section breaks, headers and footers, named ranges, and replaceAllText. Pass each request exactly as the Docs API describes it, e.g. { insertText: { location: { index: 1 }, text: 'Hello' } }. Indexes start at 1 for the body; call docs.get first to read current indexes."
  },
  "docs.create": {
    "rw": "W",
    "status": "supported",
    "service": "Google Docs",
    "inputs": [
      "title",
      "content",
      "parentFolderId"
    ],
    "description": "Create a Google Doc with an optional initial body of text. Returns the document id and its Drive link."
  },
  "docs.get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Docs",
    "inputs": [
      "documentId",
      "suggestionsViewMode"
    ],
    "description": "Get the full Docs API document resource, including element start/end indexes, styles, tables, lists, headers, footers and named ranges. Use it to find indexes before calling docs.batch_update."
  },
  "docs.read": {
    "rw": "R",
    "status": "supported",
    "service": "Google Docs",
    "inputs": [
      "documentId",
      "maxCharacters"
    ],
    "description": "Read a Google Doc's title and plain-text content."
  },
  "docs.replace_text": {
    "rw": "W",
    "status": "supported",
    "service": "Google Docs",
    "inputs": [
      "documentId",
      "find",
      "replace",
      "matchCase"
    ],
    "description": "Replace every occurrence of a string in a Google Doc."
  },
  "drive.copy": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "name",
      "parentFolderId",
      "description"
    ],
    "description": "Make a copy of a Drive file, optionally with a new name and in another folder."
  },
  "drive.create_comment": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "content"
    ],
    "description": "Add a comment to a Drive file."
  },
  "drive.create_folder": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "name",
      "parentFolderId"
    ],
    "description": "Create a Drive folder, optionally inside another folder."
  },
  "drive.create_permission": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "role",
      "type",
      "emailAddress",
      "domain",
      "allowFileDiscovery",
      "expirationTime",
      "sendNotificationEmail",
      "emailMessage",
      "transferOwnership"
    ],
    "description": "Grant access to a Drive file: a user, group, domain or anyone, with a role (owner, organizer, fileOrganizer, writer, commenter, reader). Can notify by email."
  },
  "drive.create_shared_drive": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "name"
    ],
    "description": "Create a new shared drive with the given name."
  },
  "drive.create_text_file": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "name",
      "content",
      "mimeType",
      "parentFolderId"
    ],
    "description": "Create a new Drive file from text content (multipart upload). Use mimeType text/plain, text/markdown or text/csv."
  },
  "drive.delete": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId"
    ],
    "description": "Permanently delete a Drive file or folder, bypassing the trash. This cannot be undone; prefer drive.trash."
  },
  "drive.delete_comment": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "commentId"
    ],
    "description": "Delete a comment on a Drive file."
  },
  "drive.delete_permission": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "permissionId"
    ],
    "description": "Remove one permission from a Drive file, revoking that access."
  },
  "drive.delete_revision": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "revisionId"
    ],
    "description": "Delete an old revision of a Drive file. The current revision cannot be deleted."
  },
  "drive.delete_shared_drive": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "driveId"
    ],
    "description": "Delete an empty shared drive. The drive must contain no files."
  },
  "drive.download": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "maxCharacters"
    ],
    "description": "Download the content of a binary or non-Google Drive file (PDF, image, video, uploaded file). Text types are returned as text; other types as base64. Google Docs/Sheets/Slides must use drive.export."
  },
  "drive.empty_trash": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [],
    "description": "Permanently delete every file in the trash. This cannot be undone."
  },
  "drive.export": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "mimeType",
      "maxCharacters"
    ],
    "description": "Export a Google Doc, Sheet, Slide or Drawing to any format Drive supports (e.g. application/pdf, text/csv, image/png, application/vnd.openxmlformats-officedocument.wordprocessingml.document). Text formats are returned as text; other formats as base64. Drive limits exports to 10 MB."
  },
  "drive.get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId"
    ],
    "description": "Fetch metadata for a single Drive file id."
  },
  "drive.get_about": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [],
    "description": "Get the signed-in user, storage quota and supported import/export formats."
  },
  "drive.get_permission": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "permissionId"
    ],
    "description": "Get one permission on a Drive file by its permission id."
  },
  "drive.get_revision": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "revisionId"
    ],
    "description": "Get metadata for one revision of a Drive file."
  },
  "drive.get_shared_drive": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "driveId"
    ],
    "description": "Get one shared drive's metadata, capabilities and restrictions."
  },
  "drive.list_comments": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "includeDeleted",
      "pageSize",
      "pageToken"
    ],
    "description": "List the comments on a Drive file, including resolved ones when asked."
  },
  "drive.list_permissions": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "pageSize",
      "pageToken"
    ],
    "description": "List who has access to a Drive file or shared drive item, and their roles."
  },
  "drive.list_revisions": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "pageSize",
      "pageToken"
    ],
    "description": "List the saved revisions (version history) of a Drive file, with paging."
  },
  "drive.list_shared_drives": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "query",
      "pageSize",
      "pageToken",
      "useDomainAdminAccess"
    ],
    "description": "List the shared drives the account is a member of, with paging."
  },
  "drive.move": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "targetFolderId"
    ],
    "description": "Move a Drive file into a different folder."
  },
  "drive.read_text": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "maxCharacters"
    ],
    "description": "Read a Drive file as plain text. Google Docs/Sheets/Slides are exported; plain-text and markdown files are downloaded directly."
  },
  "drive.search": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "query",
      "driveQuery",
      "maxResults"
    ],
    "description": "Search Drive files by free text or a Drive query string, newest first. Returns file ids usable by the docs/sheets/slides capabilities."
  },
  "drive.trash": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId"
    ],
    "description": "Move a Drive file to the trash (reversible with drive.untrash)."
  },
  "drive.untrash": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId"
    ],
    "description": "Restore a Drive file from the trash."
  },
  "drive.update_comment": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "commentId",
      "content"
    ],
    "description": "Change the text of an existing Drive file comment."
  },
  "drive.update_metadata": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "name",
      "description",
      "starred",
      "properties",
      "appProperties",
      "folderColorRgb",
      "copyRequiresWriterPermission",
      "writersCanShare",
      "viewersCanCopyContent",
      "keepRevisionForever"
    ],
    "description": "Change a file's name, description, starred flag, custom properties or sharing options without changing its content. Only the given fields change."
  },
  "drive.update_permission": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "permissionId",
      "role",
      "expirationTime",
      "removeExpiration",
      "transferOwnership"
    ],
    "description": "Change the role or expiry of an existing Drive permission."
  },
  "drive.update_revision": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId",
      "revisionId",
      "keepForever",
      "published",
      "publishAuto",
      "publishedOutsideDomain"
    ],
    "description": "Keep a revision forever or change its publish settings."
  },
  "drive.update_shared_drive": {
    "rw": "W",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "driveId",
      "name",
      "restrictions"
    ],
    "description": "Rename a shared drive or change its restrictions."
  },
  "driveactivity.query_filtered": {
    "rw": "R",
    "status": "supported",
    "service": "Drive Activity",
    "inputs": [
      "filter",
      "itemName",
      "ancestorName",
      "consolidationStrategy",
      "pageSize",
      "pageToken"
    ],
    "description": "List Drive activity matching a Drive Activity filter expression (for example only edits or only permission changes), with paging."
  },
  "driveactivity.recent": {
    "rw": "R",
    "status": "supported",
    "service": "Drive Activity",
    "inputs": [
      "itemName",
      "ancestorName",
      "pageSize"
    ],
    "description": "List recent activity across the whole Drive (or scoped to one item/ancestor folder)."
  },
  "flow.add_shot": {
    "rw": "W",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "projectId",
      "prompt",
      "render"
    ],
    "description": "Append a shot to a project, optionally starting its render immediately."
  },
  "flow.assemble": {
    "rw": "W",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "projectId"
    ],
    "description": "Produce an edit manifest (ordered clips with Drive links) for a project whose shots are rendered."
  },
  "flow.cancel_assembly": {
    "rw": "W",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "jobId"
    ],
    "description": "Mark a pending assembly job as failed so it stops showing as in progress."
  },
  "flow.create_project": {
    "rw": "W",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "title",
      "logline",
      "aspectRatio",
      "shots",
      "draftShotCount"
    ],
    "description": "Create a Drive-backed video project. Optionally let Gemini draft a shot list from the logline."
  },
  "flow.get_project": {
    "rw": "R",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "projectId"
    ],
    "description": "Read a Flow project, refreshing the status of any rendering shots."
  },
  "flow.list_projects": {
    "rw": "R",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [],
    "description": "List Flow-style projects created through Nexus."
  },
  "flow.render_project": {
    "rw": "W",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "projectId",
      "rerenderFailed"
    ],
    "description": "Start Veo renders for every shot that has not been rendered yet. Poll progress with flow.get_project."
  },
  "forms.add_question": {
    "rw": "W",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "formId",
      "title",
      "paragraph",
      "required",
      "index"
    ],
    "description": "Append a short-answer or paragraph question to a form."
  },
  "forms.batch_update": {
    "rw": "W",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "formId",
      "requests",
      "includeFormInResponse"
    ],
    "description": "Apply a batchUpdate to a Google Form with a full 'requests' array. Covers creating, updating, deleting, moving items (createItem, updateItem, deleteItem, moveItem) for every question type (multiple choice, checkboxes, dropdown, scale, date, time, file upload, grid, text, rating), section and image items, and updating the form title, description and settings (updateFormInfo, updateSettings such as quiz mode and response collection). Pass each request exactly as the Forms API describes it. Use forms.get first to read item ids and indexes."
  },
  "forms.create": {
    "rw": "W",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "title",
      "documentTitle"
    ],
    "description": "Create a Google Form with a title."
  },
  "forms.get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "formId"
    ],
    "description": "Read a form's structure and questions."
  },
  "forms.get_response": {
    "rw": "R",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "formId",
      "responseId"
    ],
    "description": "Get a single form response by its responseId, with every answer and the submission time."
  },
  "forms.list_responses": {
    "rw": "R",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "formId"
    ],
    "description": "List submitted responses for a form."
  },
  "forms.set_publish_settings": {
    "rw": "W",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [],
    "description": "Publish or unpublish a form and turn response acceptance on or off. Only the fields you pass are changed."
  },
  "gemini.count_tokens": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model"
    ],
    "description": "Count how many tokens a prompt would use on a Gemini model before running it."
  },
  "gemini.delete_file": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "name"
    ],
    "description": "Delete a file from the Gemini Files API. Files there also expire on their own after a set time."
  },
  "gemini.embed_text": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "text",
      "model",
      "taskType"
    ],
    "description": "Return the embedding vector for a piece of text from a Gemini embedding model."
  },
  "gemini.generate_image": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model"
    ],
    "description": "Generate an image from a prompt. Returns base64 image data that other capabilities (e.g. Drive upload) can consume."
  },
  "gemini.generate_json": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model",
      "schema"
    ],
    "description": "Run a prompt through a Gemini model and return the reply parsed as JSON. Optionally constrain the shape with a schema."
  },
  "gemini.generate_music": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [],
    "description": "Generate music from a prompt."
  },
  "gemini.generate_text": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model",
      "systemInstruction"
    ],
    "description": "Run a prompt through a Gemini model and return the generated text."
  },
  "gemini.generate_video": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [],
    "description": "Generate video from a prompt with Veo."
  },
  "gemini.get_model": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "model"
    ],
    "description": "Read the limits and supported methods of one Gemini model."
  },
  "gemini.grounded_search": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model"
    ],
    "description": "Ask a Gemini model a question grounded in live Google Search results. Returns the answer and the grounding metadata with its sources."
  },
  "gemini.list_files": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "pageSize"
    ],
    "description": "List files uploaded to the Gemini Files API for this API key."
  },
  "gemini.list_models": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "pageSize"
    ],
    "description": "List the Gemini models available to this API key, with their supported methods."
  },
  "github.add_collaborator": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "username",
      "permission"
    ],
    "description": "Invite a user to a repository with a permission level."
  },
  "github.add_deploy_key": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "title",
      "key",
      "read_only"
    ],
    "description": "Add an SSH public key as a deploy key."
  },
  "github.add_issue_comment": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "body"
    ],
    "description": "Add a comment to an issue or pull request conversation."
  },
  "github.add_labels_to_issue": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "labels"
    ],
    "description": "Add one or more labels to an issue or pull request."
  },
  "github.cancel_workflow_run": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "runId"
    ],
    "description": "Cancel an Actions run that is still in progress."
  },
  "github.comment_on_pull_request": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "body"
    ],
    "description": "Post a comment on a pull request (or an issue)."
  },
  "github.compare_commits": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "base",
      "head"
    ],
    "description": "Compare two refs: commits, files changed and status between base and head."
  },
  "github.create_branch": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "newBranch",
      "fromRef"
    ],
    "description": "Create a new branch from an existing ref (defaults to the repo's default branch)."
  },
  "github.create_commit_status": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "sha",
      "state",
      "context",
      "description",
      "target_url"
    ],
    "description": "Post a commit status (pending, success, failure or error) under a context name."
  },
  "github.create_gist": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "description",
      "public",
      "files"
    ],
    "description": "Create a gist from files: a map of filename to content."
  },
  "github.create_issue": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "title",
      "body",
      "labels",
      "assignees"
    ],
    "description": "Open a new issue with an optional body, labels and assignees."
  },
  "github.create_label": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name",
      "color",
      "description"
    ],
    "description": "Create a label with a name, hex colour (without #) and optional description."
  },
  "github.create_milestone": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "title",
      "description",
      "due_on"
    ],
    "description": "Create a milestone."
  },
  "github.create_or_update_file": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "path",
      "content",
      "edits",
      "message",
      "branch",
      "sha"
    ],
    "description": "Commit a file to a branch. Pass `content` to replace the whole file, or `edits` (a list of {find, replace}) to change only parts of an existing file: each `find` must appear exactly once in the current file, and the rest of the file is left as is. For a whole-file write to an existing file, pass the sha from github.read_file."
  },
  "github.create_org_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "org",
      "name",
      "description",
      "private"
    ],
    "description": "Create a repository inside an organization."
  },
  "github.create_pull_request": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "title",
      "head",
      "base",
      "body",
      "draft"
    ],
    "description": "Open a pull request from one branch into another."
  },
  "github.create_release": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "tag_name",
      "name",
      "body",
      "target_commitish",
      "draft",
      "prerelease"
    ],
    "description": "Publish a release from a tag. Set draft to keep it unpublished, or prerelease for a pre-release."
  },
  "github.create_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "name",
      "description",
      "org",
      "private",
      "autoInit"
    ],
    "description": "Create a new GitHub repository under the authenticated account (or an org it belongs to)."
  },
  "github.create_repo_variable": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name",
      "value"
    ],
    "description": "Create a repository Actions variable. Variables are visible, unlike secrets."
  },
  "github.create_review": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "event",
      "body"
    ],
    "description": "Approve, request changes on, or comment on a pull request. event is APPROVE, REQUEST_CHANGES or COMMENT."
  },
  "github.create_tag": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "tag",
      "sha"
    ],
    "description": "Create a lightweight tag pointing at a commit SHA."
  },
  "github.create_webhook": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "url",
      "events",
      "active",
      "secret_env"
    ],
    "description": "Add a webhook that POSTs chosen events to a URL. The signing secret is read from a server env var named by secret_env (optional)."
  },
  "github.delete_branch": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "branch"
    ],
    "description": "Delete a branch by name. Git refuses to delete the default branch."
  },
  "github.delete_branch_protection": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "branch"
    ],
    "description": "Remove all protection rules from a branch."
  },
  "github.delete_deploy_key": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "keyId"
    ],
    "description": "Remove a deploy key by its numeric id."
  },
  "github.delete_file": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "path",
      "sha",
      "message",
      "branch"
    ],
    "description": "Delete one file from a branch. Pass the file's sha from github.read_file."
  },
  "github.delete_gist": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "gist_id"
    ],
    "description": "Delete a gist."
  },
  "github.delete_label": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name"
    ],
    "description": "Delete a repository label."
  },
  "github.delete_milestone": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "Delete a milestone by number."
  },
  "github.delete_release": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "releaseId"
    ],
    "description": "Delete a release by its numeric id. The git tag is kept."
  },
  "github.delete_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "confirm"
    ],
    "description": "Permanently delete a repository. This cannot be undone. Set confirm to the exact full name, owner/repo, to proceed."
  },
  "github.delete_repo_secret": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name"
    ],
    "description": "Delete an Actions secret by name."
  },
  "github.delete_repo_variable": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name"
    ],
    "description": "Delete a repository Actions variable."
  },
  "github.delete_tag": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "tag"
    ],
    "description": "Delete a tag by name."
  },
  "github.delete_webhook": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "hook_id"
    ],
    "description": "Remove a webhook."
  },
  "github.dismiss_review": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "reviewId",
      "message"
    ],
    "description": "Dismiss a review on a pull request with a message."
  },
  "github.dispatch_workflow": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "workflow",
      "ref",
      "inputs"
    ],
    "description": "Start a workflow that has a workflow_dispatch trigger, on a branch, with optional inputs."
  },
  "github.enable_auto_merge": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "merge_method"
    ],
    "description": "Ask GitHub to merge a pull request automatically once its required checks pass and reviews are in. The repo must allow auto-merge. merge_method is MERGE, SQUASH or REBASE."
  },
  "github.fork_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "organization"
    ],
    "description": "Fork a repository into the authenticated account (or an org, if given)."
  },
  "github.get_authenticated_user": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [],
    "description": "Read the GitHub account the connector is signed in as."
  },
  "github.get_branch": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "branch"
    ],
    "description": "Read one branch and its head commit."
  },
  "github.get_branch_protection": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "branch"
    ],
    "description": "Read a branch's protection rules."
  },
  "github.get_collaborator_permission": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "username"
    ],
    "description": "Read one user's permission level on a repository."
  },
  "github.get_commit": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "ref"
    ],
    "description": "Read one commit: its message, author, and changed files."
  },
  "github.get_issue": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "Read one issue: its title, body, state, labels and assignees."
  },
  "github.get_latest_release": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "Read the latest published release."
  },
  "github.get_pages": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "Read a repository's GitHub Pages configuration."
  },
  "github.get_pull_request": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "Read one pull request: its state, branches, mergeability and merge status."
  },
  "github.get_release": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "releaseId"
    ],
    "description": "Read one release by its numeric id."
  },
  "github.get_repo": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "Read a repository's metadata (default branch, description, visibility, etc)."
  },
  "github.list_branches": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "perPage"
    ],
    "description": "List a repository's branches."
  },
  "github.list_check_runs": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "ref"
    ],
    "description": "List the check runs (CI results) for a ref."
  },
  "github.list_code_scanning_alerts": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List open code scanning alerts for a repository."
  },
  "github.list_collaborators": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List people with access to a repository."
  },
  "github.list_commit_statuses": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "ref"
    ],
    "description": "List the commit statuses posted for a ref."
  },
  "github.list_commits": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "sha",
      "perPage"
    ],
    "description": "List a branch's or ref's commits, newest first."
  },
  "github.list_contributors": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's contributors."
  },
  "github.list_dependabot_alerts": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List open dependency vulnerability alerts for a repository."
  },
  "github.list_deploy_keys": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's deploy keys."
  },
  "github.list_environments": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's deployment environments."
  },
  "github.list_files": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "path",
      "ref"
    ],
    "description": "List files and folders at a path in a repo (root if path is omitted)."
  },
  "github.list_forks": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's forks."
  },
  "github.list_gists": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [],
    "description": "List the authenticated user's gists."
  },
  "github.list_git_refs": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "namespace"
    ],
    "description": "List refs under a namespace such as heads or tags."
  },
  "github.list_issue_comments": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "List comments on an issue or pull request."
  },
  "github.list_issues": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "state",
      "perPage"
    ],
    "description": "List a repository's issues (pull requests excluded), filtered by state."
  },
  "github.list_labels": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's labels."
  },
  "github.list_languages": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List the languages used in a repository, with byte counts."
  },
  "github.list_milestones": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "state"
    ],
    "description": "List a repository's milestones."
  },
  "github.list_my_repos": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "visibility",
      "perPage"
    ],
    "description": "List every repository the authenticated token can see, including private ones — unlike browsing github.com/<user> unauthenticated, which only shows public repos."
  },
  "github.list_notifications": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "all"
    ],
    "description": "List the signed-in user's GitHub notifications."
  },
  "github.list_org_members": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "org"
    ],
    "description": "List members of an organization."
  },
  "github.list_orgs": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [],
    "description": "List organizations the authenticated user belongs to."
  },
  "github.list_pull_request_commits": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "List the commits in a pull request."
  },
  "github.list_pull_request_files": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "perPage"
    ],
    "description": "List the files changed in a pull request."
  },
  "github.list_pull_request_review_comments": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "List line-level review comments on a pull request."
  },
  "github.list_pull_requests": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "state",
      "perPage"
    ],
    "description": "List a repository's pull requests, filtered by state (open, closed or all)."
  },
  "github.list_releases": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "perPage"
    ],
    "description": "List a repository's releases, newest first."
  },
  "github.list_repo_secrets": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List the names of a repository's Actions secrets. Values are never shown."
  },
  "github.list_repo_variables": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's Actions variables (not secret)."
  },
  "github.list_reviews": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number"
    ],
    "description": "List reviews on a pull request."
  },
  "github.list_rulesets": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's rulesets (branch and tag rules)."
  },
  "github.list_tags": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "perPage"
    ],
    "description": "List a repository's tags."
  },
  "github.list_topics": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's topics."
  },
  "github.list_webhooks": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's webhooks."
  },
  "github.list_workflow_runs": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "workflow",
      "branch",
      "perPage"
    ],
    "description": "List recent Actions runs, optionally for one workflow file (e.g. ci.yml) or branch."
  },
  "github.list_workflows": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "List a repository's Actions workflows."
  },
  "github.mark_notifications_read": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [],
    "description": "Mark all notifications as read."
  },
  "github.merge_pull_request": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "merge_method",
      "commit_title",
      "commit_message",
      "sha"
    ],
    "description": "Merge an open pull request now. merge_method is merge, squash or rebase. Pass sha to refuse the merge if the head has changed since you read it."
  },
  "github.ping_webhook": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "hook_id"
    ],
    "description": "Send a test ping to a webhook."
  },
  "github.read_file": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "path",
      "ref"
    ],
    "description": "Read one file's decoded text content and its blob SHA (needed to update it later)."
  },
  "github.remove_collaborator": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "username"
    ],
    "description": "Remove a user's access to a repository."
  },
  "github.remove_label_from_issue": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "label"
    ],
    "description": "Remove one label from an issue or pull request."
  },
  "github.replace_topics": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "names"
    ],
    "description": "Replace a repository's topics. Pass the full list; an empty list clears them."
  },
  "github.request_reviewers": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "reviewers"
    ],
    "description": "Ask people to review a pull request."
  },
  "github.rerun_workflow_run": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "runId"
    ],
    "description": "Re-run a finished Actions run by its run id."
  },
  "github.search_code": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "query",
      "perPage"
    ],
    "description": "Search code across a repository (or org/user, if scoped in the query) using GitHub's code search syntax."
  },
  "github.search_issues": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "query",
      "perPage"
    ],
    "description": "Search issues and PRs with GitHub search syntax, for example repo:owner/repo is:open label:bug."
  },
  "github.search_repositories": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "query",
      "perPage"
    ],
    "description": "Search repositories with GitHub search syntax, for example user:Cksahu143 language:ts."
  },
  "github.set_branch_protection": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "branch",
      "rules"
    ],
    "description": "Replace a branch's protection rules. rules is the full GitHub protection object (required_status_checks, enforce_admins, required_pull_request_reviews, restrictions)."
  },
  "github.set_issue_lock": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "locked"
    ],
    "description": "Lock or unlock an issue or pull request conversation."
  },
  "github.set_repo_secret": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name",
      "value_env"
    ],
    "description": "Create or update an Actions secret. The value is read from a server environment variable named by value_env, so it never appears in chat. Example: value_env = MY_TOKEN."
  },
  "github.set_workflow_enabled": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "workflow",
      "enabled"
    ],
    "description": "Enable or disable a workflow file such as ci.yml."
  },
  "github.star_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "Star a repository as the authenticated user."
  },
  "github.submit_review": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "reviewId",
      "event",
      "body"
    ],
    "description": "Submit a pending review on a pull request as approve, request changes or comment."
  },
  "github.transfer_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "new_owner"
    ],
    "description": "Transfer a repository to another user or organization."
  },
  "github.unstar_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo"
    ],
    "description": "Remove the authenticated user's star from a repository."
  },
  "github.update_branch": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "branch",
      "sha",
      "force"
    ],
    "description": "Point a branch at a commit SHA. Set force to rewrite history (non-fast-forward)."
  },
  "github.update_gist": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "gist_id",
      "description",
      "files"
    ],
    "description": "Change a gist's description or files. Set a file's content to null to delete it."
  },
  "github.update_issue": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "title",
      "body",
      "state",
      "labels",
      "assignees"
    ],
    "description": "Change an issue's title, body, state (open or closed), labels or assignees."
  },
  "github.update_label": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name",
      "new_name",
      "color",
      "description"
    ],
    "description": "Rename or recolor a repository label."
  },
  "github.update_milestone": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "title",
      "description",
      "due_on",
      "state"
    ],
    "description": "Change a milestone's title, description, due date or state."
  },
  "github.update_pull_request": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "number",
      "title",
      "body",
      "base",
      "state"
    ],
    "description": "Change a pull request's title, body or base branch, or set state to open or closed (closing without merging, or reopening)."
  },
  "github.update_release": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "releaseId",
      "tag_name",
      "name",
      "body",
      "draft",
      "prerelease"
    ],
    "description": "Change a release's tag, name, notes, draft or prerelease flags."
  },
  "github.update_repo": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "description",
      "homepage",
      "private",
      "default_branch",
      "has_issues",
      "has_wiki",
      "has_projects"
    ],
    "description": "Change a repository's description, homepage, visibility (private), default branch, or feature switches (issues, wiki, projects). Does not delete it."
  },
  "github.update_repo_variable": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "name",
      "value"
    ],
    "description": "Change the value of an existing repository Actions variable."
  },
  "github.update_webhook": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "hook_id",
      "url",
      "events",
      "active"
    ],
    "description": "Change a webhook's URL, events, or active flag."
  },
  "gmail.batch_delete_messages": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageIds"
    ],
    "description": "Permanently delete up to 1000 messages in one request, bypassing the trash. This cannot be undone."
  },
  "gmail.batch_modify_messages": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageIds",
      "addLabelIds",
      "removeLabelIds"
    ],
    "description": "Add or remove labels on up to 1000 messages in one request."
  },
  "gmail.create_draft": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "to",
      "subject",
      "body",
      "cc",
      "replyToMessageId"
    ],
    "description": "Create a Gmail draft without sending it — safe for test/preview flows that shouldn't risk a real send."
  },
  "gmail.create_label": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "name",
      "labelListVisibility",
      "messageListVisibility",
      "backgroundColor",
      "textColor"
    ],
    "description": "Create a new mailbox label with optional visibility and colour settings."
  },
  "gmail.delete_draft": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "draftId"
    ],
    "description": "Delete a draft without sending it."
  },
  "gmail.delete_label": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "labelId"
    ],
    "description": "Delete a user label. Messages keep their other labels; system labels cannot be deleted."
  },
  "gmail.delete_message": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId"
    ],
    "description": "Permanently delete a message, bypassing the trash. This cannot be undone; prefer gmail.trash_message."
  },
  "gmail.delete_thread": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "threadId"
    ],
    "description": "Permanently delete a thread and all its messages, bypassing the trash. This cannot be undone."
  },
  "gmail.get_attachment": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId",
      "attachmentId"
    ],
    "description": "Download one attachment of a message. Returns its size and base64url-encoded data; use the attachmentId from the message payload."
  },
  "gmail.get_draft": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "draftId",
      "format"
    ],
    "description": "Get one draft with its message in the chosen Gmail API format."
  },
  "gmail.get_label": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "labelId"
    ],
    "description": "Get one label with its message and thread counts."
  },
  "gmail.get_message": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId",
      "format",
      "metadataHeaders"
    ],
    "description": "Get one message in any Gmail API format (minimal, metadata, full or raw) with the complete payload, headers and part tree."
  },
  "gmail.get_profile": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [],
    "description": "Get the account's email address, message and thread totals, and history id."
  },
  "gmail.get_thread": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "threadId",
      "format",
      "metadataHeaders"
    ],
    "description": "Get all messages in a conversation thread in one of the Gmail API formats."
  },
  "gmail.list_drafts": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "query",
      "includeSpamTrash",
      "maxResults",
      "pageToken"
    ],
    "description": "List drafts with ids, with an optional search query and paging."
  },
  "gmail.list_labels": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [],
    "description": "List the mailbox labels."
  },
  "gmail.list_messages": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "query",
      "labelIds",
      "includeSpamTrash",
      "maxResults",
      "pageToken"
    ],
    "description": "List raw message ids and thread ids matching a Gmail search query or label filter, with paging. Use gmail.get_message for details."
  },
  "gmail.list_threads": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "query",
      "labelIds",
      "includeSpamTrash",
      "maxResults",
      "pageToken"
    ],
    "description": "List conversation threads matching a Gmail search query or label filter, with paging."
  },
  "gmail.modify_labels": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId",
      "addLabelIds",
      "removeLabelIds"
    ],
    "description": "Add or remove labels on a message (archive with removeLabelIds: ['INBOX'])."
  },
  "gmail.modify_thread": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "threadId",
      "addLabelIds",
      "removeLabelIds"
    ],
    "description": "Add or remove labels on every message in a thread."
  },
  "gmail.read": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId",
      "maxCharacters"
    ],
    "description": "Read one Gmail message including its plain-text body."
  },
  "gmail.search": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "query",
      "maxResults"
    ],
    "description": "Search the mailbox using Gmail search syntax (e.g. 'from:alice has:attachment newer_than:7d') and return message summaries."
  },
  "gmail.send": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "to",
      "subject",
      "body",
      "cc",
      "replyToMessageId"
    ],
    "description": "Send a plain-text email from the connected account."
  },
  "gmail.send_draft": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "draftId"
    ],
    "description": "Send an existing draft. The draft is removed once sent."
  },
  "gmail.send_raw_message": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "raw",
      "threadId"
    ],
    "description": "Send an RFC 2822 message you have already built (HTML, attachments, custom headers). Pass the whole message base64url-encoded in raw."
  },
  "gmail.trash_message": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId"
    ],
    "description": "Move a message to the trash (reversible with gmail.untrash_message)."
  },
  "gmail.trash_thread": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "threadId"
    ],
    "description": "Move every message in a thread to the trash."
  },
  "gmail.untrash_message": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "messageId"
    ],
    "description": "Remove a message from the trash."
  },
  "gmail.untrash_thread": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "threadId"
    ],
    "description": "Remove every message in a thread from the trash."
  },
  "gmail.update_draft": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "draftId",
      "raw",
      "threadId"
    ],
    "description": "Replace the full content of an existing draft with a new RFC 2822 message, base64url-encoded in raw."
  },
  "gmail.update_label": {
    "rw": "W",
    "status": "supported",
    "service": "Gmail",
    "inputs": [
      "labelId",
      "name",
      "labelListVisibility",
      "messageListVisibility",
      "backgroundColor",
      "textColor"
    ],
    "description": "Rename a label or change its visibility or colour. Only the given fields change."
  },
  "huggingface.chat": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "model",
      "messages",
      "maxTokens",
      "temperature"
    ],
    "description": "Send a chat conversation to a hosted language model through Hugging Face's OpenAI-compatible router and get the reply. Only works for models a provider currently serves."
  },
  "huggingface.embed": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "model",
      "inputs"
    ],
    "description": "Turn one or more texts into embedding vectors with a feature-extraction model, for search or similarity."
  },
  "huggingface.generate_image": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "prompt"
    ],
    "description": "Text-to-image using Stable Diffusion XL, via Hugging Face's free Inference API."
  },
  "huggingface.get_dataset_info": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "datasetId"
    ],
    "description": "Get a dataset's metadata from the Hub: tags, downloads, likes and files."
  },
  "huggingface.get_model_info": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "modelId"
    ],
    "description": "Get a model's metadata from the Hub: tags, pipeline task, downloads, likes and files."
  },
  "huggingface.run_model": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "model",
      "input",
      "timeoutMs"
    ],
    "description": "Escape hatch: run any Hugging Face model id via the Inference Providers router, for models not covered by the specific capabilities above. Only works if at least one provider has deployed that model — check the model's page on huggingface.co for a working 'Inference Providers' widget before relying on it. Good candidates for text-to-audio/music currently include models like stabilityai/stable-audio-open-1.0; facebook/musicgen-small is NOT provider-hosted as of this writing."
  },
  "huggingface.search_datasets": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "search",
      "limit"
    ],
    "description": "Search the Hugging Face Hub for datasets by keyword."
  },
  "huggingface.search_models": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "search",
      "pipelineTag",
      "limit"
    ],
    "description": "Search the Hugging Face Hub for models by keyword, optionally filtered by pipeline task (e.g. text-to-image)."
  },
  "image.edit": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Image generation (Imagen + Gemini)",
    "inputs": [
      "prompt",
      "driveFileId",
      "imageBase64",
      "imageMimeType",
      "model",
      "saveToDrive",
      "driveFolderId",
      "returnBase64"
    ],
    "description": "Edit an existing image with an instruction. Provide the source as a Drive file id or base64."
  },
  "image.generate": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Image generation (Imagen + Gemini)",
    "inputs": [
      "prompt",
      "count",
      "aspectRatio",
      "engine",
      "model",
      "saveToDrive",
      "driveFolderId",
      "returnBase64"
    ],
    "description": "Generate one or more images from a prompt. Results are stored in Drive and returned as asset links; set returnBase64 for inline bytes."
  },
  "image.variations": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Image generation (Imagen + Gemini)",
    "inputs": [
      "driveFileId",
      "prompt",
      "count",
      "model",
      "saveToDrive",
      "driveFolderId"
    ],
    "description": "Create variations of an existing image, optionally steered by a prompt."
  },
  "keep.create_note": {
    "rw": "R",
    "status": "unsupported",
    "service": "Google Keep",
    "inputs": [],
    "description": "Would create a Google Keep note, if a consumer API existed."
  },
  "keep.list_notes": {
    "rw": "R",
    "status": "unsupported",
    "service": "Google Keep",
    "inputs": [],
    "description": "Would list Google Keep notes, if a consumer API existed."
  },
  "meet.create_space": {
    "rw": "W",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [],
    "description": "Create a Meet space and return its joinable meeting URI."
  },
  "meet.end_active_conference": {
    "rw": "W",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "space"
    ],
    "description": "End the live conference in a Meet space that this connector created."
  },
  "meet.get_conference_record": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "conferenceRecordId"
    ],
    "description": "Read one conference record (a single meeting instance) by id."
  },
  "meet.get_space": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "space"
    ],
    "description": "Read a Meet space by name (spaces/{id}) or meeting code."
  },
  "meet.list_conference_records": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "filter",
      "pageSize"
    ],
    "description": "List past and current meetings (conference records) the account can see, optionally filtered (for example by space or start time)."
  },
  "meet.list_participant_sessions": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "conferenceRecordId",
      "participantId",
      "pageSize"
    ],
    "description": "List the join and leave sessions of one participant in a conference record."
  },
  "meet.list_participants": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "conferenceRecordId",
      "pageSize"
    ],
    "description": "List who joined a conference record."
  },
  "meet.list_recordings": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "conferenceRecordId"
    ],
    "description": "List the recordings produced for a conference record."
  },
  "meet.list_transcript_entries": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "conferenceRecordId",
      "transcriptId",
      "pageSize"
    ],
    "description": "Read the spoken-text entries of one transcript, in order."
  },
  "meet.list_transcripts": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "conferenceRecordId"
    ],
    "description": "List the transcripts produced for a conference record."
  },
  "meet.live_control": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [],
    "description": "Mute, admit or caption participants during a live meeting."
  },
  "meet.update_space": {
    "rw": "W",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [
      "space",
      "accessType",
      "entryPointAccess"
    ],
    "description": "Change who can join a Meet space (access type) or how people enter it. Only spaces created by this connector can be changed."
  },
  "memory.recall": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "question"
    ],
    "description": "Read back what has been remembered. With a question, answers grounded strictly in the memory log with citations; without one, returns the raw log."
  },
  "memory.remember": {
    "rw": "W",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "content",
      "tag"
    ],
    "description": "Save a fact/preference/instruction for later. Auto-creates a 'Memory' notebook and a single append-only 'Memory Log' source the first time this is called, then appends a timestamped entry to it on every call after. This is real persistence in Nexus's own database — no separate Google account involved."
  },
  "music.generate": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Music generation (Lyria on Vertex AI)",
    "inputs": [
      "prompt",
      "negativePrompt",
      "count",
      "seed",
      "model",
      "saveToDrive",
      "driveFolderId"
    ],
    "description": "Generate instrumental music from a text prompt. Tracks are saved to Drive and returned as asset links."
  },
  "music.list_jobs": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Music generation (Lyria on Vertex AI)",
    "inputs": [
      "limit"
    ],
    "description": "List recent music generations for the connected account."
  },
  "music_system.generate_chord_progression": {
    "rw": "R",
    "status": "supported",
    "service": "Music System",
    "inputs": [
      "key",
      "progression",
      "secondsPerChord"
    ],
    "description": "Generates a real diatonic chord progression (e.g. I-V-vi-IV) in a given key, as playable note events."
  },
  "music_system.generate_chord_voicing": {
    "rw": "R",
    "status": "supported",
    "service": "Music System",
    "inputs": [
      "root",
      "quality",
      "inversion"
    ],
    "description": "Returns the notes of one chord (major, minor, diminished, augmented, dominant 7, major 7, minor 7) from a root, in a chosen inversion and octave, as note names and MIDI numbers."
  },
  "music_system.generate_drum_pattern": {
    "rw": "R",
    "status": "supported",
    "service": "Music System",
    "inputs": [
      "style",
      "bpm"
    ],
    "description": "Generates a real 16-step drum pattern (kick/snare/hihat) for a named style."
  },
  "music_system.generate_instrument_phrase": {
    "rw": "R",
    "status": "supported",
    "service": "Music System",
    "inputs": [
      "instrument",
      "key",
      "style",
      "bpm"
    ],
    "description": "Generates a playable phrase for guitar, piano, or tabla. Guitar/piano return pitched note events (a simple arpeggio or block chord); tabla returns a real named bol pattern (theka)."
  },
  "music_system.generate_scale": {
    "rw": "R",
    "status": "supported",
    "service": "Music System",
    "inputs": [
      "key",
      "scale"
    ],
    "description": "Returns the notes of a scale or mode (major, natural minor, dorian, mixolydian, major or minor pentatonic, blues) starting from a root, one octave, as note names and MIDI numbers."
  },
  "notebook.add_source": {
    "rw": "W",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId",
      "driveFileId",
      "text",
      "title"
    ],
    "description": "Add a Drive file (Doc, Slides, Sheet, text, CSV, Markdown) or pasted text to a notebook. Text is extracted and cached for grounding."
  },
  "notebook.ask": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId",
      "question"
    ],
    "description": "Answer a question strictly from a notebook's sources, with [S#] citations back to each source."
  },
  "notebook.create": {
    "rw": "W",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "title",
      "description",
      "driveFolderId"
    ],
    "description": "Create a grounded notebook, optionally scoped to a Drive folder."
  },
  "notebook.delete_source": {
    "rw": "W",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId",
      "sourceId"
    ],
    "description": "Remove one source from a notebook."
  },
  "notebook.get": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId"
    ],
    "description": "Read one notebook's details and its full source list (previously created notebooks included)."
  },
  "notebook.google.add_source": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [],
    "description": "Add a URL or pasted text as a source to a Google account NotebookLM notebook."
  },
  "notebook.google.artifact_download": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId",
      "artifactId",
      "type"
    ],
    "description": "Download a finished Studio artifact as base64. Limited to 20 MB. Returns { artifactId, type, size, contentBase64 }."
  },
  "notebook.google.artifact_generate": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId",
      "type",
      "prompt",
      "format",
      "length",
      "language",
      "style",
      "stylePrompt",
      "kind",
      "instructions",
      "append",
      "quantity",
      "difficulty",
      "orientation",
      "detail",
      "sources"
    ],
    "description": "Start generating a Studio artifact from a Google account notebook. Types: audio, video, slide-deck, mind-map, report, flashcards, quiz, infographic. This returns a task_id immediately; poll it with notebook.google.artifact_status."
  },
  "notebook.google.artifact_list": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId"
    ],
    "description": "List the Studio artifacts (audio overviews, slide decks, videos and so on) that exist in a Google account NotebookLM notebook."
  },
  "notebook.google.artifact_status": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId",
      "artifactId"
    ],
    "description": "Check whether a Studio artifact has finished generating. Returns status pending while it is still running."
  },
  "notebook.google.ask": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId",
      "question"
    ],
    "description": "Ask a question to a Google account NotebookLM notebook. The answer is grounded in that notebook's sources."
  },
  "notebook.google.create": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "title"
    ],
    "description": "Create a new notebook in the user's Google account NotebookLM."
  },
  "notebook.google.get": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId"
    ],
    "description": "Get a Google account NotebookLM notebook with its sources."
  },
  "notebook.google.list": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [],
    "description": "List the user's Google account NotebookLM notebooks. Use this for the user's own notebooks; use notebook.list for built-in Nexus notebooks and memory."
  },
  "notebook.google.make_comic": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId"
    ],
    "description": "Write a short comic about a Google account notebook's sources and return it as a self-contained HTML page. Uses only the notebook chat and local rendering, with no paid image API. Publish the returned html as an artifact to share it."
  },
  "notebook.google.make_site": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId"
    ],
    "description": "Write a one-page website about a Google account notebook's sources and return it as a self-contained HTML page. Uses only the notebook chat and local rendering. Publish the returned html as an artifact to share it."
  },
  "notebook.google.source_text": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "notebookId",
      "sourceId"
    ],
    "description": "Get the full indexed text of one source in a Google account NotebookLM notebook."
  },
  "notebook.import_folder": {
    "rw": "W",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId",
      "driveFolderId",
      "maxFiles"
    ],
    "description": "Add every readable file in a Drive folder to a notebook as sources."
  },
  "notebook.list": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [],
    "description": "List notebooks with their source counts."
  },
  "notebook.summarize": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId",
      "style"
    ],
    "description": "Produce a briefing of a notebook's sources: key points, themes and open questions."
  },
  "notebook.update": {
    "rw": "W",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId",
      "title",
      "description",
      "driveFolderId"
    ],
    "description": "Edit an existing notebook's title, description, or linked Drive folder."
  },
  "notebook_enterprise.add_sources": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "notebookId",
      "sources"
    ],
    "description": "Add Google Docs, Slides, raw text, web pages or YouTube videos as real Notebook Enterprise sources."
  },
  "notebook_enterprise.audio_overview": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "notebookId",
      "sourceIds",
      "episodeFocus",
      "languageCode"
    ],
    "description": "Generate the real Notebook Enterprise audio overview from all sources or selected source ids."
  },
  "notebook_enterprise.batch_delete": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "names"
    ],
    "description": "Delete several Gemini Notebook Enterprise notebooks in one call. Pass their full resource names."
  },
  "notebook_enterprise.create": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "title"
    ],
    "description": "Create a real Gemini Notebook Enterprise notebook in Google Cloud."
  },
  "notebook_enterprise.delete_audio_overview": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "notebookId",
      "audioOverviewId"
    ],
    "description": "Delete an existing Notebook Enterprise audio overview."
  },
  "notebook_enterprise.get": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "notebookId"
    ],
    "description": "Retrieve a Gemini Notebook Enterprise notebook by id."
  },
  "notebook_enterprise.get_source": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "notebookId",
      "sourceId"
    ],
    "description": "Retrieve source metadata and ingestion status."
  },
  "notebook_enterprise.list": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location"
    ],
    "description": "List recently viewed Gemini Notebook Enterprise notebooks."
  },
  "notebook_enterprise.share": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Gemini Notebook Enterprise",
    "inputs": [
      "projectId",
      "location",
      "notebookId",
      "body"
    ],
    "description": "Share a Gemini Notebook Enterprise notebook. The request body is passed through to the API unchanged."
  },
  "notebooklm.add_source": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "notebookId",
      "type",
      "value",
      "title"
    ],
    "description": "Add a URL or pasted text source to a real NotebookLM notebook."
  },
  "notebooklm.ask": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "question",
      "notebookId",
      "sessionId",
      "sourceFormat",
      "showBrowser"
    ],
    "description": "Ask a question against a real NotebookLM notebook with NotebookLM grounding/citations."
  },
  "notebooklm.download_audio": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "notebookId",
      "destinationDir"
    ],
    "description": "Download the latest Audio Overview through the remote MCP server."
  },
  "notebooklm.generate_audio": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "notebookId",
      "customPrompt"
    ],
    "description": "Generate an Audio Overview in a real NotebookLM notebook."
  },
  "notebooklm.get_health": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [],
    "description": "Return the remote NotebookLM MCP server health/authentication status."
  },
  "notebooklm.get_notebook": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "notebookId"
    ],
    "description": "Read metadata and source information for a NotebookLM notebook."
  },
  "notebooklm.list_notebooks": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [],
    "description": "List notebooks visible to the authenticated NotebookLM session."
  },
  "notebooklm.re_auth": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "showBrowser"
    ],
    "description": "Reset the remote NotebookLM browser session and begin a fresh authentication flow."
  },
  "notebooklm.setup_auth": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "showBrowser"
    ],
    "description": "Start the NotebookLM MCP browser authentication flow on the remote MCP host."
  },
  "notebooklm_steel.get_health": {
    "rw": "R",
    "status": "partial",
    "service": "NotebookLM (your Steel login)",
    "inputs": [],
    "description": "Opens the saved NotebookLM login in a real (throwaway) browser session and reports whether it's still authenticated, based on whether Google bounced it to a login page."
  },
  "notebooklm_steel.list_notebooks": {
    "rw": "R",
    "status": "partial",
    "service": "NotebookLM (your Steel login)",
    "inputs": [],
    "description": "Lists notebooks visible on the NotebookLM homepage for the connected account, read from real notebook links (/notebook/<id>) on the live page."
  },
  "replicate.cancel_prediction": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "predictionId"
    ],
    "description": "Cancel a prediction that is still starting or running."
  },
  "replicate.create_prediction": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "version",
      "input",
      "webhook"
    ],
    "description": "Start a prediction on a specific model version without waiting for it to finish. Returns a prediction id to check with replicate.get_prediction."
  },
  "replicate.generate_image": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "prompt",
      "model",
      "aspectRatio"
    ],
    "description": "Text-to-image using Flux (default) or Stable Diffusion XL."
  },
  "replicate.generate_music": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "prompt",
      "durationSeconds"
    ],
    "description": "Text-to-music using Meta's MusicGen. 8–30 second instrumental clips."
  },
  "replicate.generate_song": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "lyrics",
      "styleDescription"
    ],
    "description": "ACE-Step: generates a complete song with vocals from lyrics and a style description, in roughly 20 seconds."
  },
  "replicate.generate_video": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "imageUrl"
    ],
    "description": "Image-to-video using Stable Video Diffusion — animates a still image into a short clip."
  },
  "replicate.get_collection": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "slug"
    ],
    "description": "Get one curated collection by its slug, including the models it contains."
  },
  "replicate.get_model": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "owner",
      "name"
    ],
    "description": "Get a public model's details: description, visibility, run count and latest version."
  },
  "replicate.get_prediction": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "predictionId"
    ],
    "description": "Check the status and output of a prediction by id."
  },
  "replicate.list_collections": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "cursor"
    ],
    "description": "List Replicate's curated collections of models (for example, text-to-image or audio models)."
  },
  "replicate.list_model_versions": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "owner",
      "name",
      "cursor"
    ],
    "description": "List the published versions of a model, newest first, with their ids and creation dates."
  },
  "replicate.list_predictions": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "cursor"
    ],
    "description": "List your recent predictions, newest first. Pass the cursor from a previous response to get the next page."
  },
  "replicate.run_model": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Replicate",
    "inputs": [
      "owner",
      "name",
      "input"
    ],
    "description": "Escape hatch: run any public Replicate model by owner/name with raw input, for models not covered by the specific capabilities above."
  },
  "sheets.append_rows": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "range",
      "values"
    ],
    "description": "Append rows after the last row of a range or table."
  },
  "sheets.batch_clear_values": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "ranges"
    ],
    "description": "Clear the values of several A1 ranges in one request."
  },
  "sheets.batch_get_values": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "ranges",
      "majorDimension",
      "valueRenderOption",
      "dateTimeRenderOption"
    ],
    "description": "Read cell values from several A1 ranges in one request, with optional render and dimension settings."
  },
  "sheets.batch_update": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "requests",
      "includeSpreadsheetInResponse",
      "responseRanges",
      "responseIncludeGridData"
    ],
    "description": "Run a batchUpdate on a spreadsheet with a full 'requests' array. Covers adding, deleting, renaming, duplicating and moving sheets; cell formatting; merges; conditional formatting; data validation; named and protected ranges; filters; charts; pivot tables; and more. Pass each request exactly as the Sheets API describes it (e.g. { addSheet: { properties: { title: 'Data' } } })."
  },
  "sheets.batch_update_values": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "valueInputOption",
      "data",
      "includeValuesInResponse"
    ],
    "description": "Write values to several A1 ranges in one request. Each entry needs a 'range' and a 'values' 2D array (plus optional 'majorDimension')."
  },
  "sheets.clear_range": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "range"
    ],
    "description": "Clear the values of an A1 range while keeping its formatting and any data validation."
  },
  "sheets.copy_sheet_to": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "sheetId",
      "destinationSpreadsheetId"
    ],
    "description": "Copy one tab (by its numeric sheetId) into another spreadsheet. Returns the copied sheet's properties."
  },
  "sheets.create": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "title",
      "sheetTitle"
    ],
    "description": "Create a spreadsheet with an optional first sheet title."
  },
  "sheets.describe": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId"
    ],
    "description": "List the tabs (sheet names, ids and grid sizes) of a spreadsheet."
  },
  "sheets.developer_metadata_get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "metadataId"
    ],
    "description": "Get one piece of developer metadata (hidden key/value tag) by its numeric id."
  },
  "sheets.developer_metadata_search": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "dataFilters"
    ],
    "description": "Find developer metadata (hidden key/value tags on rows, columns, sheets or the spreadsheet) that match data filters."
  },
  "sheets.get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "ranges",
      "includeGridData"
    ],
    "description": "Get the full spreadsheet resource (named ranges, sheets, charts, formatting metadata). Optionally include cell data for specific ranges."
  },
  "sheets.get_by_data_filter": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "dataFilters",
      "includeGridData"
    ],
    "description": "Get only the parts of a spreadsheet that match developer metadata or A1/grid data filters. Pass 'dataFilters' as the Sheets API DataFilter objects."
  },
  "sheets.read_range": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "range"
    ],
    "description": "Read cell values from an A1 range such as 'Sheet1!A1:D50'."
  },
  "sheets.values_batch_clear_by_data_filter": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "dataFilters"
    ],
    "description": "Clear the values of every range matched by one or more data filters."
  },
  "sheets.values_batch_get_by_data_filter": {
    "rw": "R",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "dataFilters",
      "majorDimension",
      "valueRenderOption",
      "dateTimeRenderOption"
    ],
    "description": "Read cell values for every range matched by one or more data filters (A1 ranges, grid ranges or developer metadata)."
  },
  "sheets.values_batch_update_by_data_filter": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "valueInputOption",
      "data",
      "includeValuesInResponse"
    ],
    "description": "Write values to every range matched by data filters. Each entry needs a 'dataFilter' and a 'values' 2D array (plus optional 'majorDimension')."
  },
  "sheets.write_range": {
    "rw": "W",
    "status": "supported",
    "service": "Google Sheets",
    "inputs": [
      "spreadsheetId",
      "range",
      "values"
    ],
    "description": "Overwrite cell values in an A1 range with a 2D array of values."
  },
  "slides.add_slide": {
    "rw": "W",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId",
      "title",
      "body"
    ],
    "description": "Append a slide using the TITLE_AND_BODY layout and fill in its title and body text."
  },
  "slides.batch_update": {
    "rw": "W",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId",
      "requests",
      "writeControl"
    ],
    "description": "Apply a batchUpdate to a Google Slides presentation with a full 'requests' array. Covers creating and duplicating slides (createSlide, duplicateObject), shapes and text boxes (createShape, insertText, deleteText, updateTextStyle, updateParagraphStyle), images (createImage), tables (createTable), lines (createLine), videos, speaker notes, page background and properties (updatePageProperties), reordering (updateSlidesPosition), and deleting any object (deleteObject). Pass each request exactly as the Slides API describes it, e.g. { createSlide: { slideLayoutReference: { predefinedLayout: 'BLANK' } } }. Use slides.get_presentation or slides.get_page first to read objectIds."
  },
  "slides.create": {
    "rw": "W",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "title"
    ],
    "description": "Create an empty Google Slides presentation."
  },
  "slides.get_page": {
    "rw": "R",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId",
      "pageObjectId"
    ],
    "description": "Get one page (slide, layout, master or notes page) by its objectId, including all of its page elements with their positions and styles."
  },
  "slides.get_presentation": {
    "rw": "R",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId",
      "fields"
    ],
    "description": "Get the full Slides API presentation resource: page size, masters, layouts, slides and every page element with its objectId. Use it to find ids before calling slides.batch_update. Optionally pass a 'fields' mask to limit the response."
  },
  "slides.get_thumbnail": {
    "rw": "R",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId",
      "pageObjectId",
      "mimeType",
      "thumbnailSize"
    ],
    "description": "Get a rendered thumbnail image of one page. Returns a short-lived contentUrl to the image (PNG by default)."
  },
  "slides.read": {
    "rw": "R",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId"
    ],
    "description": "Read slide ids and their text content."
  },
  "slides.replace_text": {
    "rw": "W",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "presentationId",
      "find",
      "replace"
    ],
    "description": "Replace every occurrence of a string across the presentation."
  },
  "steel_browser.create_session": {
    "rw": "W",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "profileId"
    ],
    "description": "Start an empty live browser session without navigating anywhere. Returns steelSessionId and a liveViewUrl. Use run_actions with those ids to drive it."
  },
  "steel_browser.end_session": {
    "rw": "W",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "steelSessionId"
    ],
    "description": "Releases a session on Steel. Pass the steelSessionId from a run_actions response."
  },
  "steel_browser.get_cookies": {
    "rw": "R",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "steelSessionId"
    ],
    "description": "Return the cookies currently held by a live Steel browser session."
  },
  "steel_browser.get_session": {
    "rw": "R",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "steelSessionId"
    ],
    "description": "Get one Steel browser session's status and details by id."
  },
  "steel_browser.list_sessions": {
    "rw": "R",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [],
    "description": "List your Steel browser sessions, including ones that are still running."
  },
  "steel_browser.pdf": {
    "rw": "R",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "url"
    ],
    "description": "Render a page to PDF using Steel's rendering, without opening an interactive session."
  },
  "steel_browser.run_actions": {
    "rw": "W",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "url",
      "steelSessionId",
      "steelWebsocketUrl",
      "profileId",
      "steps"
    ],
    "description": "Starts a fresh live browser session (or reuses one if steelSessionId + steelWebsocketUrl from a PRIOR run_actions response are passed back in) and runs an ordered list of actions against it in a single call: navigate, click, type, wait, or read. Returns a liveViewUrl to open in its own tab to watch, plus the outcome of any 'read' steps, plus steelSessionId/steelWebsocketUrl to continue the SAME session in a later call. Max 12 steps per call."
  },
  "steel_browser.screenshot": {
    "rw": "R",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "url",
      "fullPage"
    ],
    "description": "Take a screenshot of a page using Steel's rendering, without opening an interactive session."
  },
  "steel_browser.set_cookies": {
    "rw": "W",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "steelSessionId",
      "cookies"
    ],
    "description": "Add cookies to a live Steel browser session before running actions in it."
  },
  "tasks.clear_completed": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId"
    ],
    "description": "Hide all completed tasks in a task list. They remain retrievable with showHidden; they are not deleted."
  },
  "tasks.complete_task": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "taskId"
    ],
    "description": "Mark a task as completed."
  },
  "tasks.create_task": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "title",
      "notes",
      "due"
    ],
    "description": "Create a task with an optional note and RFC3339 due date."
  },
  "tasks.create_tasklist": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "title"
    ],
    "description": "Create a new, named task list (as opposed to using the existing default list)."
  },
  "tasks.delete_task": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "taskId"
    ],
    "description": "Delete a task from a task list. This cannot be undone."
  },
  "tasks.delete_tasklist": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId"
    ],
    "description": "Delete a task list and all tasks in it. This cannot be undone."
  },
  "tasks.get_task": {
    "rw": "R",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "taskId"
    ],
    "description": "Get one task with its status, notes, due date, parent and links."
  },
  "tasks.get_tasklist": {
    "rw": "R",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId"
    ],
    "description": "Get one task list's id, title and last update time."
  },
  "tasks.insert_task": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "title",
      "notes",
      "due",
      "status",
      "parent",
      "previous"
    ],
    "description": "Create a task with full options: status, completion, parent task and position among siblings (previous task). Use tasks.create_task for simple tasks."
  },
  "tasks.list_lists": {
    "rw": "R",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [],
    "description": "List the account's task lists."
  },
  "tasks.list_tasks": {
    "rw": "R",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "showCompleted",
      "maxResults"
    ],
    "description": "List tasks in a task list (use '@default' for the default list)."
  },
  "tasks.move_task": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "taskId",
      "parent",
      "previous",
      "destinationTaskListId"
    ],
    "description": "Reposition a task within its list, under a new parent or after a sibling, or move it to another task list."
  },
  "tasks.update_task": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "taskId",
      "title",
      "notes",
      "due",
      "status",
      "hidden"
    ],
    "description": "Change a task's title, notes, due date, status (needsAction or completed) or hidden flag. Only the given fields change; set status to needsAction to reopen a completed task."
  },
  "tasks.update_tasklist": {
    "rw": "W",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [
      "taskListId",
      "title"
    ],
    "description": "Change the title of an existing task list."
  },
  "video.cancel": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Video generation (Veo)",
    "inputs": [
      "jobId"
    ],
    "description": "Ask Veo to cancel a running video generation and mark the Nexus job as failed. Finished clips are not affected."
  },
  "video.generate": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Video generation (Veo)",
    "inputs": [
      "prompt",
      "model",
      "aspectRatio",
      "negativePrompt",
      "imageBase64",
      "imageMimeType",
      "saveToDrive",
      "driveFolderId"
    ],
    "description": "Start a Veo video generation from a text prompt (and optional first-frame image). Returns a jobId — poll it with video.status."
  },
  "video.list_jobs": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Video generation (Veo)",
    "inputs": [
      "limit"
    ],
    "description": "List recent video generation jobs for the connected account."
  },
  "video.status": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Video generation (Veo)",
    "inputs": [
      "jobId"
    ],
    "description": "Poll a video job. When Veo has finished, the clip is uploaded to Drive and returned as an asset link."
  },
  "youtube.add_playlist_item": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistId",
      "videoId",
      "position"
    ],
    "description": "Append a video to a playlist, optionally at a given position."
  },
  "youtube.comment_on_video": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId",
      "text"
    ],
    "description": "Post a new top-level comment on a video."
  },
  "youtube.create_playlist": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "title",
      "description",
      "privacyStatus"
    ],
    "description": "Create a playlist on the connected account's channel."
  },
  "youtube.delete_caption": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "captionId"
    ],
    "description": "Delete a caption track by its caption id (from youtube.list_captions)."
  },
  "youtube.delete_comment": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "commentId"
    ],
    "description": "Delete one of your own comments (or a comment on your channel you may moderate)."
  },
  "youtube.delete_playlist": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistId"
    ],
    "description": "Delete a playlist owned by the connected account."
  },
  "youtube.delete_video": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId"
    ],
    "description": "Permanently delete a video from the connected account's channel."
  },
  "youtube.get_channel": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "channelId"
    ],
    "description": "Read any public channel by channel id."
  },
  "youtube.get_playlist": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistId"
    ],
    "description": "Read one playlist's details by id."
  },
  "youtube.list_captions": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId"
    ],
    "description": "List the caption tracks available for a video."
  },
  "youtube.list_comments": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId",
      "maxResults",
      "order"
    ],
    "description": "List top-level comment threads (with replies) on a video."
  },
  "youtube.list_my_playlists": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "maxResults"
    ],
    "description": "List playlists owned by the connected account."
  },
  "youtube.list_my_ratings": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "maxResults"
    ],
    "description": "List videos the connected account has rated 'like'."
  },
  "youtube.list_my_videos": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "maxResults"
    ],
    "description": "List videos uploaded to the connected account's channel."
  },
  "youtube.list_playlist_items": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistId",
      "maxResults"
    ],
    "description": "List videos in a playlist (use the channel's 'uploads' playlist id from youtube.my_channel to list your own uploads)."
  },
  "youtube.list_subscriptions": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "maxResults"
    ],
    "description": "List channels the connected account subscribes to."
  },
  "youtube.list_video_categories": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "regionCode"
    ],
    "description": "List the video categories available in a region (needed for categoryId)."
  },
  "youtube.list_videos": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoIds"
    ],
    "description": "Read details for up to 50 video ids at once."
  },
  "youtube.my_channel": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [],
    "description": "Read the connected account's own channel details and statistics."
  },
  "youtube.rate_video": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId",
      "rating"
    ],
    "description": "Set your rating on a video: like, dislike, or none to clear it."
  },
  "youtube.remove_playlist_item": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistItemId"
    ],
    "description": "Remove one item (by playlist item id) from a playlist. The video itself is not deleted."
  },
  "youtube.reply_to_comment": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "parentId",
      "text"
    ],
    "description": "Reply to an existing comment thread by its parent comment id."
  },
  "youtube.search": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "query",
      "type",
      "maxResults"
    ],
    "description": "Search public YouTube videos, channels, or playlists by keyword."
  },
  "youtube.subscribe": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "channelId"
    ],
    "description": "Subscribe the connected account to a channel."
  },
  "youtube.unsubscribe": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "subscriptionId"
    ],
    "description": "Remove a subscription by its subscription id (from youtube.list_subscriptions)."
  },
  "youtube.update_comment": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "commentId",
      "text"
    ],
    "description": "Change the text of one of your own comments."
  },
  "youtube.update_playlist": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistId",
      "title",
      "description",
      "privacyStatus"
    ],
    "description": "Change a playlist's title, description or privacy. Fields you omit keep their current value."
  },
  "youtube.update_playlist_item": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "playlistItemId",
      "position"
    ],
    "description": "Change the position of an item inside its playlist."
  },
  "youtube.update_video": {
    "rw": "W",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId",
      "title",
      "description",
      "tags",
      "categoryId"
    ],
    "description": "Change a video's title, description, tags or category. Fields you omit keep their current value."
  },
  "youtube.video_details": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId"
    ],
    "description": "Read a video's snippet, statistics (views/likes/comments) and duration."
  }
};
