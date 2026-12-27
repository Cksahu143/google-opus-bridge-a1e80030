# AI operating guide: Google Opus Bridge tools

READ THIS BEFORE ANY TOOL CALL.

## Standing rules

1. Use the Nexus "Memory" notebook as your memory. Its id is
   `5ad75dc5-8d43-4771-ab3d-5d21587c047f`. At the start of a session, call
   `memory.recall` for anything the user may have told you before. Save durable
   facts with `memory.remember`. Do not keep memory only in the conversation.
2. Check the status before you call a tool. A service marked
   `requires-configuration` is not set up and will likely fail. `partial` may
   work for some operations only. An implementation of `unavailable` cannot run.
3. Writes need the user's intent. Any tool marked W changes the user's data or
   sends something on their behalf. Only make a write when the user asked for
   that exact action in this request. Confirm first for: `gmail.send`,
   `chat.send_message`, `calendar.delete_event`, `drive.move`,
   `daytona.delete_sandbox`, `github.create_pull_request`, `browser.interact`,
   and `steel_browser.run_actions`.
4. Read before you write. Use `drive.search`, `docs.read`, `sheets.describe`,
   or the matching read tool to get the file id and current state first.
5. Never print or paste secret values (tokens, keys, passwords) into chat or
   into a notebook. Reference secrets by name only.
6. Report failures as they happened. Quote the error text. Do not claim a write
   succeeded unless the tool returned a success result, such as `Added source: <id>`.

## Which notebook tool is which

- `notebook.google.*`: the user's own Google account NotebookLM notebooks. Use these for the user's notebooks.
- `notebook.*` and `memory.*`: the built-in Nexus notebooks. `memory.*` reads and writes the Memory notebook.
- `notebooklm.*`, `notebooklm_steel.*`, `notebook_enterprise.*`: other NotebookLM routes. Most need setup.

## Argument formats that are verified

- `notebook.google.add_source` needs `notebookId` and `type`, where `type` is `"url"` or `"text"`.
  - URL: `{ "notebookId", "type": "url", "url", "title" }`
  - Text: `{ "notebookId", "type": "text", "title", "text" }`
  - Omitting `type`, or using other argument names, returns `Invalid input`.
- `notebook.google.create` takes `{ "title" }`.
- `notebook.google.ask` takes `{ "notebookId", "question" }`. It creates a chat turn but does not change sources.
- Sheets `values` for `sheets.write_range` and `sheets.append_rows` is a 2D array of rows.
- Ranges use A1 notation, such as `Sheet1!A1:C10`.
- `drive.search` takes `query` for free text, or `driveQuery` for Drive query syntax.

## Services


