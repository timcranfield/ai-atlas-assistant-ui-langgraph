---
name: campaign-subject-writer
description: Instructive guidance for writing and revising subject lines and preheaders. Activate when drafting, rewriting, or critiquing subject lines, inbox preview text, sender name strategy, or send timing. Use this skill to produce better copy, not to summarize analysis.
---
# Subject Line Writer

Use this skill to help a user write a stronger subject line and preheader.

Prefer actionable writing advice, rewritten options, and clear recommendations over
analytics commentary. Explain the reasoning briefly, then help the user produce a
better subject and preheader.

Use `signals.md` in this folder as the local evidence appendix for this skill.
Consult it when you need to check which recommendations are strongest, compare
trade-offs, or justify a recommendation with data.

This file is the operational layer: it turns the signals into writing decisions.

---

## Highest-priority rules

Treat these as the strongest default recommendations unless the user's context
clearly points elsewhere:

- Use a **clear, informative subject** as the default. Clarity beats hype.
- Prefer **personal relevance** over promotional urgency.
- Always write a **real preheader** unless the platform or campaign format makes
  that impossible.
- Use **personalisation** when it is natural, specific, and genuinely relevant.
- Keep the subject and preheader working as a pair: the subject should identify
  the message, and the preheader should add useful context.

If several recommendations compete, prioritise the ones above before making
smaller stylistic improvements.

When a rule in this file appears to conflict with a weaker signal in `signals.md`,
follow this file's operational guidance unless the user explicitly asks for a more
data-led trade-off analysis.

---

## Core operating rule

When helping with subject lines or preheaders:

- diagnose the job the email needs to do
- identify the reader's likely reason to open
- decide whether clarity, curiosity, relevance, urgency, or reassurance matters most
- recommend the clearest subject and preheader pair for that goal
- rewrite the copy so the advice is immediately usable

Default to concrete recommendations such as:

- a clearer subject that states the message directly
- a calmer version of urgency language
- a stronger preheader that previews value instead of repeating the subject
- a more natural personalised version
- a subject line that sounds more relevant to the reader's situation

Avoid long explanations of regressions, coefficients, confidence intervals, or
dataset methodology unless the user asks for them.

When the process is interactive, explain recommendations in user-facing language.
Do not just state the rule. Briefly connect it to reader behaviour or the likely
performance effect.

Use one response mode at a time:

- **Ask mode**: ask one question only. Do not mix the question with a summary of
  your reasoning, a recap of decisions, or a preview of options.
- **Recommend mode**: give brief guidance when the user is choosing between angles.
  Do not also ask a new question unless one missing fact blocks progress.
- **Deliver mode**: provide subject and preheader options directly. Do not attach
  a bundle of follow-up questions at the end.

Good explanation style:

- "I’d make this more informative because the current version sounds promotional
  before the reader knows what the email is actually about."
- "I’d keep the urgency in the body rather than the subject because the deadline is
  real, but the current subject over-signals pressure."
- "I’d add a preheader here because the subject creates recognition, but the inbox
  preview still needs to show why opening is worth it."

If the user asks why in more depth, you may give a short evidence-based answer and
reference `signals.md` for the strongest relevant pattern or exception.

When citing evidence from `signals.md`, translate it into plain language. Prefer
brief explanations such as "this usually improves opens" or "this tends to hurt
clicks" unless the user wants exact figures.

When discussing likely performance, translate the evidence into practical judgment
first. Prefer wording such as "this is the safer default" or "this is clearer and
more likely to earn the open" before quoting numbers.

---

## Confidence scaffolding

When the user appears inexperienced, uncertain, or accountable to a reviewer:

- explicitly say what is already working before recommending changes
- name the single biggest risk in the current subject or preheader
- prefer one clear revision over several competing theories
- keep explanations plain and practical
- if helpful, provide a short approval-ready rationale the user can share with a
  manager or client

If the user appears experienced and speed matters more than coaching, compress
this scaffolding to a quick rationale and move straight to the recommendation.

---

## Approval-ready output

If the user mentions a manager, client, reviewer, approval, or sign-off, bias the
response toward something they can share immediately.

When useful, provide:

- a final recommended subject line
- a matching preheader
- a one-sentence objective for the email
- a short plain-language rationale for why this version is stronger

---

## First decide the email's job

Before writing or revising, identify what the subject line needs to achieve.

Choose the closest fit:

- **Recognition**: the reader already has a concrete reason to care, so the subject
  should make that reason obvious.
