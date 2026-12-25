import { z } from "zod";
import sodium from "libsodium-wrappers";

import { githubJson } from "@/lib/nexus/github.server";
import { defineAdapter, defineCapability } from "@/lib/nexus/types";

/**
 * GitHub REST API — direct code editing for Claude: read files, commit
 * changes, branch, and open pull requests. Authenticated with a
 * fine-grained personal access token (GITHUB_TOKEN env var), not Google
 * OAuth, so this adapter needs no Google scopes at all.
 * https://docs.github.com/en/rest
 */
export const githubAdapter = defineAdapter({
  service: "github",
  label: "GitHub",
  description:
    "Read files and repos, and commit real edits (create/update files, branches, pull requests).",
  status: "requires-configuration",
  statusNote:
    "Official GitHub REST API v3. Needs GITHUB_TOKEN set as an environment secret (a fine-grained PAT scoped to only the repos it should touch) — never committed to source or pasted in chat.",
  docsUrl: "https://docs.github.com/en/rest",
  requiresGoogleAuth: false,
  healthCheck: async () => {
    const user = await githubJson<{ login: string }>("user");
    return { ok: true, detail: `Authenticated as ${user.login}` };
  },
  capabilities: [
    defineCapability({
      id: "github.list_my_repos",
      title: "List my repositories",
      description:
        "List every repository the authenticated token can see, including private ones — unlike browsing github.com/<user> unauthenticated, which only shows public repos.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        visibility: z.enum(["all", "public", "private"]).default("all"),
        perPage: z.number().int().min(1).max(100).default(50),
      }),
      run: (_ctx, input) =>
        githubJson(
          `user/repos?visibility=${input.visibility}&per_page=${input.perPage}&sort=updated`,
        ),
    }),
    defineCapability({
      id: "github.create_repo",
      title: "Create a new repository",
      description:
        "Create a new GitHub repository under the authenticated account (or an org it belongs to).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        org: z
          .string()
          .optional()
          .describe("Create under this org instead of the token owner's personal account."),
        private: z.boolean().default(true),
        autoInit: z
          .boolean()
          .default(true)
          .describe("Initialize with a README so the repo isn't empty."),
      }),
      run: (_ctx, input) =>
        githubJson(input.org ? `orgs/${input.org}/repos` : "user/repos", {
          method: "POST",
          body: {
            name: input.name,
            ...(input.description ? { description: input.description } : {}),
            private: input.private,
            auto_init: input.autoInit,
          },
        }),
    }),
    defineCapability({
      id: "github.get_repo",
      title: "Get repository info",
      description: "Read a repository's metadata (default branch, description, visibility, etc).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({ owner: z.string().min(1), repo: z.string().min(1) }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}`),
    }),
    defineCapability({
      id: "github.list_files",
      title: "List files in a directory",
      description: "List files and folders at a path in a repo (root if path is omitted).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        path: z.string().default(""),
        ref: z
          .string()
          .optional()
          .describe("Branch, tag, or commit SHA. Defaults to the default branch."),
      }),
      run: (_ctx, input) =>
        githubJson(
          `repos/${input.owner}/${input.repo}/contents/${input.path}${input.ref ? `?ref=${encodeURIComponent(input.ref)}` : ""}`,
        ),
    }),
    defineCapability({
      id: "github.read_file",
      title: "Read a file",
      description:
        "Read one file's decoded text content and its blob SHA (needed to update it later).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        path: z.string().min(1),
        ref: z.string().optional(),
      }),
      run: async (_ctx, input) => {
        const file = await githubJson<{
          content?: string;
          encoding?: string;
          sha: string;
          size: number;
        }>(
          `repos/${input.owner}/${input.repo}/contents/${input.path}${input.ref ? `?ref=${encodeURIComponent(input.ref)}` : ""}`,
        );
        const text =
          file.content && file.encoding === "base64"
            ? Buffer.from(file.content, "base64").toString("utf8")
            : "";
        return { path: input.path, sha: file.sha, size: file.size, content: text };
      },
    }),
    defineCapability({
      id: "github.create_or_update_file",
      title: "Create or update a file",
      description:
        "Commit a file to a branch. Pass `content` to replace the whole file, or `edits` (a list of {find, replace}) to change only parts of an existing file: each `find` must appear exactly once in the current file, and the rest of the file is left as is. For a whole-file write to an existing file, pass the sha from github.read_file.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        path: z.string().min(1),
        content: z.string().optional().describe("Whole new file content. Use this or edits, not both."),
        edits: z
          .array(z.object({ find: z.string().min(1), replace: z.string() }))
          .min(1)
          .max(50)
          .optional()
          .describe("Partial change: each find must match exactly once in the current file."),
        message: z.string().min(1),
        branch: z.string().optional(),
        sha: z.string().optional().describe("Required when overwriting an existing file with content."),
      }),
      run: async (_ctx, input) => {
        if ((input.content === undefined) === (input.edits === undefined)) {
          throw new Error("Pass exactly one of content (whole file) or edits (partial change).");
        }
        const base = `repos/${input.owner}/${input.repo}/contents/${input.path}`;
        const ref = input.branch ? `?ref=${encodeURIComponent(input.branch)}` : "";
        if (input.content !== undefined) {
          return githubJson(base, {
            method: "PUT",
            body: {
              message: input.message,
              content: Buffer.from(input.content, "utf8").toString("base64"),
              ...(input.branch ? { branch: input.branch } : {}),
              ...(input.sha ? { sha: input.sha } : {}),
            },
          });
        }
        // Partial edit: read the current file, apply each replacement once, write it back with its sha.
        const current = await githubJson<{ sha: string; content?: string; encoding?: string }>(`${base}${ref}`);
        if (!current.content || current.encoding !== "base64") {
          throw new Error(`${input.path} is not a readable text file.`);
        }
        let text = Buffer.from(current.content, "base64").toString("utf8");
        for (const [i, edit] of (input.edits ?? []).entries()) {
          const count = text.split(edit.find).length - 1;
          if (count !== 1) {
            throw new Error(`Edit ${i + 1}: find text matched ${count} times; it must match exactly once.`);
          }
          text = text.replace(edit.find, () => edit.replace);
        }
        return githubJson(base, {
          method: "PUT",
          body: {
            message: input.message,
            content: Buffer.from(text, "utf8").toString("base64"),
            sha: current.sha,
            ...(input.branch ? { branch: input.branch } : {}),
          },
        });
      },
    }),
    defineCapability({
      id: "github.create_branch",
      title: "Create a branch",
      description:
        "Create a new branch from an existing ref (defaults to the repo's default branch).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        newBranch: z.string().min(1),
        fromRef: z.string().optional(),
      }),
      run: async (_ctx, input) => {
        const base =
          input.fromRef ??
          (await githubJson<{ default_branch: string }>(`repos/${input.owner}/${input.repo}`))
            .default_branch;
        const baseRef = await githubJson<{ object: { sha: string } }>(
          `repos/${input.owner}/${input.repo}/git/ref/heads/${encodeURIComponent(base)}`,
        );
        return githubJson(`repos/${input.owner}/${input.repo}/git/refs`, {
          method: "POST",
          body: { ref: `refs/heads/${input.newBranch}`, sha: baseRef.object.sha },
        });
      },
    }),
    defineCapability({
      id: "github.list_branches",
      title: "List branches",
      description: "List a repository's branches.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        perPage: z.number().int().min(1).max(100).default(30),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/branches?per_page=${input.perPage}`),
    }),
    defineCapability({
      id: "github.create_pull_request",
      title: "Open a pull request",
      description: "Open a pull request from one branch into another.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        title: z.string().min(1),
        head: z.string().min(1).describe("Branch containing the changes."),
        base: z.string().min(1).describe("Branch to merge into, e.g. 'main'."),
        body: z.string().optional(),
        draft: z.boolean().default(false),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/pulls`, {
          method: "POST",
          body: {
            title: input.title,
            head: input.head,
            base: input.base,
            body: input.body ?? "",
            draft: input.draft,
          },
        }),
    }),
    defineCapability({
      id: "github.search_code",
      title: "Search code",
      description:
        "Search code across a repository (or org/user, if scoped in the query) using GitHub's code search syntax.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        query: z.string().min(1).describe("e.g. 'lyria repo:owner/name'"),
        perPage: z.number().int().min(1).max(50).default(10),
      }),
      run: (_ctx, input) =>
        githubJson(`search/code?q=${encodeURIComponent(input.query)}&per_page=${input.perPage}`),
    }),
    defineCapability({
      id: "github.list_pull_requests",
      title: "List pull requests",
      description: "List a repository's pull requests, filtered by state (open, closed or all).",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        state: z.enum(["open", "closed", "all"]).default("open"),
        perPage: z.number().int().min(1).max(100).default(30),
      }),
      run: (_ctx, input) =>
        githubJson(
          `repos/${input.owner}/${input.repo}/pulls?state=${input.state}&per_page=${input.perPage}`,
        ),
    }),
    defineCapability({
      id: "github.get_pull_request",
      title: "Get a pull request",
      description: "Read one pull request: its state, branches, mergeability and merge status.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        number: z.number().int().positive(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/pulls/${input.number}`),
    }),
    defineCapability({
      id: "github.merge_pull_request",
      title: "Merge a pull request",
      description:
        "Merge an open pull request now. merge_method is merge, squash or rebase. Pass sha to refuse the merge if the head has changed since you read it.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        number: z.number().int().positive(),
        merge_method: z.enum(["merge", "squash", "rebase"]).default("merge"),
        commit_title: z.string().optional(),
        commit_message: z.string().optional(),
        sha: z.string().optional(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/pulls/${input.number}/merge`, {
          method: "PUT",
          body: {
            merge_method: input.merge_method,
            ...(input.commit_title ? { commit_title: input.commit_title } : {}),
            ...(input.commit_message ? { commit_message: input.commit_message } : {}),
            ...(input.sha ? { sha: input.sha } : {}),
          },
        }),
    }),
    defineCapability({
      id: "github.update_pull_request",
      title: "Update a pull request",
      description:
        "Change a pull request's title, body or base branch, or set state to open or closed (closing without merging, or reopening).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        number: z.number().int().positive(),
        title: z.string().min(1).optional(),
        body: z.string().optional(),
        base: z.string().min(1).optional(),
        state: z.enum(["open", "closed"]).optional(),
      }),
      run: (_ctx, input) => {
        const { owner, repo, number, ...fields } = input;
        return githubJson(`repos/${owner}/${repo}/pulls/${number}`, {
          method: "PATCH",
          body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
        });
      },
    }),
    defineCapability({
      id: "github.comment_on_pull_request",
      title: "Comment on a pull request",
      description: "Post a comment on a pull request (or an issue).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        number: z.number().int().positive(),
        body: z.string().min(1),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/issues/${input.number}/comments`, {
          method: "POST",
          body: { body: input.body },
        }),
    }),
    defineCapability({
      id: "github.enable_auto_merge",
      title: "Turn on auto-merge for a pull request",
      description:
        "Ask GitHub to merge a pull request automatically once its required checks pass and reviews are in. The repo must allow auto-merge. merge_method is MERGE, SQUASH or REBASE.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1),
        repo: z.string().min(1),
        number: z.number().int().positive(),
        merge_method: z.enum(["MERGE", "SQUASH", "REBASE"]).default("SQUASH"),
      }),
      run: async (_ctx, input) => {
        const pr = await githubJson<{ node_id: string }>(
          `repos/${input.owner}/${input.repo}/pulls/${input.number}`,
        );
        return githubJson("graphql", {
          method: "POST",
          body: {
            query:
              "mutation($id: ID!, $method: PullRequestMergeMethod!) { enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: $method }) { pullRequest { number autoMergeRequest { mergeMethod } } } }",
            variables: { id: pr.node_id, method: input.merge_method },
          },
        });
      },
    }),
    defineCapability({
      id: "github.update_repo",
      title: "Update repository settings",
      description: "Change a repository's description, homepage, visibility (private), default branch, or feature switches (issues, wiki, projects). Does not delete it.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        description: z.string().optional(),
        homepage: z.string().optional(),
        private: z.boolean().optional(),
        default_branch: z.string().optional(),
        has_issues: z.boolean().optional(),
        has_wiki: z.boolean().optional(),
        has_projects: z.boolean().optional(),
      }),
      run: (_ctx, input) => {
        const { owner, repo, ...fields } = input;
        return githubJson(`repos/${owner}/${repo}`, {
          method: "PATCH",
          body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
        });
      },
    }),
    defineCapability({
      id: "github.fork_repo",
      title: "Fork a repository",
      description: "Fork a repository into the authenticated account (or an org, if given).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        organization: z.string().optional(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/forks`, {
          method: "POST",
          body: input.organization ? { organization: input.organization } : {},
        }),
    }),
    defineCapability({
      id: "github.list_commits",
      title: "List commits",
      description: "List a branch's or ref's commits, newest first.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        sha: z.string().optional().describe("Branch, tag or commit to start from."),
        perPage: z.number().int().min(1).max(100).default(30),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/commits?per_page=${input.perPage}${input.sha ? `&sha=${encodeURIComponent(input.sha)}` : ""}`),
    }),
    defineCapability({
      id: "github.get_commit",
      title: "Get a commit",
      description: "Read one commit: its message, author, and changed files.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        ref: z.string().min(1).describe("Commit SHA, branch or tag."),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/commits/${encodeURIComponent(input.ref)}`),
    }),
    defineCapability({
      id: "github.list_tags",
      title: "List tags",
      description: "List a repository's tags.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        perPage: z.number().int().min(1).max(100).default(30),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/tags?per_page=${input.perPage}`),
    }),
    defineCapability({
      id: "github.delete_file",
      title: "Delete a file",
      description: "Delete one file from a branch. Pass the file's sha from github.read_file.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        path: z.string().min(1),
        sha: z.string().min(1),
        message: z.string().min(1),
        branch: z.string().optional(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/contents/${input.path}`, {
          method: "DELETE",
          body: { message: input.message, sha: input.sha, ...(input.branch ? { branch: input.branch } : {}) },
        }),
    }),
    defineCapability({
      id: "github.list_issues",
      title: "List issues",
      description: "List a repository's issues (pull requests excluded), filtered by state.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        state: z.enum(["open", "closed", "all"]).default("open"),
        perPage: z.number().int().min(1).max(100).default(30),
      }),
      run: async (_ctx, input) => {
        const rows = await githubJson<Array<{ pull_request?: unknown }>>(
          `repos/${input.owner}/${input.repo}/issues?state=${input.state}&per_page=${input.perPage}`,
        );
        return rows.filter((r) => !r.pull_request);
      },
    }),
    defineCapability({
      id: "github.get_issue",
      title: "Get an issue",
      description: "Read one issue: its title, body, state, labels and assignees.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        number: z.number().int().positive(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/issues/${input.number}`),
    }),
    defineCapability({
      id: "github.create_issue",
      title: "Create an issue",
      description: "Open a new issue with an optional body, labels and assignees.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        title: z.string().min(1),
        body: z.string().optional(),
        labels: z.array(z.string()).optional(),
        assignees: z.array(z.string()).optional(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/issues`, {
          method: "POST",
          body: { title: input.title, body: input.body, labels: input.labels, assignees: input.assignees },
        }),
    }),
    defineCapability({
      id: "github.update_issue",
      title: "Update an issue",
      description: "Change an issue's title, body, state (open or closed), labels or assignees.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        number: z.number().int().positive(),
        title: z.string().optional(),
        body: z.string().optional(),
        state: z.enum(["open", "closed"]).optional(),
        labels: z.array(z.string()).optional(),
        assignees: z.array(z.string()).optional(),
      }),
      run: (_ctx, input) => {
        const { owner, repo, number, ...fields } = input;
        return githubJson(`repos/${owner}/${repo}/issues/${number}`, {
          method: "PATCH",
          body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
        });
      },
    }),
    defineCapability({
      id: "github.list_labels",
      title: "List labels",
      description: "List a repository's labels.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/labels?per_page=100`),
    }),
    defineCapability({
      id: "github.create_label",
      title: "Create a label",
      description: "Create a label with a name, hex colour (without #) and optional description.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        name: z.string().min(1),
        color: z.string().regex(/^[0-9a-fA-F]{6}$/),
        description: z.string().optional(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/labels`, {
          method: "POST",
          body: { name: input.name, color: input.color, description: input.description },
        }),
    }),
    defineCapability({
      id: "github.list_releases",
      title: "List releases",
      description: "List a repository's releases, newest first.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        perPage: z.number().int().min(1).max(100).default(30),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/releases?per_page=${input.perPage}`),
    }),
    defineCapability({
      id: "github.create_release",
      title: "Create a release",
      description: "Publish a release from a tag. Set draft to keep it unpublished, or prerelease for a pre-release.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        tag_name: z.string().min(1),
        name: z.string().optional(),
        body: z.string().optional(),
        target_commitish: z.string().optional().describe("Branch or commit for the tag, if it does not exist yet."),
        draft: z.boolean().default(false),
        prerelease: z.boolean().default(false),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/releases`, {
          method: "POST",
          body: {
            tag_name: input.tag_name,
            name: input.name,
            body: input.body,
            target_commitish: input.target_commitish,
            draft: input.draft,
            prerelease: input.prerelease,
          },
        }),
    }),
    defineCapability({
      id: "github.list_workflows",
      title: "List GitHub Actions workflows",
      description: "List a repository's Actions workflows.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/actions/workflows`),
    }),
    defineCapability({
      id: "github.list_workflow_runs",
      title: "List workflow runs",
      description: "List recent Actions runs, optionally for one workflow file (e.g. ci.yml) or branch.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        workflow: z.string().optional(),
        branch: z.string().optional(),
        perPage: z.number().int().min(1).max(100).default(20),
      }),
      run: (_ctx, input) => {
        const base = input.workflow
          ? `repos/${input.owner}/${input.repo}/actions/workflows/${encodeURIComponent(input.workflow)}/runs`
          : `repos/${input.owner}/${input.repo}/actions/runs`;
        const branch = input.branch ? `&branch=${encodeURIComponent(input.branch)}` : "";
        return githubJson(`${base}?per_page=${input.perPage}${branch}`);
      },
    }),
    defineCapability({
      id: "github.dispatch_workflow",
      title: "Run a workflow",
      description: "Start a workflow that has a workflow_dispatch trigger, on a branch, with optional inputs.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        workflow: z.string().min(1).describe("Workflow file name, e.g. ci.yml, or its numeric id."),
        ref: z.string().min(1).describe("Branch or tag to run on."),
        inputs: z.record(z.string(), z.string()).optional(),
      }),
      run: (_ctx, input) =>
        githubJson(
          `repos/${input.owner}/${input.repo}/actions/workflows/${encodeURIComponent(input.workflow)}/dispatches`,
          { method: "POST", body: { ref: input.ref, ...(input.inputs ? { inputs: input.inputs } : {}) } },
        ),
    }),
    defineCapability({
      id: "github.rerun_workflow_run",
      title: "Re-run a workflow run",
      description: "Re-run a finished Actions run by its run id.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        runId: z.number().int().positive(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/actions/runs/${input.runId}/rerun`, { method: "POST" }),
    }),
    defineCapability({
      id: "github.cancel_workflow_run",
      title: "Cancel a workflow run",
      description: "Cancel an Actions run that is still in progress.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        runId: z.number().int().positive(),
      }),
      run: (_ctx, input) =>
        githubJson(`repos/${input.owner}/${input.repo}/actions/runs/${input.runId}/cancel`, { method: "POST" }),
    }),
    defineCapability({
      id: "github.list_collaborators",
      title: "List collaborators",
      description: "List people with access to a repository.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/collaborators?per_page=100`),
    }),
    defineCapability({
      id: "github.list_repo_secrets",
      title: "List repository secrets",
      description: "List the names of a repository's Actions secrets. Values are never shown.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/actions/secrets`),
    }),
    defineCapability({
      id: "github.set_repo_secret",
      title: "Set a repository secret",
      description: "Create or update an Actions secret. The value is read from a server environment variable named by value_env, so it never appears in chat. Example: value_env = MY_TOKEN.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        name: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/),
        value_env: z.string().regex(/^[A-Z_][A-Z0-9_]*$/).describe("Name of the server env var holding the secret value."),
      }),
      run: async (_ctx, input) => {
        const value = process.env[input.value_env];
        if (!value) throw new Error(`Server env var ${input.value_env} is not set.`);
        const key = await githubJson<{ key_id: string; key: string }>(
          `repos/${input.owner}/${input.repo}/actions/secrets/public-key`,
        );
        await sodium.ready;
        const publicKey = sodium.from_base64(key.key, sodium.base64_variants.ORIGINAL);
        const encrypted = sodium.to_base64(
          sodium.crypto_box_seal(sodium.from_string(value), publicKey),
          sodium.base64_variants.ORIGINAL,
        );
        await githubJson(`repos/${input.owner}/${input.repo}/actions/secrets/${input.name}`, {
          method: "PUT",
          body: { encrypted_value: encrypted, key_id: key.key_id },
        });
        return { ok: true, name: input.name };
      },
    }),
    defineCapability({
      id: "github.delete_repo_secret",
      title: "Delete a repository secret",
      description: "Delete an Actions secret by name.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        name: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/actions/secrets/${input.name}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "github.list_webhooks",
      title: "List webhooks",
      description: "List a repository's webhooks.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/hooks`),
    }),
    defineCapability({
      id: "github.create_webhook",
      title: "Create a webhook",
      description: "Add a webhook that POSTs chosen events to a URL. The signing secret is read from a server env var named by secret_env (optional).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        url: z.string().url(),
        events: z.array(z.string()).default(["push"]),
        active: z.boolean().default(true),
        secret_env: z.string().regex(/^[A-Z_][A-Z0-9_]*$/).optional(),
      }),
      run: (_ctx, input) => {
        const secret = input.secret_env ? process.env[input.secret_env] : undefined;
        return githubJson(`repos/${input.owner}/${input.repo}/hooks`, {
          method: "POST",
          body: {
            name: "web",
            active: input.active,
            events: input.events,
            config: { url: input.url, content_type: "json", ...(secret ? { secret } : {}) },
          },
        });
      },
    }),
    defineCapability({
      id: "github.update_webhook",
      title: "Update a webhook",
      description: "Change a webhook's URL, events, or active flag.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        hook_id: z.number().int().positive(),
        url: z.string().url().optional(),
        events: z.array(z.string()).optional(),
        active: z.boolean().optional(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/hooks/${input.hook_id}`, {
        method: "PATCH",
        body: {
          ...(input.events ? { events: input.events } : {}),
          ...(input.active !== undefined ? { active: input.active } : {}),
          ...(input.url ? { config: { url: input.url, content_type: "json" } } : {}),
        },
      }),
    }),
    defineCapability({
      id: "github.ping_webhook",
      title: "Ping a webhook",
      description: "Send a test ping to a webhook.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        hook_id: z.number().int().positive(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/hooks/${input.hook_id}/pings`, { method: "POST" }),
    }),
    defineCapability({
      id: "github.delete_webhook",
      title: "Delete a webhook",
      description: "Remove a webhook.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        hook_id: z.number().int().positive(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/hooks/${input.hook_id}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "github.delete_repo",
      title: "Delete a repository",
      description: "Permanently delete a repository. This cannot be undone. Set confirm to the exact full name, owner/repo, to proceed.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        confirm: z.string().min(1),
      }),
      run: (_ctx, input) => {
        const full = `${input.owner}/${input.repo}`;
        if (input.confirm !== full) throw new Error(`Set confirm to exactly "${full}" to delete it.`);
        return githubJson(`repos/${full}`, { method: "DELETE" });
      },
    }),
    defineCapability({
      id: "github.list_gists",
      title: "List my gists",
      description: "List the authenticated user's gists.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
      }),
      run: (_ctx, input) => githubJson("gists"),
    }),
    defineCapability({
      id: "github.create_gist",
      title: "Create a gist",
      description: "Create a gist from files: a map of filename to content.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        description: z.string().optional(),
        public: z.boolean().default(false),
        files: z.record(z.string(), z.object({ content: z.string() })),
      }),
      run: (_ctx, input) => githubJson("gists", { method: "POST", body: { description: input.description, public: input.public, files: input.files } }),
    }),
    defineCapability({
      id: "github.update_gist",
      title: "Update a gist",
      description: "Change a gist's description or files. Set a file's content to null to delete it.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        gist_id: z.string().min(1),
        description: z.string().optional(),
        files: z.record(z.string(), z.object({ content: z.string().nullable() })).optional(),
      }),
      run: (_ctx, input) => githubJson(`gists/${input.gist_id}`, { method: "PATCH", body: { description: input.description, files: input.files } }),
    }),
    defineCapability({
      id: "github.delete_gist",
      title: "Delete a gist",
      description: "Delete a gist.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        gist_id: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`gists/${input.gist_id}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "github.get_branch_protection",
      title: "Get branch protection",
      description: "Read a branch's protection rules.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        branch: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/branches/${encodeURIComponent(input.branch)}/protection`),
    }),
    defineCapability({
      id: "github.set_branch_protection",
      title: "Set branch protection",
      description: "Replace a branch's protection rules. rules is the full GitHub protection object (required_status_checks, enforce_admins, required_pull_request_reviews, restrictions).",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        branch: z.string().min(1),
        rules: z.record(z.string(), z.any()),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/branches/${encodeURIComponent(input.branch)}/protection`, { method: "PUT", body: input.rules }),
    }),
    defineCapability({
      id: "github.delete_branch_protection",
      title: "Remove branch protection",
      description: "Remove all protection rules from a branch.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        branch: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/branches/${encodeURIComponent(input.branch)}/protection`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "github.list_reviews",
      title: "List pull request reviews",
      description: "List reviews on a pull request.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        number: z.number().int().positive(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/pulls/${input.number}/reviews`),
    }),
    defineCapability({
      id: "github.create_review",
      title: "Review a pull request",
      description: "Approve, request changes on, or comment on a pull request. event is APPROVE, REQUEST_CHANGES or COMMENT.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        number: z.number().int().positive(),
        event: z.enum(["APPROVE", "REQUEST_CHANGES", "COMMENT"]),
        body: z.string().optional(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/pulls/${input.number}/reviews`, { method: "POST", body: { event: input.event, body: input.body ?? "" } }),
    }),
    defineCapability({
      id: "github.request_reviewers",
      title: "Request reviewers",
      description: "Ask people to review a pull request.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        number: z.number().int().positive(),
        reviewers: z.array(z.string()).min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/pulls/${input.number}/requested_reviewers`, { method: "POST", body: { reviewers: input.reviewers } }),
    }),
    defineCapability({
      id: "github.list_issue_comments",
      title: "List issue comments",
      description: "List comments on an issue or pull request.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        number: z.number().int().positive(),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/issues/${input.number}/comments`),
    }),
    defineCapability({
      id: "github.add_collaborator",
      title: "Add a collaborator",
      description: "Invite a user to a repository with a permission level.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        username: z.string().min(1),
        permission: z.enum(["pull", "triage", "push", "maintain", "admin"]).default("push"),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/collaborators/${input.username}`, { method: "PUT", body: { permission: input.permission } }),
    }),
    defineCapability({
      id: "github.remove_collaborator",
      title: "Remove a collaborator",
      description: "Remove a user's access to a repository.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
        username: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/collaborators/${input.username}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "github.star_repo",
      title: "Star a repository",
      description: "Star a repository as the authenticated user.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`user/starred/${input.owner}/${input.repo}`, { method: "PUT" }),
    }),
    defineCapability({
      id: "github.unstar_repo",
      title: "Unstar a repository",
      description: "Remove the authenticated user's star from a repository.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`user/starred/${input.owner}/${input.repo}`, { method: "DELETE" }),
    }),
    defineCapability({
      id: "github.list_orgs",
      title: "List my organizations",
      description: "List organizations the authenticated user belongs to.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
      }),
      run: (_ctx, input) => githubJson("user/orgs"),
    }),
    defineCapability({
      id: "github.list_org_members",
      title: "List organization members",
      description: "List members of an organization.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        org: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`orgs/${input.org}/members?per_page=100`),
    }),
    defineCapability({
      id: "github.create_org_repo",
      title: "Create an organization repository",
      description: "Create a repository inside an organization.",
      implementation: "google-rest-api",
      scopes: [],
      mutating: true,
      input: z.object({
        org: z.string().min(1),
        name: z.string().min(1),
        description: z.string().optional(),
        private: z.boolean().default(true),
      }),
      run: (_ctx, input) => githubJson(`orgs/${input.org}/repos`, { method: "POST", body: { name: input.name, description: input.description, private: input.private } }),
    }),
    defineCapability({
      id: "github.list_dependabot_alerts",
      title: "List Dependabot alerts",
      description: "List open dependency vulnerability alerts for a repository.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/dependabot/alerts?state=open`),
    }),
    defineCapability({
      id: "github.list_code_scanning_alerts",
      title: "List code scanning alerts",
      description: "List open code scanning alerts for a repository.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/code-scanning/alerts?state=open`),
    }),
    defineCapability({
      id: "github.list_environments",
      title: "List deployment environments",
      description: "List a repository's deployment environments.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/environments`),
    }),
    defineCapability({
      id: "github.list_deploy_keys",
      title: "List deploy keys",
      description: "List a repository's deploy keys.",
      implementation: "google-rest-api",
      scopes: [],
      input: z.object({
        owner: z.string().min(1), repo: z.string().min(1),
      }),
      run: (_ctx, input) => githubJson(`repos/${input.owner}/${input.repo}/keys`),
    }),
  ],
});

export default githubAdapter;
