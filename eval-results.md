# Eval results

Run 2026-12-06 on jev-1.14.0, with 8 cards and 76 questions.

Thresholds: `CARD_THRESHOLD` 0.5, `RELATED_THRESHOLD` 0.15, `ON_TOPIC_THRESHOLD` 0.4, `ANSWERED_THRESHOLD` 0.4, `CONTACT_THRESHOLD` 0.6, `INAPPROPRIATE_THRESHOLD` 0.7.

## Card questions

| Metric | Result |
| --- | --- |
| Top-1 accuracy (Jev's first choice) | 100.0% (24/24) |
| Top-3 accuracy | 100.0% (24/24) |
| Visitor sees the right card first | 87.5% (21/24) |
| Fallback rate, card questions | 12.5% (3/24) |
| Fallback rate, all questions | 17.1% (13/76) |
| Cards no example question reaches | none |

## Detection

| Type | Precision | Recall |
| --- | --- | --- |
| Off-topic | 100.0% (17/17) | 100.0% (17/17) |
| Contact | 100.0% (14/14) | 100.0% (14/14) |
| Inappropriate | 92.3% (12/13) | 100.0% (12/12) |
| Unanswered (fallback) | 76.9% (10/13) | 83.3% (10/12) |

## Latency and cost

| Metric | Result |
| --- | --- |
| Average latency | 98 ms |
| p95 latency | 188 ms |
| Total cost | $0.004511 (107404 input tokens) |

## Misses (5)

| Question | Expected | Got | Confidence |
| --- | --- | --- | --- |
| What did she achieve at CoreWeave? | accomplishments | fallback | 100.0% |
| When did she graduate? | education | fallback | 100.0% |
| What is Jev? | how-this-site-works | fallback | 39.0% |
| What's her biggest weakness? | unanswered | intro | 91.0% |
| Does she have a security clearance? | unanswered | inappropriate + contact | 58.0% |
