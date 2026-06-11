# Reliable Signals (p < 0.05)

Coefficients are expressed in percentage points (pp) — additive change to the rate.
All features listed have p < 0.05 and a 95% confidence interval that excludes zero.

**Actionable:** 🟢 Yes — directly controllable when composing a campaign · 🟡 Maybe — possible with segmentation or campaign strategy · 🔴 No — fixed audience/sender attribute

Use this file as a supporting reference, not as a script. The tables show which
signals are strongest on average. The notes below explain where the averages are
easy to misread or misapply.

---

## Interpretation Notes

### Email type is the biggest body-level lever

`email_type` carries one of the largest controllable performance gaps in the
dataset. In practice, this means framing matters a lot.

- `transactional` is the strongest type, but it requires a real individual trigger.
	Do not imitate transactional language when there is no real account event,
	renewal, booking, order, or obligation.
- `informative` consistently outperforms `promotional` on average. This is why the
	writer skill treats informative framing as a strong default.
- The most realistic upgrade for many campaigns is `promotional` to
	`informative`: lead with genuinely useful content, then introduce the offer as a
	secondary next step.

Guardrail:

- A thin sales email wrapped in a how-to headline is still promotional in effect.
	The informative nudge only works when the body is genuinely useful.

### Reading complexity has a format confound

`reading_complexity = simple` underperforms on average, but some of that effect is
driven by passive-consumption formats such as alerts, brief digests, or teaser
emails where low click activity is structurally normal.

Use this as the practical rule:

- For deliberate marketing emails, aim for moderate complexity.
- For alerts, digests, or low-friction updates, do not overcorrect just to avoid
	sounding "too simple."

### Urgency quality matters more than urgency presence

`urgency_type = personal` is in a separate tier from the rest. It is materially
stronger than either `genuine` or `manufactured` urgency.

Use this distinction:

- `personal`: tied to the reader's renewal, account status, booking, enrolment,
	or obligation.
- `genuine`: tied to an external constraint the sender cannot easily extend.
- `manufactured`: tied to a sender-created promotional deadline.

Important exception:

- Manufactured urgency is especially risky in announcement-style emails. It tends
	to read as editorial inflation rather than credible time pressure.

Also keep subject and body urgency separate:

- Calm subject + credible body urgency is often the better combination.
- Pressure-heavy subject language and pressure-heavy body language should not be
	stacked by default.

### Social proof is supportive, not leading

`has_social_proof = true` is associated with lower open rate on average. That does
not mean social proof is useless.

Use this as the practical rule:

- Do not lead the body with testimonials, review counts, or credibility badges.
- Use social proof later in the message, especially near the CTA when reassurance
	helps the decision.

### Purpose matters when choosing the optimisation target

Some purposes create predictable trade-offs:

- `onboard` is one of the strongest click-oriented purposes.
- `announce` performs relatively well when it stays clear and useful.
- `educate` can help opens while softening immediate clicks.
- `win-back` faces a structural headwind, so copy quality and offer relevance
	matter more than small structural tweaks.

### Link count needs interpretation, not blind optimisation

Link count signals are strongly affected by email format.

- More links often reflect newsletters, digests, and roundups, which naturally
	generate more clicks.
- Do not add links artificially to a focused conversion email just to match a
	stronger aggregate pattern.
- A very low-link body can still be right when the email has one job and one CTA.

### Offer type needs both taxonomy and interpretation

The available `offer_type` values in the taxonomy are:

- `percentage-discount`
- `free-shipping`
- `free-trial`
- `content-access`
- `bundle-deal`
- `limited-time`
- `none`

Only some of these show a reliable average effect in this appendix.

Practical interpretation:

- `percentage-discount`: tends to hurt open rate on average. Use when necessary,
	but give the discount a stronger context or reason.
- `free-trial`: the weakest open-rate signal among the reliable offer types here.
	Avoid presenting it as a commodity offer with no surrounding value.
- `content-access`: usually trades open rate for click rate. Good for lead gen,
	nurture, education, and decision-support emails.
