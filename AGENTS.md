# Agents in this repository

Leoforma is the design token and Preact component library the Leo apps share; [CONTRIBUTING.md](CONTRIBUTING.md) says how to change it.

## Factory rules

The checks in `LeonardSchwier/agentic-pdlc` are required and enforce the rules; their messages say what to do. Two rules need judgment:
- When an agent makes a mistake, fix it in this order: change the design so it cannot be written, add a lint rule or check, use types, add a test. Add a line here only when none of these can work.
- A failing check is a bug report about the code, never about the check. Do not skip, weaken or baseline it to get green.
