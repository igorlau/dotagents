# Pull request comments

Post one comment for each finding. Put it inline on the line of the finding. When the diff does not contain that line, post it on the pull request.

Every comment on the pull request has this structure, which includes replies and summaries:

```text
Problem Statement:
    <one short sentence for a person: the context and the problem>
Proposed Solution:
    <one short sentence for a person: how to fix the problem>
Additional Context:
    <further information for an LLM>
```

Keep the first two sentences free of code detail that a person does not need. Under Additional Context, put what an agent needs to fix the finding: the axis, the severity, the class, `path:line`, the Scenario or the Cost, the Proof, and the related topics.

When there is no finding, post no comment, and tell the user.