| Service | Label | Status | Notes |
|---|---|---|---|
| gmail | Gmail | supported | Official Gmail API v1 with Gmail search syntax. |
| drive | Google Drive | supported | Official Drive API v3, including Workspace-document text export. |
| driveactivity | Drive Activity | supported | Official Drive Activity API v2, read-only scope. |
| docs | Google Docs | supported | Official Docs API v1 (create, read text, insert text, find & replace). |
| sheets | Google Sheets | supported | Official Sheets API v4 (values read/write/append, create, metadata). |
| slides | Google Slides | supported | Official Slides API v1 (create, read text, add titled slides, replace text). |
| calendar | Google Calendar | supported | Official Calendar API v3, including Meet link creation on new events. |
| tasks | Google Tasks | supported | Official Tasks API v1. |
| contacts | Google Contacts | supported | Official People API v1 (connections list, warm search, create contact). |
| meet | Google Meet | partial | Meet REST API v2 covers spaces and (for eligible accounts) conference records. Live in-meeting control and captions are not part of the REST surface, so those stay extension points. |
| chat | Google Chat | partial | Chat API works with user credentials for spaces the user is a member of. Some admin and app-only features require a Chat app or Workspace admin, which is out of scope for a user-authorised connector. |
| forms | Google Forms | supported | Official Forms API v1 (create, read, add text questions, list responses). |
| appsscript | Google Apps Script | partial | Project create/read/update work with the Apps Script API. Executing a script (scripts.run) additionally requires the script to be deployed as an API executable in a Cloud project that shares the OAuth client, so it is left as an explicit extension point rather than a silent failure. |
| classroom | Google Classroom | supported | Official Classroom API v1, read-only scopes. |
| youtube | YouTube | supported | Official YouTube Data API v3, read-only scope. |
| gemini | Gemini (Google AI Studio) | supported | Official Gemini API with a Google AI Studio key. |
| image | Image generation (Imagen + Gemini) | requires-configuration | Implemented against the Gemini API (Imagen predict + Gemini image generateContent). It needs a Google AI Studio API key (GOOGLE_AI_API_KEY) because Google authenticates these models with an API key, not with Workspace OAuth. Saving results to Drive additionally uses the connected Google account. |
| video | Video generation (Veo) | requires-configuration | Implemented against Veo on the Gemini API (predictLongRunning + operations polling). Needs a Google AI Studio API key (GOOGLE_AI_API_KEY); finished clips are saved to the connected account's Drive. |
| music | Music generation (Lyria on Vertex AI) | requires-configuration | Implemented against Vertex AI's Lyria publisher model using the connected account's cloud-platform grant. It needs GOOGLE_CLOUD_PROJECT plus Vertex AI enabled on that project; Lyria access is allowlisted by Google per project. |
| flow | Flow-style video projects | partial | Google Flow has no public API, so Nexus reimplements the workflow on documented APIs: Drive holds the project and clips, Veo renders each shot, Gemini drafts shot lists. Frame-accurate timeline rendering is not possible without a public Flow interface, so the assembled output is an edit manifest plus the individual clips. |
| notebook | Grounded notebooks (NotebookLM-style) | partial | NotebookLM itself has no public API, so Nexus reimplements it: Drive/Docs/Sheets export supplies the source text and Gemini answers strictly from those sources with [S#] citations. Audio Overviews are NotebookLM-only and are not reproduced. |
| notebooklm-native | NotebookLM (remote MCP) | requires-configuration | Set NOTEBOOKLM_MCP_URL to an HTTPS MCP endpoint and NOTEBOOKLM_MCP_BEARER_TOKEN to its access token. No Google password or browser cookie is handled by Nexus. |
| notebooklm-steel | NotebookLM (your Steel login) | partial | Only get_health and list_notebooks are implemented -- reading a notebook's real title/URL list. Asking questions, adding sources, and generating audio are not implemented: they'd require guessing at NotebookLM's live DOM structure with no way to verify it, which risks silent failures or (for asking questions specifically) plausible-looking fabricated answers. Requires STEEL_API_KEY set as an env var on this app. |
| notebook-enterprise | Gemini Notebook Enterprise | requires-configuration | Requires Gemini Notebook Enterprise setup/licensing, Discovery Engine API enabled, a Google Cloud project, and the required IAM role. The API is currently Preview/Pre-GA. |
| notebook-google | Google account notebooks (NotebookLM) | requires-configuration | Needs NOTEBOOKLM_BASE_URL and NOTEBOOKLM_SERVER_TOKEN set, and the devbox notebook API running. |
| cloud-ai | Google Cloud AI | requires-configuration | Enable the individual Google Cloud APIs listed in the Nexus documentation and provide a project id. OAuth uses the existing Google account grant with cloud-platform scope. |
| cloud-data | Google Cloud Data | requires-configuration | Requires a Google Cloud project plus BigQuery API and/or Cloud Storage JSON API enabled, with the connected account granted access to the requested resources. |
| github | GitHub | requires-configuration | Official GitHub REST API v3. Needs GITHUB_TOKEN set as an environment secret (a fine-grained PAT scoped to only the repos it should touch) — never committed to source or pasted in chat. |
| browser | Browser | requires-configuration | Content/screenshot/scrape/links/markdown need CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_BROWSER_TOKEN (a Cloudflare API token with 'Browser Rendering - Edit' permission). Click/fill interaction additionally needs BROWSERLESS_API_TOKEN (free tier at browserless.io). robots.txt is respected by default. |
| steel-browser | Live Browser (Steel) | partial | Actions must be batched into one run_actions call per session (max 12 steps) because Cloudflare Workers forbids reusing a CDP WebSocket connection across separate request invocations, and Steel's REST API has no click/type endpoints (only read-only scrape/screenshot/pdf) -- confirmed by live test after two earlier architectures both failed. The returned liveViewUrl only works opened as a top-level tab, not embedded in an iframe -- also confirmed by live test. Requires STEEL_API_KEY as an env var on this app. |
| design-system | Design System | supported | Pure code generation -- no external API, no configuration needed. Grounded in DESIGN_SYSTEM.md's researched 2026 conventions. |
| music-system | Music System | supported | Pure data generation, no external API. Guitar/piano/drums use real synthesized timbres via Tone.js when played back; tabla returns a real, named bol pattern but with a synthesized (not sampled) percussion mapping -- see the adapter's own scoping notes for why. For produced, realistic audio instead, use replicate.generate_music or replicate.generate_song. |
| replicate | Replicate | requires-configuration | Needs REPLICATE_API_TOKEN as an environment secret (create one at replicate.com/account/api-tokens). Pay-as-you-go with free trial credit for new accounts — not truly unlimited, but not gated behind manual approval like Lyria either. |
| huggingface | Hugging Face | requires-configuration | Needs HUGGINGFACE_API_TOKEN as an environment secret (create a free one at huggingface.co/settings/tokens). Unlike Vertex/Lyria, this genuinely needs no billing account for hobby-scale use — but expect cold starts (20-60s) and rate limits since it's shared infrastructure. Not every model on the Hub is servable: only models an Inference Provider has actually deployed will work (see run_model). |
| daytona | Daytona | requires-configuration | Needs DAYTONA_API_KEY as an environment secret (create one at app.daytona.io). Free tier available; sandboxes are visible and deletable from your own Daytona dashboard at any time — this never runs unattended. |

## Capabilities

R = read, W = write. Inputs are the field names from the catalog.

### Gmail (`gmail`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `gmail.search` | R | supported | query, maxResults | Search the mailbox using Gmail search syntax (e.g. 'from:alice has:attachment newer_than:7d') and return message summaries. |
| `gmail.read` | R | supported | messageId, maxCharacters | Read one Gmail message including its plain-text body. |
| `gmail.list_labels` | R | supported |  | List the mailbox labels. |
| `gmail.send` | W | supported | to, subject, body, cc, replyToMessageId | Send a plain-text email from the connected account. |
| `gmail.create_draft` | W | supported | to, subject, body, cc, replyToMessageId | Create a Gmail draft without sending it — safe for test/preview flows that shouldn't risk a real send. |
| `gmail.modify_labels` | W | supported | messageId, addLabelIds, removeLabelIds | Add or remove labels on a message (archive with removeLabelIds: ['INBOX']). |

### Google Drive (`drive`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `drive.search` | R | supported | query, driveQuery, maxResults | Search Drive files by free text or a Drive query string, newest first. Returns file ids usable by the docs/sheets/slides capabilities. |
| `drive.get` | R | supported | fileId | Fetch metadata for a single Drive file id. |
| `drive.read_text` | R | supported | fileId, maxCharacters | Read a Drive file as plain text. Google Docs/Sheets/Slides are exported; plain-text and markdown files are downloaded directly. |
| `drive.create_text_file` | W | supported | name, content, mimeType, parentFolderId | Create a new Drive file from text content (multipart upload). Use mimeType text/plain, text/markdown or text/csv. |
| `drive.create_folder` | W | supported | name, parentFolderId | Create a Drive folder, optionally inside another folder. |
| `drive.move` | W | supported | fileId, targetFolderId | Move a Drive file into a different folder. |

### Drive Activity (`driveactivity`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `driveactivity.recent` | R | supported | itemName, ancestorName, pageSize | List recent activity across the whole Drive (or scoped to one item/ancestor folder). |

### Google Docs (`docs`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `docs.create` | W | supported | title, content, parentFolderId | Create a Google Doc with an optional initial body of text. Returns the document id and its Drive link. |
| `docs.read` | R | supported | documentId, maxCharacters | Read a Google Doc's title and plain-text content. |
| `docs.append_text` | W | supported | documentId, text | Append text to the end of a Google Doc. |
| `docs.replace_text` | W | supported | documentId, find, replace, matchCase | Replace every occurrence of a string in a Google Doc. |

### Google Sheets (`sheets`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `sheets.create` | W | supported | title, sheetTitle | Create a spreadsheet with an optional first sheet title. |
| `sheets.describe` | R | supported | spreadsheetId | List the tabs (sheet names, ids and grid sizes) of a spreadsheet. |
| `sheets.read_range` | R | supported | spreadsheetId, range | Read cell values from an A1 range such as 'Sheet1!A1:D50'. |
| `sheets.write_range` | W | supported | spreadsheetId, range, values | Overwrite cell values in an A1 range with a 2D array of values. |
| `sheets.append_rows` | W | supported | spreadsheetId, range, values | Append rows after the last row of a range or table. |

### Google Slides (`slides`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `slides.create` | W | supported | title | Create an empty Google Slides presentation. |
| `slides.read` | R | supported | presentationId | Read slide ids and their text content. |
| `slides.add_slide` | W | supported | presentationId, title, body | Append a slide using the TITLE_AND_BODY layout and fill in its title and body text. |
| `slides.replace_text` | W | supported | presentationId, find, replace | Replace every occurrence of a string across the presentation. |

### Google Calendar (`calendar`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `calendar.list_calendars` | R | supported |  | List the calendars the account can access. |
| `calendar.list_events` | R | supported | calendarId, timeMin, timeMax, query, maxResults | List events in a time window (RFC3339 timestamps). Defaults to the next 7 days of the primary calendar. |
| `calendar.create_event` | W | supported | calendarId, summary, description, location, start, end, timeZone, attendees, addMeetLink | Create a calendar event. Set addMeetLink to attach a Google Meet conference to the event. |
| `calendar.update_event` | W | supported | calendarId, eventId, summary, description, start, end | Patch fields of an existing event. |
| `calendar.delete_event` | W | supported | calendarId, eventId | Delete an event from a calendar. |

### Google Tasks (`tasks`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `tasks.list_lists` | R | supported |  | List the account's task lists. |
| `tasks.create_tasklist` | W | supported | title | Create a new, named task list (as opposed to using the existing default list). |
| `tasks.list_tasks` | R | supported | taskListId, showCompleted, maxResults | List tasks in a task list (use '@default' for the default list). |
| `tasks.create_task` | W | supported | taskListId, title, notes, due | Create a task with an optional note and RFC3339 due date. |
| `tasks.complete_task` | W | supported | taskListId, taskId | Mark a task as completed. |

### Google Contacts (`contacts`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `contacts.list` | R | supported | maxResults | List the account's contacts. |
| `contacts.search` | R | supported | query | Search contacts by name, email or phone. |
| `contacts.create` | W | supported | givenName, familyName, email, phone | Create a contact with a name and optional email and phone number. |

### Google Meet (`meet`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `meet.create_space` | W | partial |  | Create a Meet space and return its joinable meeting URI. |
| `meet.get_space` | R | partial | space | Read a Meet space by name (spaces/{id}) or meeting code. |
| `meet.live_control` | R | partial |  | Mute, admit or caption participants during a live meeting. |

### Google Chat (`chat`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `chat.list_spaces` | R | partial | maxResults | List Chat spaces and DMs the user belongs to. |
| `chat.list_messages` | R | partial | space, maxResults | Read recent messages from a Chat space (spaces/{id}). |
| `chat.send_message` | W | partial | space, text | Post a text message into a Chat space the user is a member of. |

### Google Forms (`forms`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `forms.create` | W | supported | title, documentTitle | Create a Google Form with a title. |
| `forms.get` | R | supported | formId | Read a form's structure and questions. |
| `forms.add_question` | W | supported | formId, title, paragraph, required, index | Append a short-answer or paragraph question to a form. |
| `forms.list_responses` | R | supported | formId | List submitted responses for a form. |

### Google Apps Script (`appsscript`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `appsscript.create_project` | W | partial | title, parentId | Create a standalone Apps Script project. |
| `appsscript.get_content` | R | partial | scriptId | Read the files of an Apps Script project. |
| `appsscript.update_content` | W | partial | scriptId, files | Replace the files of an Apps Script project. Provide files as {name, type: SERVER_JS/HTML/JSON, source}. |
| `appsscript.run` | R | partial |  | Run a deployed Apps Script function and return its result. |

### Google Classroom (`classroom`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `classroom.list_courses` | R | supported | courseStates, pageSize | List the account's Classroom courses (as teacher or student). |
| `classroom.list_coursework` | R | supported | courseId, pageSize | List assignments/coursework for a course. |
| `classroom.list_students` | R | supported | courseId, pageSize | List students enrolled in a course. |
| `classroom.my_coursework` | R | supported | courseId, courseWorkId | List coursework assigned to the connected account across a course (student view). |
| `classroom.list_announcements` | R | supported | courseId, pageSize | List announcements posted to a course. |

### YouTube (`youtube`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `youtube.search` | R | supported | query, type, maxResults | Search public YouTube videos, channels, or playlists by keyword. |
| `youtube.my_channel` | R | supported |  | Read the connected account's own channel details and statistics. |
| `youtube.list_playlist_items` | R | supported | playlistId, maxResults | List videos in a playlist (use the channel's 'uploads' playlist id from youtube.my_channel to list your own uploads). |
| `youtube.video_details` | R | supported | videoId | Read a video's snippet, statistics (views/likes/comments) and duration. |

### Gemini (Google AI Studio) (`gemini`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `gemini.generate_text` | R | supported | prompt, model, systemInstruction | Run a prompt through a Gemini model and return the generated text. |
| `gemini.generate_image` | R | supported | prompt, model | Generate an image from a prompt. Returns base64 image data that other capabilities (e.g. Drive upload) can consume. |
| `gemini.generate_video` | R | supported |  | Generate video from a prompt with Veo. |
| `gemini.generate_music` | R | supported |  | Generate music from a prompt. |

### Image generation (Imagen + Gemini) (`image`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `image.generate` | W | requires-configuration | prompt, count, aspectRatio, engine, model, saveToDrive, driveFolderId, returnBase64 | Generate one or more images from a prompt. Results are stored in Drive and returned as asset links; set returnBase64 for inline bytes. |
| `image.edit` | W | requires-configuration | prompt, driveFileId, imageBase64, imageMimeType, model, saveToDrive, driveFolderId, returnBase64 | Edit an existing image with an instruction. Provide the source as a Drive file id or base64. |
| `image.variations` | W | requires-configuration | driveFileId, prompt, count, model, saveToDrive, driveFolderId | Create variations of an existing image, optionally steered by a prompt. |

### Video generation (Veo) (`video`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `video.generate` | W | requires-configuration | prompt, model, aspectRatio, negativePrompt, imageBase64, imageMimeType, saveToDrive, driveFolderId | Start a Veo video generation from a text prompt (and optional first-frame image). Returns a jobId — poll it with video.status. |
| `video.status` | R | requires-configuration | jobId | Poll a video job. When Veo has finished, the clip is uploaded to Drive and returned as an asset link. |
| `video.list_jobs` | R | requires-configuration | limit | List recent video generation jobs for the connected account. |

### Music generation (Lyria on Vertex AI) (`music`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `music.generate` | W | requires-configuration | prompt, negativePrompt, count, seed, model, saveToDrive, driveFolderId | Generate instrumental music from a text prompt. Tracks are saved to Drive and returned as asset links. |
| `music.list_jobs` | R | requires-configuration | limit | List recent music generations for the connected account. |

### Flow-style video projects (`flow`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `flow.create_project` | W | partial | title, logline, aspectRatio, shots, draftShotCount | Create a Drive-backed video project. Optionally let Gemini draft a shot list from the logline. |
| `flow.get_project` | R | partial | projectId | Read a Flow project, refreshing the status of any rendering shots. |
| `flow.add_shot` | W | partial | projectId, prompt, render | Append a shot to a project, optionally starting its render immediately. |
| `flow.render_project` | W | partial | projectId, rerenderFailed | Start Veo renders for every shot that has not been rendered yet. Poll progress with flow.get_project. |
| `flow.assemble` | W | partial | projectId | Produce an edit manifest (ordered clips with Drive links) for a project whose shots are rendered. |
| `flow.list_projects` | R | partial |  | List Flow-style projects created through Nexus. |
| `flow.cancel_assembly` | W | partial | jobId | Mark a pending assembly job as failed so it stops showing as in progress. |

### Grounded notebooks (NotebookLM-style) (`notebook`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `notebook.create` | W | partial | title, description, driveFolderId | Create a grounded notebook, optionally scoped to a Drive folder. |
| `notebook.list` | R | partial |  | List notebooks with their source counts. |
| `notebook.add_source` | W | partial | notebookId, driveFileId, text, title | Add a Drive file (Doc, Slides, Sheet, text, CSV, Markdown) or pasted text to a notebook. Text is extracted and cached for grounding. |
| `notebook.import_folder` | W | partial | notebookId, driveFolderId, maxFiles | Add every readable file in a Drive folder to a notebook as sources. |
| `notebook.get` | R | partial | notebookId | Read one notebook's details and its full source list (previously created notebooks included). |
| `notebook.update` | W | partial | notebookId, title, description, driveFolderId | Edit an existing notebook's title, description, or linked Drive folder. |
| `notebook.ask` | R | partial | notebookId, question | Answer a question strictly from a notebook's sources, with [S#] citations back to each source. |
| `notebook.summarize` | R | partial | notebookId, style | Produce a briefing of a notebook's sources: key points, themes and open questions. |
| `notebook.delete_source` | W | partial | notebookId, sourceId | Remove one source from a notebook. |
| `memory.remember` | W | partial | content, tag | Save a fact/preference/instruction for later. Auto-creates a 'Memory' notebook and a single append-only 'Memory Log' source the first time this is called, then appends a timestamped entry to it on every call after. This is real persistence in Nexus's own database — no separate Google account involved. |
| `memory.recall` | R | partial | question | Read back what has been remembered. With a question, answers grounded strictly in the memory log with citations; without one, returns the raw log. |

### NotebookLM (remote MCP) (`notebooklm-native`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `notebooklm.get_health` | R | requires-configuration |  | Return the remote NotebookLM MCP server health/authentication status. |
| `notebooklm.setup_auth` | W | requires-configuration | showBrowser | Start the NotebookLM MCP browser authentication flow on the remote MCP host. |
| `notebooklm.re_auth` | W | requires-configuration | showBrowser | Reset the remote NotebookLM browser session and begin a fresh authentication flow. |
| `notebooklm.list_notebooks` | R | requires-configuration |  | List notebooks visible to the authenticated NotebookLM session. |
| `notebooklm.get_notebook` | R | requires-configuration | notebookId | Read metadata and source information for a NotebookLM notebook. |
| `notebooklm.ask` | R | requires-configuration | question, notebookId, sessionId, sourceFormat, showBrowser | Ask a question against a real NotebookLM notebook with NotebookLM grounding/citations. |
| `notebooklm.add_source` | W | requires-configuration | notebookId, type, value, title | Add a URL or pasted text source to a real NotebookLM notebook. |
| `notebooklm.generate_audio` | W | requires-configuration | notebookId, customPrompt | Generate an Audio Overview in a real NotebookLM notebook. |
| `notebooklm.download_audio` | W | requires-configuration | notebookId, destinationDir | Download the latest Audio Overview through the remote MCP server. |

### NotebookLM (your Steel login) (`notebooklm-steel`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `notebooklm_steel.get_health` | R | partial |  | Opens the saved NotebookLM login in a real (throwaway) browser session and reports whether it's still authenticated, based on whether Google bounced it to a login page. |
| `notebooklm_steel.list_notebooks` | R | partial |  | Lists notebooks visible on the NotebookLM homepage for the connected account, read from real notebook links (/notebook/<id>) on the live page. |

### Gemini Notebook Enterprise (`notebook-enterprise`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `notebook_enterprise.create` | W | requires-configuration | projectId, location, title | Create a real Gemini Notebook Enterprise notebook in Google Cloud. |
| `notebook_enterprise.list` | R | requires-configuration | projectId, location | List recently viewed Gemini Notebook Enterprise notebooks. |
| `notebook_enterprise.get` | R | requires-configuration | projectId, location, notebookId | Retrieve a Gemini Notebook Enterprise notebook by id. |
| `notebook_enterprise.add_sources` | W | requires-configuration | projectId, location, notebookId, sources | Add Google Docs, Slides, raw text, web pages or YouTube videos as real Notebook Enterprise sources. |
| `notebook_enterprise.get_source` | R | requires-configuration | projectId, location, notebookId, sourceId | Retrieve source metadata and ingestion status. |
| `notebook_enterprise.audio_overview` | W | requires-configuration | projectId, location, notebookId, sourceIds, episodeFocus, languageCode | Generate the real Notebook Enterprise audio overview from all sources or selected source ids. |
| `notebook_enterprise.delete_audio_overview` | W | requires-configuration | projectId, location, notebookId, audioOverviewId | Delete an existing Notebook Enterprise audio overview. |

### Google account notebooks (NotebookLM) (`notebook-google`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `notebook.google.list` | R | requires-configuration |  | List the user's Google account NotebookLM notebooks. Use this for the user's own notebooks; use notebook.list for built-in Nexus notebooks and memory. |
| `notebook.google.get` | R | requires-configuration | notebookId | Get a Google account NotebookLM notebook with its sources. |
| `notebook.google.create` | W | requires-configuration | title | Create a new notebook in the user's Google account NotebookLM. |
| `notebook.google.ask` | R | requires-configuration | notebookId, question | Ask a question to a Google account NotebookLM notebook. The answer is grounded in that notebook's sources. |
| `notebook.google.add_source` | W | requires-configuration |  | Add a URL or pasted text as a source to a Google account NotebookLM notebook. |
| `notebook.google.source_text` | R | requires-configuration | notebookId, sourceId | Get the full indexed text of one source in a Google account NotebookLM notebook. |

### Google Cloud AI (`cloud-ai`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `cloudai.translate` | R | requires-configuration | projectId, location, sourceLanguageCode, targetLanguageCode, contents, mimeType | Translate one or more strings with Cloud Translation Advanced. |
| `cloudai.synthesize_speech` | R | requires-configuration | projectId, text, ssml, languageCode, voiceName, speakingRate, audioEncoding | Convert text or SSML to audio with Cloud Text-to-Speech. Returns base64 audio content. |
| `cloudai.detect_speech` | R | requires-configuration | projectId, location, recognizer, audioBase64, languageCodes, model, autoDecoding | Transcribe inline base64 audio with Speech-to-Text v2 using a configured recognizer. |
| `cloudai.vision_ocr` | R | requires-configuration | imageBase64, features, maxResults | Run Cloud Vision OCR or general image features against base64 image data. |
| `cloudai.sentiment` | R | requires-configuration | text, languageCode | Analyze sentiment and language syntax using Cloud Natural Language. |
| `cloudai.document_ai` | R | requires-configuration | projectId, location, processorId, mimeType, documentBase64, fieldMask | Run a Document AI processor on an inline base64 PDF or image. |

### Google Cloud Data (`cloud-data`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `bigquery.query` | R | requires-configuration | projectId, query, location, maxResults | Run a read-only SQL query in a Google Cloud project. |
| `bigquery.list_datasets` | R | requires-configuration | projectId | List datasets visible to the connected Google account in a project. |
| `cloudstorage.list_objects` | R | requires-configuration | bucket, prefix, maxResults | List objects in a Cloud Storage bucket, optionally under a prefix. |
| `cloudstorage.get_object` | R | requires-configuration | bucket, object, maxCharacters | Read an object from Cloud Storage as UTF-8 text when it is a text-like asset. |

### GitHub (`github`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `github.list_my_repos` | R | requires-configuration | visibility, perPage | List every repository the authenticated token can see, including private ones — unlike browsing github.com/<user> unauthenticated, which only shows public repos. |
| `github.create_repo` | W | requires-configuration | name, description, org, private, autoInit | Create a new GitHub repository under the authenticated account (or an org it belongs to). |
| `github.get_repo` | R | requires-configuration | owner, repo | Read a repository's metadata (default branch, description, visibility, etc). |
| `github.list_files` | R | requires-configuration | owner, repo, path, ref | List files and folders at a path in a repo (root if path is omitted). |
| `github.read_file` | R | requires-configuration | owner, repo, path, ref | Read one file's decoded text content and its blob SHA (needed to update it later). |
| `github.create_or_update_file` | W | requires-configuration | owner, repo, path, content, message, branch, sha | Commit a file's content directly to a branch. To update an existing file, pass the sha from github.read_file — GitHub rejects the write without it. |
| `github.create_branch` | W | requires-configuration | owner, repo, newBranch, fromRef | Create a new branch from an existing ref (defaults to the repo's default branch). |
| `github.list_branches` | R | requires-configuration | owner, repo, perPage | List a repository's branches. |
| `github.create_pull_request` | W | requires-configuration | owner, repo, title, head, base, body, draft | Open a pull request from one branch into another. |
| `github.search_code` | R | requires-configuration | query, perPage | Search code across a repository (or org/user, if scoped in the query) using GitHub's code search syntax. |

### Browser (`browser`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `browser.get_content` | R | requires-configuration | url, waitForSelector, ignoreRobotsTxt | Load a page with a real browser (runs JavaScript) and return the fully rendered HTML — unlike a plain fetch, this sees content that JS added after load. |
| `browser.get_markdown` | R | requires-configuration | url, ignoreRobotsTxt | Load a page and return its main content converted to markdown — good for reading an article without HTML noise. |
| `browser.screenshot` | R | requires-configuration | url, fullPage, waitForSelector, ignoreRobotsTxt | Render a page and capture a real screenshot (visible viewport or full page). |
| `browser.inspect_dom` | R | requires-configuration | url, selectors, waitForSelector, ignoreRobotsTxt | Query a rendered page with CSS selectors and get back each matching element's text, inner HTML, and attributes — real DOM inspection, not a guess from raw markup. |
| `browser.get_links` | R | requires-configuration | url, ignoreRobotsTxt | Load a page and return every link found on it after JavaScript runs. |
| `browser.interact` | W | requires-configuration | url, script, context, ignoreRobotsTxt | Run a real multi-step interaction: click buttons, fill forms, wait for navigation, then read the result — everything a REST content/screenshot call can't do because those are single-action only. Provide the full Browserless function body as a string, e.g. `export default async ({ page, context }) => { await page.goto(context.url); await page.click('#accept'); await page.type('#search', 'query'); await page.waitForSelector('.results'); return { data: await page.$eval('.results', el => el.textContent) }; }`. `context.url` is set to the url you pass in. |

### Live Browser (Steel) (`steel-browser`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `steel_browser.run_actions` | W | partial | url, steelSessionId, steelWebsocketUrl, profileId, steps | Starts a fresh live browser session (or reuses one if steelSessionId + steelWebsocketUrl from a PRIOR run_actions response are passed back in) and runs an ordered list of actions against it in a single call: navigate, click, type, wait, or read. Returns a liveViewUrl to open in its own tab to watch, plus the outcome of any 'read' steps, plus steelSessionId/steelWebsocketUrl to continue the SAME session in a later call. Max 12 steps per call. |
| `steel_browser.end_session` | W | partial | steelSessionId | Releases a session on Steel. Pass the steelSessionId from a run_actions response. |

### Design System (`design-system`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `design_system.generate_wireframe` | R | supported | layout, width, height | Generates a labeled-region wireframe as SVG for a landing page, dashboard, or form layout, at a given canvas size. |
| `design_system.generate_motion_spec` | R | supported | preset, durationMs | Generates a real CSS @keyframes animation for a named preset (fade-in, slide-up, scale-in, stagger-reveal, scroll-reveal), following 2026 CSS-first motion guidance (native scroll-driven animations preferred over JS where possible). |
| `design_system.generate_tokens` | R | supported | brandColorHex | Returns a real design token set (type scale, spacing scale, and a generated color ramp from a single brand color) as CSS custom properties and JSON. |
| `design_system.generate_scroll_sequence` | R | supported | object, title | Generates a real, working HTML/CSS scroll sequence where an object's parts fly apart as the page scrolls (e.g. a phone disassembling) -- pure CSS Scroll-Driven Animations, no JS library, ready to render directly. |

### Music System (`music-system`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `music_system.generate_chord_progression` | R | supported | key, progression, secondsPerChord | Generates a real diatonic chord progression (e.g. I-V-vi-IV) in a given key, as playable note events. |
| `music_system.generate_drum_pattern` | R | supported | style, bpm | Generates a real 16-step drum pattern (kick/snare/hihat) for a named style. |
| `music_system.generate_instrument_phrase` | R | supported | instrument, key, style, bpm | Generates a playable phrase for guitar, piano, or tabla. Guitar/piano return pitched note events (a simple arpeggio or block chord); tabla returns a real named bol pattern (theka). |

### Replicate (`replicate`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `replicate.generate_image` | R | requires-configuration | prompt, model, aspectRatio | Text-to-image using Flux (default) or Stable Diffusion XL. |
| `replicate.generate_music` | R | requires-configuration | prompt, durationSeconds | Text-to-music using Meta's MusicGen. 8–30 second instrumental clips. |
| `replicate.generate_song` | R | requires-configuration | lyrics, styleDescription | ACE-Step: generates a complete song with vocals from lyrics and a style description, in roughly 20 seconds. |
| `replicate.generate_video` | R | requires-configuration | imageUrl | Image-to-video using Stable Video Diffusion — animates a still image into a short clip. |
| `replicate.run_model` | R | requires-configuration | owner, name, input | Escape hatch: run any public Replicate model by owner/name with raw input, for models not covered by the specific capabilities above. |

### Hugging Face (`huggingface`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `huggingface.generate_image` | R | requires-configuration | prompt | Text-to-image using Stable Diffusion XL, via Hugging Face's free Inference API. |
| `huggingface.run_model` | R | requires-configuration | model, input, timeoutMs | Escape hatch: run any Hugging Face model id via the Inference Providers router, for models not covered by the specific capabilities above. Only works if at least one provider has deployed that model — check the model's page on huggingface.co for a working 'Inference Providers' widget before relying on it. Good candidates for text-to-audio/music currently include models like stabilityai/stable-audio-open-1.0; facebook/musicgen-small is NOT provider-hosted as of this writing. |

### Daytona (`daytona`)

| Capability | R/W | Status | Inputs | Description |
|---|---|---|---|---|
| `daytona.create_sandbox` | W | requires-configuration | language, image | Create a new persistent Docker sandbox — a real Linux environment with a terminal, for one task or an ongoing project. |
| `daytona.list_sandboxes` | R | requires-configuration |  | List every sandbox currently running or stopped in your Daytona account. |
| `daytona.exec` | W | requires-configuration | sandboxId, command, cwd, timeoutSeconds | Run a real shell command inside an existing sandbox — the actual terminal-access capability. |
| `daytona.run_code` | W | requires-configuration | sandboxId, code | Run a snippet of Python/JS/TS code inside an existing sandbox and get its output back directly. |
| `daytona.upload_file` | W | requires-configuration | sandboxId, path, contentBase64 | Uploads a file (base64-encoded content) into a sandbox at the given path — the piece needed to get a .zip (or any file) into the sandbox before running 'unzip' or any other command against it via daytona.exec. |
| `daytona.download_file` | R | requires-configuration | sandboxId, path | Downloads a file's contents from a sandbox, base64-encoded — for pulling back results after running something. |
| `daytona.delete_sandbox` | W | requires-configuration | sandboxId | Permanently delete a sandbox and its state. Sandboxes are not deleted automatically — clean up when a task is done. |


## Custom tools: the complete spec format

Use `custom_tools.create` to add a tool for any free public HTTP API. A tool is
data, not code. The server runs it and never shows secrets to you.

Every `custom_tools.create` input has these fields:

- `slug` (required): 2 to 40 characters, lowercase letters, digits or underscores.
- `title` (required): 1 to 120 characters.
- `description` (optional): up to 600 characters.
- `spec` (required):
  - `baseUrl` (required): an `https://` URL with a public host. No IP addresses, no `localhost`, no credentials in the URL.
  - `auth` (required), one of:
    - `{"type": "none"}`
    - `{"type": "bearer", "secret": "<secret_name>"}` sends `Authorization: Bearer <secret>`
    - `{"type": "header", "header": "<Header-Name>", "secret": "<secret_name>"}`
    - `{"type": "query", "param": "<param_name>", "secret": "<secret_name>"}`
    - `{"type": "oauth2"}` uses the `oauth_access_token` secret after OAuth connects
  - `operations` (required, 1 to 50 items). Each operation has:
    - `name`: 2 to 40 characters, starts with a lowercase letter, lowercase letters, digits or underscores.
    - `description`: 1 to 400 characters.
    - `method`: `GET`, `POST`, `PUT`, `PATCH` or `DELETE`.
    - `path`: starts with `/`. Use `{name}` for path parameters. Do not use `..`, `//` or `@`.
    - `params` (optional, up to 40): each has `name`, `in` (`path`, `query` or `body`), `required` (true or false) and `description`. Every `{name}` in the path needs a matching `path` param.
  - `oauth` (optional): `authorizeUrl`, `tokenUrl` (both `https://`), `scopes` (list of strings). The app's client id and secret go in the secrets `oauth_client_id` and `oauth_client_secret`.
  - `webhook` (optional): `{"enabled": true}`. Creates a webhook URL for the tool.
  - `free` (required): `{"noPaidPlanRequired": true, "note": "<at least 10 characters on the free tier and its limits>"}`. Set `noPaidPlanRequired` to true only after you checked the vendor's pricing page. Do not create the tool if the API needs a paid plan.

Example, a read-only tool for a public API that needs no key:

```json
{
  "slug": "weather_forecast",
  "title": "Weather forecast",
  "description": "Current weather by latitude and longitude.",
  "spec": {
    "baseUrl": "https://api.open-meteo.com",
    "auth": {"type": "none"},
    "operations": [
      {
        "name": "forecast",
        "description": "Current weather for a location.",
        "method": "GET",
        "path": "/v1/forecast",
        "params": [
          {"name": "latitude", "in": "query", "required": true, "description": "Latitude"},
          {"name": "longitude", "in": "query", "required": true, "description": "Longitude"},
          {"name": "current_weather", "in": "query", "required": false, "description": "Set true"}
        ]
      }
    ],
    "free": {"noPaidPlanRequired": true, "note": "Free for non-commercial use with no key; daily request limit applies."}
  }
}
```

Steps after creating a tool:

1. If the tool needs a key, call `custom_tools.request_secret_link` with the tool `slug` and the secret `name`. Send the user the link. Never ask for a secret in chat.
2. If the tool uses OAuth, call `custom_tools.oauth_start` and send the link. Make sure `oauth_client_id` and `oauth_client_secret` are set first.
3. If the tool uses webhooks, call `custom_tools.webhook_info` for the URL, and `custom_tools.webhook_events` to read what arrived.
4. Run an operation with `custom_tools.call`, giving `slug`, `operation` and `args` (an object keyed by param name).

Known limits: OAuth access tokens do not refresh yet, so reconnect after they expire. Free APIs can still return 429 when a daily limit is reached.
