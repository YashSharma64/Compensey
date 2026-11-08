---
name: new-feature
description: Workflow for implementing a new feature or vertical slice in Compensey.
---

# New Feature Implementation Workflow

Follow this procedure when you implement a new feature or vertical slice in Compensey.

Always explain every plan, change, and report in **ASD-STE100 (Simplified Technical English)**. Keep sentences short (under 25 words). Use active voice. Express one concept per sentence.

---

## Step 1: Read Context and Inspect Code (Phase 1 — Understand)

1. Inspect `git status`. Do not modify or discard existing user changes.
2. Read `AGENTS.md` and `REVIEW.md` completely.
3. Read the relevant pages in `docs/`:
   - `docs/architecture.md`
   - `docs/conventions.md`
   - `docs/good-practices.md`
   - `docs/bad-practices.md`
4. Read recent records in `backlog/` to understand previous design decisions.
5. Inspect the existing code, data schemas, and interfaces affected by the task.
6. **Rule:** Do not write, edit, or delete any code in this step.

---

## Step 2: Create Vertical-Slice Plan (Phase 2 — Plan)

Write a clear, concise plan in ASD-STE100 before you write code. Include:

1. **User Outcome**: Describe the exact user-facing behavior or API result.
2. **Affected Files**: List all files to create, modify, or delete.
3. **Implementation Steps**: Write numbered, sequential steps.
4. **Core Principles Check**:
   - Confirm the LLM does not calculate, rank, or invent numbers.
   - Confirm the fallback engine works with Gemini switched off.
5. **Risks and Boundaries**: Identify edge cases, missing data paths, and scale limits.
6. **Validation Strategy**:
   - State specific automated tests (`pytest`, lint, build).
   - State live verification steps (real endpoint call, browser check).
7. **Backlog Record**: State the target file path in `backlog/NNN-<slug>.md`.

---

## Step 3: Wait for Approval (Approval Gate)

1. Present the vertical-slice plan to the user.
2. Request explicit user approval (`APPROVED`, `IMPLEMENT`, or `PROCEED`).
3. **Forbidden before approval:**
   - Writing, modifying, or deleting source files.
   - Installing new dependencies.
   - Retraining or deleting model artifacts.
   - Destructive Git commands.

---

## Step 4: Implement Minimally (Phase 3 — Implement)

1. Switch to a dedicated branch if instructed: `cmp-<nnn>-<slug>`.
2. Implement only the approved changes with the smallest diff.
3. Obey architectural layering:
   - Routes (`app/api/`) validate schemas and stream responses.
   - Services (`app/services/`) contain business and ML logic.
   - Models run only during designated training or inference; never at import time.
4. Obey numeric hygiene:
   - Keep scores as normalized floats in `[0, 1]`.
   - Never use ad-hoc `* 100` or `.1f` on normalized floats.
5. Obey code limits:
   - Functions must have 60 lines or fewer.
   - Files must have 300 lines or fewer.
   - Justify any necessary exception in a comment.

---

## Step 5: Verify Implementation (Phase 4 — Verify)

A green build is not enough. You must verify real behavior:

1. **Backend Verification**:
   - Run code checks: `ruff check`, `ruff format --check`, `mypy`.
   - Run unit tests: `pytest`.
   - Make a real call to the modified endpoint and inspect output.
2. **ML and Score Verification**:
   - Run golden score checks against fixture datasets.
   - Verify reference scores did not change unexpectedly.
3. **Frontend Verification**:
   - Run build: `npm --prefix frontend run build`.
   - Run linter if configured.
   - Check the complete UI flow in a browser (Home $\to$ Loading $\to$ Result $\to$ Strategy).
4. **Fallback Verification**:
   - Test the flow with `GEMINI_API_KEY` disabled or empty.
   - Confirm the deterministic template engine returns valid output.
5. **SSE Streaming Verification** (if streaming changed):
   - Verify monotonic progress (`0` to `100`).
   - Verify proper error termination on client abort.

---

## Step 6: Review Against Standards

1. Follow the review checklists in `REVIEW.md`.
2. Check for anti-patterns:
   - Check that functions stay $\le 60$ LOC.
   - Check that files stay $\le 300$ LOC.
   - Check that no dead code, print statements, or swallowed errors exist.
   - Check that no secrets or user review text appear in logs.
3. If issues are found, resolve them via the fix loop in `REVIEW.md`.

---

## Step 7: Record Memory in Backlog (Phase 5 — Record)

1. Identify the next sequential number in `backlog/` (e.g., `backlog/001-<feature-slug>.md`).
2. Write the memory record using the following structure:
   - **Title and Metadata**: Feature name, date, branch, author.
   - **Context & Problem**: Why this change was necessary.
   - **Solution & Architecture**: What was implemented and how.
   - **Files Changed**: Exact list of created and modified files.
   - **Verification Results**: Automated test outputs, manual endpoint calls, browser checks.
   - **Known Limitations & Debt**: Any deferred items or trade-offs.
   - **Next Steps**: Follow-up tasks for subsequent slices.
3. Update the debt register in `AGENTS.md` if any issue remains open.
4. Report completion to the user in ASD-STE100 language.