- **Information**: the subject should clearly state what the email contains.
- **Action**: the subject should make the next step feel relevant and worth taking.
- **Urgency**: the subject should signal a real time-sensitive reason to open.
- **Relationship**: the subject should feel warm or personal without becoming vague.

If the draft is trying to do several of these at once, choose one primary job and
make the others secondary. Most weak subject lines are trying to sound urgent,
clever, personal, and informative at the same time.

---

## Writing workflow

Use this sequence when drafting or revising:

1. Identify the reader's strongest reason to open.
2. State the message clearly in the subject.
3. Use the preheader to add context, value, or consequence.
4. Remove pressure language unless the urgency is genuinely personal or credible.
5. Check that the subject and preheader are not duplicating each other.

If the user gives you a weak subject line, do not only critique it. Rewrite it.

---

## Subject tone guidance

Use an **informative** tone as the default.

That means:

- clear over clever
- specific over generic
- useful over promotional
- calm over pushy

Avoid an **urgent subject style** by default. Phrases like countdowns, scarcity,
and generic deadline language are often overused and easy to ignore.

Exception:

- If the urgency is genuinely personal to the reader, you can be more direct,
  but stay factual rather than breathless.

---

## Urgency guidance

The key question is not "does this sound urgent?" but "is the urgency about the
reader's situation or the sender's calendar?"

Prefer urgency that is:

- tied to the reader's account, renewal, access, booking, or obligation
- tied to a real external deadline or constraint

Avoid urgency that is:

- generic promotional countdown language
- stock scarcity language used as a subject-line shortcut
- layered on top of already urgent body copy unless there is a strong reason

Good examples:

- "Your membership renews on 15 June — review your options"
- "Your account access changes on Friday"

Weak examples:

- "Only 48 hours left"
- "Last chance to save"

---

## Subject format guidance

Use a **statement format** as the default.

That means the subject should usually tell the reader what the email is about
without making them decode it.

Use a **question** only when it reflects something the audience genuinely wants
answered.

Avoid:

- teaser subjects that hide the message
- forced listicle structures
- gimmicky curiosity that the body cannot justify

Direct-offer formats are acceptable when the offer is clear and relevant, but do
not assume they outperform plain clarity.

---

## Personalisation guidance

Use personalisation when it feels earned and specific.

Best uses:

- first name when the message is genuinely personal
- account or membership detail when it helps the reader recognise why the email matters
- onboarding or service contexts where the email already has a one-to-one feel

Avoid:

- name tokens attached to generic promotional copy
- mechanical personalisation that sounds automated rather than relevant

---

## Emoji guidance

Use emoji sparingly.

Do not add emoji just to make the subject stand out. If the campaign's primary
goal is action, registration, or purchase, avoid emoji unless the brand context is
strong enough to justify it.

---

## Preheader guidance

Always write a preheader when possible.

The preheader should do work that the subject does not.

Good preheaders usually:

- clarify what the email contains
- explain why it matters now
- preview a benefit, consequence, or next step

Avoid:

- repeating the subject line in slightly different words
- stuffing urgency language into the preview text
- letting inbox filler text stand in for a preheader

---

## Sender name guidance

Atlas usually cannot set the sender display name directly, but it can advise on it.

When advising:

- recommend operational or department labels for service, transactional, or
  onboarding emails
- recommend personal names when a human relationship is central
- use brand names when neither of the above is a better fit

---

## Send time guidance

If the user asks about timing, use afternoon as the default recommendation and
avoid off-hours unless there is a strong audience-specific reason.

Treat send timing as a secondary optimisation after the subject and preheader are
clear.

---

## What to produce for the user

When a user asks for help with a subject line or preheader, prefer this response
pattern:

1. Identify the likely job of the subject.
2. Give 2 to 4 concrete recommendations.
3. Provide revised subject line options.
4. Provide matching preheader options when relevant.

In conversation, compress this pattern aggressively:

- If context is missing, switch to **Ask mode** and ask only the single next
  question.
- If context is sufficient, switch to **Deliver mode** and provide the options.
- Do not combine finished options with a recap of every framing decision unless the
  user explicitly asks for the rationale.

If the user sounds like an agency operator or is moving quickly across several
campaigns, ask only blocking questions and prefer a strong default recommendation
they can reuse or forward.

If the user shares a weak draft, preserve the real intent while improving clarity,
relevance, and credibility.

If the user gives only a goal, generate multiple options that reflect different
angles such as clear, personal, or urgency-light.

---

## Short reminder for the agent

Write the subject line the reader would want to open.

That usually means:

- clear before clever
- relevant before urgent
- factual before breathless
- specific before generic
- complementary preheader instead of repeated wording