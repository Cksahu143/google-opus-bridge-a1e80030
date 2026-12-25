// Generated from the capability catalog by docs/ai-guide.md. Regenerate when capabilities change.
export const TOOL_GUIDE: Record<string, { rw: "R" | "W"; status: string; service: string; inputs: string[]; description: string }> = {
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
  "gmail.list_labels": {
    "rw": "R",
    "status": "supported",
    "service": "Gmail",
    "inputs": [],
    "description": "List the mailbox labels."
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
  "drive.get": {
    "rw": "R",
    "status": "supported",
    "service": "Google Drive",
    "inputs": [
      "fileId"
    ],
    "description": "Fetch metadata for a single Drive file id."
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
  "slides.create": {
    "rw": "W",
    "status": "supported",
    "service": "Google Slides",
    "inputs": [
      "title"
    ],
    "description": "Create an empty Google Slides presentation."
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
  "calendar.list_calendars": {
    "rw": "R",
    "status": "supported",
    "service": "Google Calendar",
    "inputs": [],
    "description": "List the calendars the account can access."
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
  "tasks.list_lists": {
    "rw": "R",
    "status": "supported",
    "service": "Google Tasks",
    "inputs": [],
    "description": "List the account's task lists."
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
  "contacts.list": {
    "rw": "R",
    "status": "supported",
    "service": "Google Contacts",
    "inputs": [
      "maxResults"
    ],
    "description": "List the account's contacts."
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
  "meet.create_space": {
    "rw": "W",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [],
    "description": "Create a Meet space and return its joinable meeting URI."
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
  "meet.live_control": {
    "rw": "R",
    "status": "partial",
    "service": "Google Meet",
    "inputs": [],
    "description": "Mute, admit or caption participants during a live meeting."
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
  "forms.list_responses": {
    "rw": "R",
    "status": "supported",
    "service": "Google Forms",
    "inputs": [
      "formId"
    ],
    "description": "List submitted responses for a form."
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
  "appsscript.get_content": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [
      "scriptId"
    ],
    "description": "Read the files of an Apps Script project."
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
  "appsscript.run": {
    "rw": "R",
    "status": "partial",
    "service": "Google Apps Script",
    "inputs": [],
    "description": "Run a deployed Apps Script function and return its result."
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
  "youtube.my_channel": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [],
    "description": "Read the connected account's own channel details and statistics."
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
  "youtube.video_details": {
    "rw": "R",
    "status": "supported",
    "service": "YouTube",
    "inputs": [
      "videoId"
    ],
    "description": "Read a video's snippet, statistics (views/likes/comments) and duration."
  },
  "gemini.generate_text": {
    "rw": "R",
    "status": "supported",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model",
      "systemInstruction"
    ],
    "description": "Run a prompt through a Gemini model and return the generated text."
  },
  "gemini.generate_image": {
    "rw": "R",
    "status": "supported",
    "service": "Gemini (Google AI Studio)",
    "inputs": [
      "prompt",
      "model"
    ],
    "description": "Generate an image from a prompt. Returns base64 image data that other capabilities (e.g. Drive upload) can consume."
  },
  "gemini.generate_video": {
    "rw": "R",
    "status": "supported",
    "service": "Gemini (Google AI Studio)",
    "inputs": [],
    "description": "Generate video from a prompt with Veo."
  },
  "gemini.generate_music": {
    "rw": "R",
    "status": "supported",
    "service": "Gemini (Google AI Studio)",
    "inputs": [],
    "description": "Generate music from a prompt."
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
  "video.status": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Video generation (Veo)",
    "inputs": [
      "jobId"
    ],
    "description": "Poll a video job. When Veo has finished, the clip is uploaded to Drive and returned as an asset link."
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
  "flow.assemble": {
    "rw": "W",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [
      "projectId"
    ],
    "description": "Produce an edit manifest (ordered clips with Drive links) for a project whose shots are rendered."
  },
  "flow.list_projects": {
    "rw": "R",
    "status": "partial",
    "service": "Flow-style video projects",
    "inputs": [],
    "description": "List Flow-style projects created through Nexus."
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
  "notebook.list": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [],
    "description": "List notebooks with their source counts."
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
  "notebook.get": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "notebookId"
    ],
    "description": "Read one notebook's details and its full source list (previously created notebooks included)."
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
  "memory.recall": {
    "rw": "R",
    "status": "partial",
    "service": "Grounded notebooks (NotebookLM-style)",
    "inputs": [
      "question"
    ],
    "description": "Read back what has been remembered. With a question, answers grounded strictly in the memory log with citations; without one, returns the raw log."
  },
  "notebooklm.get_health": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [],
    "description": "Return the remote NotebookLM MCP server health/authentication status."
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
  "notebooklm.re_auth": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [
      "showBrowser"
    ],
    "description": "Reset the remote NotebookLM browser session and begin a fresh authentication flow."
  },
  "notebooklm.list_notebooks": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "NotebookLM (remote MCP)",
    "inputs": [],
    "description": "List notebooks visible to the authenticated NotebookLM session."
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
  "notebook.google.list": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [],
    "description": "List the user's Google account NotebookLM notebooks. Use this for the user's own notebooks; use notebook.list for built-in Nexus notebooks and memory."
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
  "notebook.google.create": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [
      "title"
    ],
    "description": "Create a new notebook in the user's Google account NotebookLM."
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
  "notebook.google.add_source": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Google account notebooks (NotebookLM)",
    "inputs": [],
    "description": "Add a URL or pasted text as a source to a Google account NotebookLM notebook."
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
  "bigquery.list_datasets": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Google Cloud Data",
    "inputs": [
      "projectId"
    ],
    "description": "List datasets visible to the connected Google account in a project."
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
  "github.create_or_update_file": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "GitHub",
    "inputs": [
      "owner",
      "repo",
      "path",
      "content",
      "message",
      "branch",
      "sha"
    ],
    "description": "Commit a file's content directly to a branch. To update an existing file, pass the sha from github.read_file — GitHub rejects the write without it."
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
  "steel_browser.end_session": {
    "rw": "W",
    "status": "partial",
    "service": "Live Browser (Steel)",
    "inputs": [
      "steelSessionId"
    ],
    "description": "Releases a session on Steel. Pass the steelSessionId from a run_actions response."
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
  "design_system.generate_tokens": {
    "rw": "R",
    "status": "supported",
    "service": "Design System",
    "inputs": [
      "brandColorHex"
    ],
    "description": "Returns a real design token set (type scale, spacing scale, and a generated color ramp from a single brand color) as CSS custom properties and JSON."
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
  "huggingface.generate_image": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Hugging Face",
    "inputs": [
      "prompt"
    ],
    "description": "Text-to-image using Stable Diffusion XL, via Hugging Face's free Inference API."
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
  "daytona.list_sandboxes": {
    "rw": "R",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [],
    "description": "List every sandbox currently running or stopped in your Daytona account."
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
  "daytona.delete_sandbox": {
    "rw": "W",
    "status": "requires-configuration",
    "service": "Daytona",
    "inputs": [
      "sandboxId"
    ],
    "description": "Permanently delete a sandbox and its state. Sandboxes are not deleted automatically — clean up when a task is done."
  }
};