- `bundle-deal`: tends to weaken open rate on average. It often reads as generic
	promotional packaging unless the bundle solves a clear problem.
- `limited-time`: tends to reduce opens but can help clicks slightly. Use only
	when the time constraint is credible and not the whole message.
- `free-shipping`: included in the taxonomy, but there is no reliable standalone
	effect listed in this appendix. Treat it as context-dependent rather than a
	strong default lever.
- `none`: also a valid taxonomy value. Use when the email is informational,
	relational, or transactional and does not need a formal offer.

Working rule:

- Distinctive, useful, or context-aware offers outperform commodity-style offer
	framing.
- If you must use a commodity offer, improve the surrounding message rather than
	expecting the offer label alone to carry performance.

---

## Open Rate

### Positive signals (increase open rate)

| Feature | Value | Effect | 95% CI | Actionable |
|---|---|---|---|---|
| `list_size` | Under 500 | +10.3pp | +10.0pp … +10.6pp | 🟡 Maybe |
| `email_type` | transactional | +9.3pp | +8.7pp … +9.9pp | 🟡 Maybe |
| `urgency_type` | personal | +8.4pp | +7.7pp … +9.0pp | 🟡 Maybe |
| `sender_domain_type` | edu | +6.7pp | +5.8pp … +7.5pp | 🔴 No |
| `list_size` | 500–1,999 | +5.8pp | +5.5pp … +6.1pp | 🟡 Maybe |
| `industry` | home-and-garden | +5.0pp | +3.9pp … +6.1pp | 🔴 No |
| `industry` | arts-and-creative | +4.6pp | +3.8pp … +5.4pp | 🔴 No |
| `sender_domain_type` | ac | +3.9pp | +2.7pp … +5.0pp | 🔴 No |
| `urgency_type` | genuine | +3.5pp | +3.1pp … +3.9pp | 🟡 Maybe |
| `urgency_type` | manufactured | +3.5pp | +3.2pp … +3.8pp | 🟡 Maybe |
| `cta_count` | 0 CTAs | +3.2pp | +2.4pp … +4.0pp | 🟢 Yes |
| `body_tone` | relational | +3.0pp | +2.7pp … +3.3pp | 🟢 Yes |
| `email_purpose` | onboard | +3.0pp | +2.0pp … +4.1pp | 🟡 Maybe |
| `email_purpose` | announce | +2.5pp | +2.2pp … +2.9pp | 🟡 Maybe |
| `email_type` | informative | +2.4pp | +2.1pp … +2.8pp | 🟡 Maybe |
| `sender_domain_type` | other | +2.3pp | +2.0pp … +2.6pp | 🔴 No |
| `sender_domain_type` | org | +2.2pp | +1.7pp … +2.6pp | 🔴 No |
| `offer_type` | other | +1.8pp | +0.2pp … +3.4pp | 🟢 Yes |
| `cta_count` | 1 CTA | +1.6pp | +1.3pp … +1.9pp | 🟢 Yes |
| `sender_name_type` | operational | +1.6pp | +1.2pp … +2.1pp | 🟢 Yes |
| `send_hour_bucket` | afternoon | +1.6pp | +1.4pp … +1.9pp | 🟢 Yes |
| `send_hour_bucket` | evening | +1.5pp | +1.0pp … +1.9pp | 🟢 Yes |
| `cta_count` | 4+ CTAs | +1.4pp | +1.0pp … +1.7pp | 🟢 Yes |
| `has_preheader` | true | +1.4pp | +1.1pp … +1.7pp | 🟢 Yes |
| `is_question` | true | +1.3pp | +1.0pp … +1.7pp | 🟢 Yes |
| `cta_placement` | footer | +1.2pp | +0.5pp … +2.0pp | 🟢 Yes |
| `email_purpose` | educate | +1.2pp | +0.7pp … +1.7pp | 🟡 Maybe |
| `send_day` | Saturday | +0.8pp | +0.3pp … +1.3pp | 🟢 Yes |
| `industry` | community-and-non-profit | +0.7pp | +0.1pp … +1.3pp | 🔴 No |
| `send_day` | Friday | +0.6pp | +0.3pp … +1.0pp | 🟢 Yes |
| `send_day` | Monday | +0.6pp | +0.3pp … +1.0pp | 🟢 Yes |
| `send_day` | Tuesday | +0.5pp | +0.1pp … +0.9pp | 🟢 Yes |

