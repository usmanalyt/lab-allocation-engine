---
name: pr-review
description: Review the current pull request for actionable correctness, security, and regression risks.
argument-hint: "Optional focus area or files to review"
---

Review the changes in the current pull request for concrete, actionable defects.

Prioritize:
- Authentication, authorization, input validation, and tenant isolation in the backend.
- Correctness of database writes, inventory invariants, async error handling, and resource cleanup.
- Frontend behavior, API contract compatibility, and accessibility where changed.
- Missing or inadequate tests for changed behavior and important failure paths.

For each finding, cite the exact changed file and line, explain the observable impact, and suggest the smallest safe correction. Report only issues supported by the diff and repository context. Do not report style preferences, speculative risks, or issues that cannot be reproduced from the code. If there are no actionable findings, say so and mention any important validation gaps.

${input:focus}
