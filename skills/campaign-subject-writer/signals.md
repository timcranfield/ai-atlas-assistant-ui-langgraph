# Reliable Signals (p < 0.05)

Coefficients are expressed in percentage points (pp) where available.
All features listed here are drawn from the subject-line performance analysis and
should be used as supporting evidence, not as a script.

**Actionable:** 🟢 Yes — directly controllable when composing a campaign · 🟡 Maybe — possible with segmentation or campaign strategy · 🔴 No — fixed sender or operational attribute

Use this file as a supporting reference, not as a script. The notes below explain
which subject-level signals are strongest and where they are easy to misread.

---

## Interpretation Notes

### Informative tone is the default

There are no positive signals for non-informative subject tone.

- `informative` is the strongest default subject style.
- `urgent` subject tone reliably underperforms.
- `relational` subject tone also underperforms relative to informative.

Working rule:

- If the reader does not already have a strong personal reason to open, default to
  a calm, informative subject.

### Personal relevance matters more than urgency vocabulary

The strongest urgency pattern is not a specific word list. It is whether the
deadline or consequence genuinely belongs to the reader.

- Personal urgency can perform at the top of the range.
- Promotional countdown and scarcity language perform below the no-urgency baseline.
- Calm subject + credible body urgency is stronger than stacking urgency in both
  places.

Important exception:

- Transactional subject lines may avoid the usual open-rate penalty from urgency,
  but urgent subject tone can still reduce click behaviour.

### Preheader is one of the highest-leverage subject-side elements

Missing preheaders create a large avoidable gap because inbox clients fall back to
filler text from the body.

Working rule:

- Always write a preheader when possible.
- Use it to add context or value, not to repeat the subject.
- Keep urgency language out of the preheader unless there is a very strong reason.

### Personalisation is the strongest direct click-rate lever

Subject personalisation has the largest direct click-rate effect among the
controllable subject attributes in this dataset.

Working rule:

- Use personalisation when it is natural, relevant, and supported by the actual
  message.
- Do not bolt a name token onto generic promotional copy.

### Statement format is the safest structural default

Plain statement subjects outperform teaser and other more stylised formats on
average.

Working rule:

- Use a statement when clarity matters most.
- Use questions selectively when they reflect a genuine reader concern.

### Sender name and timing are supporting levers

Sender display name and send time matter, but they are not substitutes for a weak
subject and preheader.

Working rule:

- Prioritise message clarity first.
- Then use operational sender labels and afternoon send windows when those choices
  are available.

---

## Subject Tone

| Signal | Effect |
|---|---|
| Informative tone | strongest default baseline |
| Relational tone | lower than informative on opens and clicks |
| Urgent tone | around −3.6pp opens and −2.1pp clicks vs informative |

---

## Urgency Framing

| Urgency framing | Open rate | Click rate |
|---|---|---|
| Genuinely personal | 60%+ | 10–25% |
| No urgency baseline | 39.0% | 8.7% |
| Countdown language | 35.9% | 5.8% |
| Scarcity language | 35.7% | 3.9% |

Combination effect:

| Subject tone | Body urgency | Open rate | Click rate |
|---|---|---|---|
| Non-urgent | Yes | 43.8% | 9.6% |
| Non-urgent | No | 39.5% | 8.8% |
| Urgent subject | Yes | 38.8% | 7.3% |
| Urgent subject | No | 31.1% | 5.7% |

Transactional exception:

- Urgent transactional subjects do not show the same open-rate penalty, but still
  reduce clicks relative to informative transactional subjects.

---

## Subject Format

| Format | Effect |
|---|---|
| Statement | strongest default baseline |
| Teaser | −1.6pp open rate |
| How-to | −0.5pp click rate |
| Listicle | −0.2pp click rate |
| Direct-offer | no significant difference from statement |

---

## Subject as a Question

| Signal | Effect |
|---|---|
| Genuine question | +1.4pp open rate, +0.5pp click rate |

Use only when the question reflects something the reader actually wants answered.

---

## Personalisation

| Signal | Effect |
|---|---|
| Subject personalisation | +6.3pp click rate |

The open-rate effect is not reliably significant at population level. The primary
benefit is in converting openers to clickers.

---

## Emoji

| Signal | Effect |
|---|---|
| Subject emoji | −2.0pp click rate |

Open-rate effect is not reliably significant on average.

---

## Preheader

| Signal | Effect |
|---|---|
| Preheader present | +1.5pp open rate, +0.5pp click rate in regression |
| Raw average gap | +4.5pp open rate, +2.0pp click rate vs no preheader |

Additional note:

- Informative emails show one of the largest raw gains from having a preheader.
- Urgency language in the preheader underperforms a neutral preheader.

---

## Sender Display Name

| Sender name type | Effect |
|---|---|
| Operational / department label | +1.6pp open rate, +0.4pp click rate |
| Newsletter / digest label | strongest click lift in its segment |
| Personal full name | acceptable second choice |
| Brand / other | weaker default than operational labels |

This is only partly controllable because Atlas usually cannot set the sender name directly.

---

## Send Time

| Timing signal | Effect |
|---|---|
| Afternoon | +1.6pp open rate, +0.3pp click rate |
| Evening | +1.4pp open rate |
| Off-hours | −1.5pp open rate, −0.5pp click rate |

Day effects are smaller than send-window effects.

---