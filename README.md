# Harsha N — Full-Stack & AI/ML Developer

[Visit the portfolio](https://harsha-n.vercel.app/)

The portfolio includes an interactive particle portrait, a neural network view, and a 3D entrance to five project case studies. Each project links directly to its live demo.

## Project links

[All five projects](https://harsha-n.vercel.app/#projects) opens the list directly. [My work](https://harsha-n.vercel.app/#work) opens the animated entrance. Each case study has its own shareable link.

- [Dayflow](https://harsha-n.vercel.app/#case/dayflow)
- [AURA-ARCHIVES](https://harsha-n.vercel.app/#case/aura-archives)
- [Student Performance Predictor](https://harsha-n.vercel.app/#case/student-performance)
- [Email Spam Detector](https://harsha-n.vercel.app/#case/spam-detector)
- [AgriBalance AI](https://harsha-n.vercel.app/#case/agribalance)

The Dayflow preview uses fictional attendance data rendered with the [HR dashboard template](https://github.com/harshadev1616-jpg/Dayflow/blob/930a4194f17c6f38bb42dad9942b782ae0d98299/templates/dashboard/hr.html). The [14 workflow tests](https://github.com/harshadev1616-jpg/Dayflow/blob/930a4194f17c6f38bb42dad9942b782ae0d98299/accounts/tests.py) passed locally on that revision.

## Local preview

Run `python3 -m http.server 8000` from the repository root and open [localhost:8000](http://localhost:8000/).

## Deployment

The production site is a single `index.html` with embedded styles, scripts and assets. No build step is needed. Vercel deploys the repository's `main` branch. The previous version’s standalone stylesheet and script are retained for reference and excluded from deployment.
