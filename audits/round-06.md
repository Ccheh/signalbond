# Audit Round 06 - RFB01 Optimizer Fix

## Third-party finding

The first code audit found two P0 RFB01 issues:

1. budget selection was greedy by `netValueUsdc`, not globally optimal under a
   budget;
2. cache-key deduplication happened before budget selection, so a cheaper
   fallback could be discarded even if the higher-value duplicate later became
   unaffordable.

## Fix shipped

- Replaced greedy buying with `chooseOptimalPortfolio`.
- The optimizer maximizes total net utility under:
  - daily budget;
  - provider/resource policy filters;
  - at most one resource per `cacheKey`.
- Added tests for:
  - a greedy trap where two smaller resources beat one large resource;
  - cache fallback where a cheaper duplicate is selected because the expensive
    duplicate blocks a better total portfolio.
- Added a second depth-feed duplicate to keep cache behavior visible in the
  default demo.

## Result

The RFB01 demo now says what the code does: the agent is not merely sorting.
It is solving a small portfolio-selection problem under budget and cache
constraints.

## Remaining risk

This is still a local resource market, not open-web discovery. That is the
right scope for the hackathon MVP, but the submission should call it a
"resource-market demo" rather than full internet-scale discovery.

