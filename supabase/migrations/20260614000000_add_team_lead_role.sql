-- Part 1 of 3: new enum value (must commit before use in following migrations)

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'team_lead' AFTER 'manager';
