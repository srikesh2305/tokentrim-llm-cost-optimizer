# Metrics

**North Star:** qualified savings identified per week — sum of monthly savings on reports
where the user left an email. It fits a lead-gen tool used a few times a year: it measures
real pipeline value, not vanity traffic, and rises only if targeting, trust and math all work.

**Input metrics:** (1) report completion rate (started → results viewed);
(2) email capture rate after results; (3) share rate (reports with a created /r/[id] link
that gets ≥1 external view). Secondary: intake success rate, % reports >$1,000/mo,
call-booked rate, LLM cost per report.

**Instrument first:** page funnel events (intake submitted/failed, line edited, results
viewed, lead submitted, share created/viewed) with privacy-respecting analytics
(Plausible/PostHog), server logs for cap hits and LLM errors, and a weekly SQL view of
qualified savings. No prompt text stored in analytics.

**Change-direction number:** if after 1,000 reports email capture <10% or share rate <5%,
the results page isn't trusted/shareable enough — pivot effort from distribution to
credibility (benchmarks, eval spot-checks) before spending on growth. If >$1k reports are
<2% of runs, targeting is wrong: reposition toward higher-spend teams.
