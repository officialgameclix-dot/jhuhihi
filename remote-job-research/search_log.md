# Search Log

## Session 1: 14 Dec 2026

### Setup
- Resume read (both uploads byte-identical, MD5 724e29a7…). Profile in `candidate_profile.md`.
- Job sites were blocked by this cloud session's network policy at first. With your approval I added these to the environment allowlist: Greenhouse, Lever, Ashby, Workable, Remotive, Himalayas, We Work Remotely, RemoteOK, Jobicy, Wellfound, Work at a Startup.

### Round 1: broad discovery
| Source | Method | Result |
|---|---|---|
| Web search (6 queries, previous session) | "remote Meta Ads worldwide", "paid social India USD", "growth marketer D2C anywhere", "performance marketing India USD", "media buyer anywhere" | Mostly old or aggregator results; used only as leads |
| **Himalayas jobs API** (`/jobs/api/search?country=India`) | 40 queries × up to 4 pages: performance marketing, paid social, meta ads, facebook ads, media buyer, digital marketing, growth marketing, creative strategist, ai marketing, marketing research, market research, ai trainer, ai evaluator, content evaluator, annotator, marketing operations, advertising, social media, growth operations, marketing automation, content strategist, ugc, campaign, marketing analyst, brand marketing, prompt, llm, ad operations, paid media, ppc, lead generation, ecommerce marketing, shopify, marketing specialist, marketing associate, marketing coordinator, generalist, rater, search quality, ads quality | **1,091 unique live jobs open to India**; 547 relevant titles after filtering |
| Remotive API | marketing category plus 10 keyword searches | The free API returns only 12 delayed jobs; none relevant |
| RemoteOK API | full feed (100 jobs) | 4 relevant; 1 flagged for caution (Noventra) |
| Jobicy API | marketing industry plus APAC (200 jobs) | 1 relevant (ElevenLabs APAC; senior) |
| We Work Remotely, Wellfound, LinkedIn, Indeed, Glassdoor, FlexJobs | — | Not queried. No usable API, sign-in required, or bot protection. **Limitation** |

### Filtering rules
- Kept: worldwide listings, or listings with India in the country list.
- Dropped: other-language AI-trainer roles (French, Arabic and so on), STEM/medical/legal/coding expert roles, director/VP/head/principal/engineer titles.
- India-only listings kept only if the employer is foreign or pays in USD.

### Round 2: company career pages
Queried the Greenhouse, Lever and Ashby APIs for **about 100 company slugs**. Boards found for 52 companies, including OpenAI (902 jobs), Anthropic (716), Scale AI (162), Mercor (100), Invisible, Turing, Braintrust, Appen, Zapier, Buffer, Hootsuite, Sprout Social, Webflow, Handshake, Labelbox, Snorkel, Notion, ElevenLabs, Darkroom, Superside, Klaviyo, Triple Whale, Kayzen, Hire Hangar, RWS and others. Result: big companies' marketing roles are US/EU or senior (see `company_watchlist.md`).

### Round 3: verification
- **Official employer boards opened and confirmed live:** Hire Hangar (Ashby), Kayzen (Greenhouse), RWS (Lever), ElevenLabs (Ashby), Darkroom (Ashby), Superside (Lever).
- **Himalayas job pages:** blocked by a Cloudflare bot check (HTTP 403, even in a headless browser). I didn't try to bypass it. These jobs are marked **"Listing-confirmed (Himalayas API)"**: the official API returned them live on 14 Dec 2026 with posting date, expiry date, country list and full description. The employer's own apply page wasn't opened.
- Checked for contradictions between each listing's country tag and its text. **VAme Ltd** was excluded (tagged worldwide, text says LATAM only) and **Mercor Generalist Expert** was excluded (text says US/Canada).

### Round 4: fit scoring
About 42 roles were scored by hand against the resume (weights: skills 30, experience 20, India 20, relevance 15, pay 10, education 5). Results: 9 scored 85+ (`shortlist.md`), 14 scored 75–84 (`secondary_opportunities.md`), and the rest are in the CSV.

### URLs already checked (to avoid duplicates next session)
Every URL in `all_discovered_jobs.csv` (557 rows) was checked on 14 Dec 2026. Next session: re-run the same Himalayas queries and compare against that file's "Job URL" column.

## Session 2: 17 Dec 2026
- Re-ran all 40 Himalayas queries: 1,136 live jobs, **44 new relevant** (after the same title/language filters). Compared against the earlier CSV by URL, so no duplicates.
- Re-checked all 21 jobs scoring 75+ from session 1: **all still live.** Hire Hangar's official Ashby posting is still live.
- Results in `new_jobs_2026-12-17.md`; CSV now 601 rows.

## Session 3: 20 Dec 2026 (wider search)
- New sources: We Work Remotely RSS (4 categories, 1 feed malformed), RemoteOK tag API (8 tags), Jobicy tag API (6 tags), Himalayas (40 new keywords: tiktok ads, copywriter, community manager, email marketing, klaviyo, influencer, creator manager, ad creative, direct response, user acquisition, amazon ppc, google ads, ai video, hindi, search evaluator, data labeling and more), Lever APIs for Jobgether and Wing (found via web search), 4 extended web searches.
- About 2,300 listings scanned; 136 new added; CSV now 737 rows. Results in `new_jobs_2026-12-20.md`.
- Common problem: many "Anywhere/Worldwide" tags are wrong (the text says US-only, LATAM, etc.). Every shortlisted job's text was checked.

## Session 4: 25 Dec 2026
- Re-ran all 80 Himalayas keywords plus the WWR, RemoteOK and Jobicy feeds: about 3,200 listings, 34 new; CSV now 771 rows. Results in `new_jobs_2026-12-25.md`.
- Closed: uPhone eSIM, Terac. Reposted: Forge HQ (new URL, open until 16 Jan), Hire Hangar.

### Ideas for next session
- Check DataAnnotation, Outlier, TELUS Digital and Welocalize directly (no API reachable this time).
- Add the Workable/Breezy boards of agencies that appear often.
- Re-check expiring roles: Forge HQ (24 Dec), Clinic Success (25 Dec), Reach Digital (29 Dec).
