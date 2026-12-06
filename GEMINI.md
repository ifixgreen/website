# AI Assistant Guidelines for iFix Green Solutions Website

## 🚨 MANDATORY RULES

### 1. Always Read `README.md` First
- **Before beginning ANY task**, query, bug fix, feature development, or configuration change, you **MUST always read `README.md`** first.
- This ensures you are fully aware of current architecture, live infrastructure (DNS, email routing, domain setup), project structure, and the latest entries in the work log.

### 2. Always Update `README.md` Work Log
- Whenever you perform **ANY** task, fix, feature, modification, or configuration change:
  - Locate the `## 📜 Complete Work & Change Log` section in `README.md`.
  - Add a bullet point entry under today's date summarizing the changes made, files touched, or infrastructure updated.
  - Maintain reverse chronological order (newest dates at the top).

### 3. Commit and Push
- Ensure `README.md` is committed and pushed to GitHub (`main` branch) together with your code changes, ensuring documentation is always in sync across local and remote repositories.

### 4. Always Use `/swarm` (Multi-Agent Swarm Coordination) & Scope Guardrails
- **Always use `/swarm`** (multi-agent swarm coordination) for all tasks, checks, audits, and development in this project.
- If a session starts without an active swarm, **remind the user to invoke `/swarm`** before proceeding; whenever `/swarm` is active, coordinate all work through the active swarm.
- **Strict Scope Exclusion**: Keep Drone Operations strictly excluded from this project and repository.
- **Production Apps Script Protection**: Never edit Production Google Apps Script projects or deployments without explicit user approval.

### 5. Always Show Preview or Dev Before Production
- Never apply, deploy, or push changes directly to final Production without first showing a **Preview** (local dev server / staging URL / screenshot) or **Dev** deployment to the user for review and explicit approval.
- Wait for the user's explicit sign-off on the Preview/Dev result before publishing, deploying, or pushing to Production (`main` / live site).