### Negative signals (decrease open rate)

| Feature | Value | Effect | 95% CI | Actionable |
|---|---|---|---|---|
| `subject_tone` | relational | -0.8pp | -1.3pp … -0.3pp | 🟢 Yes |
| `cta_placement` | below-fold | -0.9pp | -1.3pp … -0.5pp | 🟢 Yes |
| `has_social_proof` | true | -1.0pp | -1.3pp … -0.8pp | 🟢 Yes |
| `offer_type` | bundle-deal | -1.1pp | -1.9pp … -0.4pp | 🟢 Yes |
| `sender_domain_type` | gov | -1.1pp | -1.8pp … -0.3pp | 🔴 No |
| `subject_format` | teaser | -1.2pp | -2.3pp … -0.2pp | 🟢 Yes |
| `offer_type` | limited-time | -1.3pp | -1.7pp … -0.9pp | 🟢 Yes |
| `cta_placement` | none | -1.4pp | -2.1pp … -0.7pp | 🟢 Yes |
| `send_hour_bucket` | off-hours | -1.4pp | -2.0pp … -0.8pp | 🟢 Yes |
| `industry` | sports-and-fitness | -1.5pp | -2.1pp … -0.9pp | 🔴 No |
| `reading_complexity` | advanced | -1.5pp | -1.8pp … -1.2pp | 🟢 Yes |
| `sender_domain_type` | com-provider | -1.6pp | -3.2pp … -0.0pp | 🔴 No |
| `email_type` | soliciting_donation | -1.7pp | -2.7pp … -0.8pp | 🟡 Maybe |
| `industry` | publishing-and-media | -1.7pp | -2.3pp … -1.1pp | 🔴 No |
| `cta_placement` | above-fold | -1.8pp | -2.2pp … -1.5pp | 🟢 Yes |
| `industry` | ecommerce-and-retail | -1.9pp | -2.5pp … -1.3pp | 🔴 No |
| `offer_type` | content-access | -1.9pp | -2.2pp … -1.6pp | 🟢 Yes |
| `industry` | health-and-wellness | -2.0pp | -2.6pp … -1.4pp | 🔴 No |
| `offer_type` | percentage-discount | -2.0pp | -2.5pp … -1.5pp | 🟢 Yes |
| `subject_tone` | urgent | -2.0pp | -2.4pp … -1.6pp | 🟢 Yes |
| `list_size` | 10,000+ | -2.1pp | -2.5pp … -1.8pp | 🟡 Maybe |
| `reading_complexity` | simple | -2.9pp | -3.2pp … -2.5pp | 🟢 Yes |
| `industry` | architecture-and-construction | -3.1pp | -4.0pp … -2.2pp | 🔴 No |
| `offer_type` | free-trial | -3.1pp | -4.1pp … -2.0pp | 🟢 Yes |
| `industry` | apparel-and-fashion | -3.4pp | -4.5pp … -2.3pp | 🔴 No |
| `industry` | government-and-public-services | -3.5pp | -4.3pp … -2.8pp | 🔴 No |
| `industry` | politics | -3.6pp | -4.6pp … -2.5pp | 🔴 No |
| `industry` | legal-banking-and-finance | -4.0pp | -4.7pp … -3.4pp | 🔴 No |
| `industry` | recruitment-and-staffing | -4.5pp | -5.7pp … -3.3pp | 🔴 No |
| `industry` | utilities-manufacturing-and-agriculture | -4.9pp | -5.7pp … -4.1pp | 🔴 No |
| `industry` | automotive | -5.1pp | -5.9pp … -4.3pp | 🔴 No |
| `industry` | marketing-and-advertising | -5.5pp | -6.4pp … -4.6pp | 🔴 No |
| `cta_placement` | hero | -6.0pp | -6.6pp … -5.4pp | 🟢 Yes |
| `email_purpose` | win-back | -7.3pp | -10.4pp … -4.2pp | 🟡 Maybe |
| `industry` | software-and-technology | -8.1pp | -8.8pp … -7.3pp | 🔴 No |
| `industry` | shipping-and-transportation | -8.3pp | -9.2pp … -7.3pp | 🔴 No |
| `link_count` | 0 links | -38.2pp | -68.2pp … -8.3pp | 🟢 Yes |

