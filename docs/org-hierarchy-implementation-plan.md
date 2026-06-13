# Org Hierarchy & RBAC — Implementation Plan

This document tracks the rollout of the new organizational structure, RBAC, leave approval chain, and lateness logging rules.

**Status:** Phase 1 migrations drafted — **awaiting approval before apply**

---

## Current vs. target

| Area | Current | Target |
|------|---------|--------|
| Roles | `admin`, `manager`, `employee`, `intern` | + `team_lead` with strict hierarchy |
| Org | `wing` enum (`development`, `marketing`) | 2 fixed departments + many teams |
| Teams | None | Teams with Team Lead + Manager |
| Leave approval | Manager (same wing) or Admin | Role-chain (any one eligible approver) |
| Lateness | Self-log + manager acknowledge | Self-log **or** superior marks subordinate |
| Visibility | Wing-based | Admin / Manager / Team Lead / self scopes |

---

## Migration reset

Previous draft migrations from an incomplete pass were **not** in the repo. A clean 3-file set replaces them:

| File | Purpose |
|------|---------|
| `20260614000000_add_team_lead_role.sql` | Add `team_lead` enum value (separate transaction) |
| `20260614000001_org_hierarchy_schema.sql` | Departments, teams, profile/invite restructure, late source |
| `20260614000002_org_hierarchy_rls.sql` | RBAC functions + RLS policies |

**Do not apply** until Phase 1 is approved. Run in order via `supabase db push` or Supabase MCP `apply_migration`.

---

## Phase 1 — Database schema (FOR APPROVAL)

### 1.1 Role hierarchy

```
admin (0) → manager (1) → team_lead (2) → employee / intern (3)
```

- `employee` and `intern` share rank 3 (same power level).

### 1.2 Departments (fixed)

| ID | Display name |
|----|--------------|
| `explaineddigital` | Explained Digital |
| `the_better_agency` | The Better Agency |

Legacy mapping: `development` → `explaineddigital`, `marketing` → `the_better_agency`.

### 1.3 Teams table

```
teams (
  id, name, category, department_id,
  team_lead_id → profiles,
  manager_id   → profiles (required),
  created_at, updated_at
)
```

**Categories (enum):** `developers`, `ui_ux_designers`, `testers`, `team_designers`, `digital_marketing`, `content_writers`.

`name` is free text (e.g. "Frontend Developers"); `category` is the type.

### 1.4 Profile / invitation org fields

| Role | `department_id` | `team_id` |
|------|-----------------|-----------|
| admin | NULL | NULL |
| manager | required | NULL |
| team_lead | required | required |
| employee / intern | required | required |

Removes `wing` / `company_wing` enum entirely.

### 1.5 Late arrivals

New columns:

- `source`: `self` | `superior`
- `logged_by`: profile who created the entry

### 1.6 RBAC functions (DB)

| Function | Purpose |
|----------|---------|
| `role_rank(role)` | Numeric hierarchy |
| `in_management_scope(actor, target)` | Visibility + action scope |
| `can_approve_leave(reviewer, applicant)` | Leave approval chain |
| `can_mark_late(actor, target)` | Self or superior marking |
| `can_invite_members()` | Admin + Manager |

### 1.7 Leave approval rules (enforced in `can_approve_leave`)

| Applicant | Eligible approvers |
|-----------|-------------------|
| employee / intern | Team Lead, Manager, or Admin **in scope** |
| team_lead | Manager or Admin **in scope** |
| manager | Admin only |

### 1.8 Data migration notes

- Existing users get `department_id` from legacy `wing`.
- Default "General" team created per department if a manager exists.
- Employees/interns assigned to that default team.
- **Manual follow-up:** assign real teams, team leads, and managers in admin UI after migration.

### 1.9 Open questions for approval

1. Should **managers** be required to belong to a department even if they oversee multiple teams? *(Proposed: yes — `department_id` required, `team_id` null.)*
2. Can a **team lead** manage members in multiple teams, or exactly one? *(Proposed: one team via `profiles.team_id` + `teams.team_lead_id`.)*
3. Should team creation require a team lead at creation time, or can it be assigned later? *(Proposed: optional at creation.)*
4. When a manager invites someone, must invite be restricted to their department/teams only? *(Proposed: yes — enforced in app layer Phase 2.)*

---

## Phase 2 — Backend & authorization (after DB approval)

1. Regenerate `database.generated.ts` from Supabase.
2. Add `lib/auth/permissions.ts` wrapping DB helpers + app-level checks.
3. Update server actions:
   - `leaves.ts` — use `can_approve_leave`
   - `late-arrivals.ts` — add `markLateForMember`, superior insert
   - `invitations.ts` — admin + manager invite, department/team fields
   - `users.ts` — team assignment, scoped updates
   - New `teams.ts` — admin-only CRUD
4. Update `lib/data/queries.ts` — scope filters by role.
5. Middleware — add `/team-lead/*` routes + `ROLE_DASHBOARD_PATHS`.

---

## Phase 3 — Frontend (after Phase 2)

1. **Admin:** Teams admin page (`/admin/teams`), team creation form, updated invite flow.
2. **Manager:** Scoped team directory, invite, mark-late for subordinates, approvals.
3. **Team Lead:** New dashboard `/team-lead` with approvals + late monitoring for their team.
4. **Employee / Intern:** unchanged self-service; no admin/management UI.
5. Update constants, labels, filters (department names, team category labels).
6. Hide UI by permission (`canCreateTeam`, `canInvite`, `canMarkLate`, etc.).

---

## Phase 4 — Verification

- [ ] Migration applies cleanly on staging Supabase project
- [ ] RLS: employee cannot see other profiles
- [ ] RLS: team lead sees only their team
- [ ] RLS: manager sees managed teams + team leads
- [ ] Leave: intern request approved by team lead only (not peer)
- [ ] Leave: manager request only admin can approve
- [ ] Late: superior can mark subordinate; cannot mark peer/admin
- [ ] Admin can create teams; manager cannot

---

## Apply migrations (after approval)

```bash
cd lms
supabase db push
# or apply each file via Supabase Dashboard → SQL
npx supabase gen types typescript --project-id <id> > lib/types/database.generated.ts
```

Then proceed to Phase 2.
