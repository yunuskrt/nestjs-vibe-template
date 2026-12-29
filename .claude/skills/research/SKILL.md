---
name: research
description: Run a research prompt from context/research/ and write the findings to context/docs/
argument-hint: <prompt-name>
---

# Research

Execute the research prompt: $ARGUMENTS

1. If no argument is provided, error: "Usage: /research <prompt-name>"
2. Read `context/research/<prompt-name>.md`. If it's missing, offer to create it with these headings:
   - **Output**: where to write the result (default `context/docs/<prompt-name>.md`)
   - **Research**: the question to answer, and the decision it feeds
   - **Include**: details to capture
   - **Sources**: files, docs or sites to use
3. Investigate:
   - This codebase: modules, contracts, `package.json`
   - NestJS: https://docs.nestjs.com/llms.txt and the page it lists. Other libraries: Context7 or their own docs. Web search for comparisons
   - Check versions, prices and limits at the source, and note the date
4. Write the output file: the recommendation with its reasons first, then the options compared, open questions, and sources with links
5. Summarize the recommendation. When the developer accepts it, offer to add one line to `context/decisions.md`

This skill produces documentation only. Do not change source code, and do not create branches or commits.