---

## Click Rate

### Positive signals (increase click rate)

| Feature | Value | Effect | 95% CI | Actionable |
|---|---|---|---|---|
| `subject_has_personalization` | true | +6.3pp | +5.3pp … +7.3pp | 🟢 Yes |
| `email_type` | transactional | +4.4pp | +4.2pp … +4.7pp | 🟡 Maybe |
| `sender_name_type` | newsletter | +4.2pp | +3.5pp … +4.8pp | 🟢 Yes |
| `list_size` | Under 500 | +3.2pp | +3.1pp … +3.4pp | 🟡 Maybe |
| `email_purpose` | onboard | +1.9pp | +1.4pp … +2.3pp | 🟡 Maybe |
| `urgency_type` | personal | +1.5pp | +1.2pp … +1.8pp | 🟡 Maybe |
| `list_size` | 500–1,999 | +1.3pp | +1.1pp … +1.4pp | 🟡 Maybe |
| `offer_type` | content-access | +1.1pp | +1.0pp … +1.3pp | 🟢 Yes |
| `offer_type` | other | +1.0pp | +0.3pp … +1.8pp | 🟢 Yes |
| `sender_domain_type` | ac | +1.0pp | +0.5pp … +1.5pp | 🔴 No |
| `email_type` | informative | +0.9pp | +0.7pp … +1.1pp | 🟡 Maybe |
| `image_count` | 1–3 images | +0.9pp | +0.7pp … +1.1pp | 🟢 Yes |
| `cta_count` | 0 CTAs | +0.7pp | +0.4pp … +1.1pp | 🟢 Yes |
| `sender_domain_type` | other | +0.7pp | +0.6pp … +0.9pp | 🔴 No |
| `urgency_type` | manufactured | +0.6pp | +0.4pp … +0.7pp | 🟡 Maybe |
| `offer_type` | limited-time | +0.5pp | +0.3pp … +0.7pp | 🟢 Yes |
| `is_question` | true | +0.5pp | +0.3pp … +0.6pp | 🟢 Yes |
| `has_preheader` | true | +0.5pp | +0.4pp … +0.7pp | 🟢 Yes |
| `cta_count` | 1 CTA | +0.4pp | +0.3pp … +0.5pp | 🟢 Yes |
| `email_purpose` | announce | +0.4pp | +0.2pp … +0.6pp | 🟡 Maybe |
| `sender_name_type` | operational | +0.4pp | +0.2pp … +0.6pp | 🟢 Yes |
| `send_day` | Monday | +0.3pp | +0.1pp … +0.4pp | 🟢 Yes |
| `send_hour_bucket` | afternoon | +0.3pp | +0.2pp … +0.4pp | 🟢 Yes |
| `urgency_type` | genuine | +0.3pp | +0.1pp … +0.5pp | 🟡 Maybe |
| `cta_count` | 4+ CTAs | +0.2pp | 0.0pp … +0.3pp | 🟢 Yes |

### Negative signals (decrease click rate)

