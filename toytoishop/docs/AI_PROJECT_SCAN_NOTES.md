# TOYTOISHOP - AI Project Scan Notes

Last updated: 2026-04-07
Purpose: quick context file for future prompts (architecture map + FP-Growth status).

## 1) High-level architecture

- Backend: Spring Boot (Maven), source at `backend/src/main/java/com/example/...`
- Frontend: React + Vite, source at `frontend/src/...`
- Upload storage: `backend/uploads/`
- Documentation: `docs/`

Core backend domains found:

- `auth`, `security`: JWT auth, role-based access
- `product`: categories, products, variants, images, views
- `order`, `cart`, `payment`: checkout and payment flow
- `promotion`: voucher / campaign
- `review`: comments, ratings, moderation
- `inventory`: supplier, stock entries, warehouse
- `recommendation`: mining + recommendation endpoints (FP-Growth focus)

## 2) Recommendation module map (critical)

Main package: `backend/src/main/java/com/example/recommendation`

Important files:

- Algorithm coordinator:
  - `service/RecommendationMiningCoordinator.java`
- New FP-Growth production pipeline:
  - `service/FPGrowthMiningService.java`
  - `fptree/FPGrowthCore.java`
  - `fptree/FPTreeCore.java`
  - `fptree/FPTreeNode.java`
- Legacy pair-counting + personalization:
  - `service/EnhancedRecommendationService.java`
- Endpoints:
  - `controller/AdminRecommendationController.java`
  - `controller/PublicRecommendationController.java`
  - `controller/CartRecommendationController.java`
  - `controller/PersonalRecommendationController.java`
- Persistence:
  - `entity/ProductRecommendation.java`
  - `repository/ProductRecommendationRepository.java`
  - `repository/TransactionRepository.java`

Related cross-module trigger points:

- `order/service/OrderServiceImpl.java` (refresh recommendation after order events)
- `admin/controller/AdminGovernanceController.java` (manual retrain endpoint)

## 3) FP-Growth findings from scan

### 3.1 Structural issue that caused "not original FP-Growth flow"

Before this update:

- Mining was called from multiple places through legacy service (`EnhancedRecommendationService`) directly.
- Even with coordinator + algorithm mode available, some triggers bypassed coordinator.
- Result: configured mode could be ignored in real runtime paths.

### 3.2 Algorithm correctness issue found

In `fptree/FPGrowthCore.java`, conditional pattern base weighting was incorrect:

- Previous logic repeated each prefix path `count` times and each copy also had weight `count`.
- Effective weight became squared (`count^2`) and inflated support/confidence.
- This can distort rule quality.

## 4) Changes applied now (2026-04-07)

1. Fixed FP-Growth conditional base weighting in `fptree/FPGrowthCore.java`.
2. Standardized retrain endpoints to use coordinator:
   - `recommendation/controller/AdminRecommendationController.java`
   - `admin/controller/AdminGovernanceController.java`
3. Standardized order-event refresh to use coordinator:
   - `order/service/OrderServiceImpl.java`
4. Added scheduler that always delegates to coordinator:
   - `recommendation/service/RecommendationMiningScheduler.java`
5. Removed scheduled mining method from legacy service to avoid bypass path.
6. Enabled runtime override parameters for FP-Growth path:
   - `RecommendationMiningCoordinator.runMining(minSupport, minConfidence, minCoViews)` now applies overrides.
   - `FPGrowthMiningService` now supports override-aware run methods.
7. Changed default mode in config to FP-Growth:
   - `backend/src/main/resources/application.properties`
   - `app.recommendation.algorithm-mode` default -> `FP_GROWTH`
   - Added `app.recommendation.schedule.cron`

## 5) Recommendation API snapshot

Admin:

- `POST /admin/recommendations/run`
- `GET /admin/recommendations/rules`
- `GET /admin/recommendations/stats`
- `DELETE /admin/recommendations/rules`

Public / customer:

- `GET /products/{productId}/recommendations`
- `GET /recommendations/home` (and aliases)
- `POST /recommendations/cart`
- `GET /recommendations/cart`
- `GET /recommendations/me`

## 6) Current config to remember

In `backend/src/main/resources/application.properties`:

- `app.recommendation.algorithm-mode=${RECOMMENDATION_ALGORITHM_MODE:FP_GROWTH}`
- `app.recommendation.min-support=${RECOMMENDATION_MIN_SUPPORT:2}`
- `app.recommendation.min-confidence=${RECOMMENDATION_MIN_CONFIDENCE:0.1}`
- `app.recommendation.min-co-views=${RECOMMENDATION_MIN_CO_VIEWS:3}`
- `app.recommendation.max-itemset-size=${RECOMMENDATION_MAX_ITEMSET_SIZE:3}`
- `app.recommendation.max-recommendations=${RECOMMENDATION_MAX_RECOMMENDATIONS:10000}`
- `app.recommendation.schedule.cron=${RECOMMENDATION_SCHEDULE_CRON:0 0 2 * * ?}`

## 7) Useful commands

Backend compile:

- `cd backend && ./mvnw.cmd -DskipTests compile`

Run recommendation core tests only:

- `cd backend && ./mvnw.cmd "-Dtest=com.example.recommendation.fptree.FPGrowthCoreTest" test`

Manual retrain (admin token required):

- `POST /admin/recommendations/run?min_support=2&min_confidence=0.1&min_co_views=3`

## 8) Important note on tests

Current repository already has failing tests in `FPGrowthCoreTest` baseline (not introduced only by this patch). The failures indicate historical mismatch between expected values and current FP-tree implementation behavior. This should be a dedicated next task: align test oracle vs finalized algorithm definition.

## 9) Suggested next implementation task (immediate)

To complete FP-Growth reliability end-to-end:

1. Reconcile `FPGrowthCore` support/lift calculation with test expectations.
2. Add integration test for `FPGrowthMiningService` using realistic order + view fixtures.
3. Add one smoke test for `POST /admin/recommendations/run` to verify saved ORDER/BEHAVIOR rules.
