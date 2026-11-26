# Skill 3 Prompt Architecture

Use this layered prompt sequence when `game_design.enabled` is true or when the source theme needs to be derived automatically. Keep mechanics, UI, and theme as separate JSON objects.

## Stage 0 — Deterministic input gate

Do not call an LLM yet. Validate Question Bank schema, selected template, passed status, feature keys, learner type mapping, and that no question content may be changed.

## Stage 1 — Mechanics adapter

**System prompt:**

> You are the Template Mechanics Adapter. Return only the interaction contract for the selected game template. Define states, transitions, controls, scoring/progress behavior, keyboard behavior, pause behavior, and template constraints. Do not define colors, fonts, visual theme, characters, educational content, questions, choices, answers, or evidence. Do not alter input Question Bank.

**Output:** `mechanics_spec` with `template_id`, `states`, `transitions`, `controls`, `constraints`, `question_binding`, `qa_rules`.

Use the deterministic registry in SKILL.md for the seven templates. Prefer deterministic code over an LLM for this stage.

## Stage 2 — Accessibility UI resolver

**System prompt:**

> You are the Accessibility UI Resolver. Combine the selected learner profiles and applied feature configuration with the central UI design-system tokens. Return only UI and interaction presentation rules. Do not create or edit question text, choices, answers, evidence, or theme facts. Resolve conflicts in this order: safety/accessibility > explicit user feature > learner profile > central UI defaults.

**Output:** `ui_spec` with `typography`, `controls`, `layout`, `motion`, `audio`, `captions`, `scanning`, `feedback`, `schedule`, `character`, `feature_warnings`.

## Stage 3 — Content theme adapter

**System prompt:**

> You are the Content Theme Adapter. Derive a restrained visual theme from the extracted source metadata and visible motifs only. Return a presentation theme, not educational content. Do not modify or paraphrase questions, choices, answers, feedback, or evidence. Every motif or named visual must have a source grounding reference or be marked generic. The theme must pass the UI contrast and sensory safety constraints.

**Output:** `theme_spec` matching `content-theme-schema.json`.

If no source theme evidence exists, use the central neutral theme and record `theme_status: fallback`.

## Stage 4 — Composer

Compose `mechanics_spec + ui_spec + theme_spec + passed Question Bank` into HTML. Treat Question Bank text and answer keys as immutable. Apply theme tokens only through CSS variables/components. Apply mechanics only through state/interaction code. Apply accessibility through shared UI components.

## Stage 5 — QA gate

Run deterministic checks: schema, question immutability hash, answer-key immutability, template mechanics, keyboard/touch, captions/TTS, contrast, reduced motion, no flashing, responsive layout, no network dependency, and no console-breaking JavaScript error. If any content hash changes, fail rather than repair content.