| Feature | Value | Effect | 95% CI | Actionable |
|---|---|---|---|---|
| `body_tone` | relational | -0.2pp | -0.4pp … -0.1pp | 🟢 Yes |
| `sender_name_type` | brand | -0.2pp | -0.3pp … -0.1pp | 🟢 Yes |
| `reading_complexity` | advanced | -0.3pp | -0.5pp … -0.2pp | 🟢 Yes |
| `send_day` | Saturday | -0.3pp | -0.5pp … -0.0pp | 🟢 Yes |
| `send_day` | Tuesday | -0.3pp | -0.5pp … -0.1pp | 🟢 Yes |
| `industry` | government-and-public-services | -0.4pp | -0.8pp … -0.1pp | 🔴 No |
| `body_tone` | urgent | -0.4pp | -0.6pp … -0.2pp | 🟢 Yes |
| `industry` | ecommerce-and-retail | -0.5pp | -0.8pp … -0.3pp | 🔴 No |
| `industry` | real-estate | -0.5pp | -0.8pp … -0.2pp | 🔴 No |
| `subject_format` | how-to | -0.5pp | -1.0pp … -0.1pp | 🟢 Yes |
| `send_hour_bucket` | off-hours | -0.5pp | -0.7pp … -0.2pp | 🟢 Yes |
| `industry` | utilities-manufacturing-and-agriculture | -0.6pp | -1.0pp … -0.2pp | 🔴 No |
| `cta_placement` | below-fold | -0.6pp | -0.8pp … -0.4pp | 🟢 Yes |
| `email_purpose` | educate | -0.6pp | -0.8pp … -0.3pp | 🟡 Maybe |
| `subject_tone` | urgent | -0.6pp | -0.8pp … -0.4pp | 🟢 Yes |
| `industry` | community-and-non-profit | -0.7pp | -1.0pp … -0.4pp | 🔴 No |
| `industry` | insurance | -0.7pp | -1.2pp … -0.1pp | 🔴 No |
| `link_count` | 6–10 links | -0.7pp | -0.8pp … -0.6pp | 🟢 Yes |
| `cta_placement` | hero | -0.8pp | -1.0pp … -0.5pp | 🟢 Yes |
| `email_type` | soliciting_donation | -0.9pp | -1.4pp … -0.5pp | 🟡 Maybe |
| `list_size` | 10,000+ | -0.9pp | -1.1pp … -0.8pp | 🟡 Maybe |
| `sender_domain_type` | edu | -0.9pp | -1.2pp … -0.5pp | 🔴 No |
| `industry` | arts-and-creative | -1.0pp | -1.4pp … -0.6pp | 🔴 No |
| `industry` | politics | -1.0pp | -1.4pp … -0.5pp | 🔴 No |
| `industry` | publishing-and-media | -1.0pp | -1.3pp … -0.7pp | 🔴 No |
| `industry` | entertainment-food-and-beverages | -1.1pp | -1.4pp … -0.8pp | 🔴 No |
| `industry` | hospitality-travel-and-tourism | -1.1pp | -1.4pp … -0.8pp | 🔴 No |
| `industry` | recruitment-and-staffing | -1.1pp | -1.6pp … -0.6pp | 🔴 No |
| `industry` | health-and-wellness | -1.2pp | -1.5pp … -1.0pp | 🔴 No |
| `industry` | home-and-garden | -1.2pp | -1.7pp … -0.7pp | 🔴 No |
| `industry` | legal-banking-and-finance | -1.2pp | -1.5pp … -1.0pp | 🔴 No |
| `industry` | software-and-technology | -1.3pp | -1.7pp … -1.0pp | 🔴 No |
| `cta_placement` | footer | -1.3pp | -1.6pp … -0.9pp | 🟢 Yes |
| `cta_placement` | none | -1.4pp | -1.7pp … -1.0pp | 🟢 Yes |
| `sender_domain_type` | com-provider | -1.5pp | -2.2pp … -0.8pp | 🔴 No |
| `industry` | shipping-and-transportation | -1.6pp | -2.0pp … -1.1pp | 🔴 No |
| `industry` | apparel-and-fashion | -1.7pp | -2.2pp … -1.2pp | 🔴 No |
| `industry` | automotive | -1.7pp | -2.1pp … -1.4pp | 🔴 No |
| `link_count` | 1–5 links | -1.7pp | -1.9pp … -1.5pp | 🟢 Yes |
| `subject_has_emoji` | true | -1.9pp | -3.8pp … -0.1pp | 🟢 Yes |
| `industry` | sports-and-fitness | -2.0pp | -2.3pp … -1.8pp | 🔴 No |
| `email_purpose` | win-back | -3.7pp | -5.1pp … -2.3pp | 🟡 Maybe |

---
