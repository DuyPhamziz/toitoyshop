package com.example.recommendation.fptree;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link FPGrowthCore}.
 *
 * Key semantics:
 * - Itemset keys are Lists (deterministic, F-list order).
 * - F-list: descending frequency, ascending UUID as tiebreaker.
 * - All non-empty subsets of a frequent itemset are frequent.
 * - From 1 tx with {A,B,C} at minSupport=1: 7 subsets (3 singletons + 3 pairs + 1 triplet).
 */
class FPGrowthCoreTest {

    // ─── Fixtures ─────────────────────────────────────────────────────────

    private static UUID uid(int i) {
        return UUID.fromString(String.format("00000000-0000-0000-0000-%012d", i));
    }

    /**
     * Look up support for an itemset. Sorts items by UUID to match F-list order.
     */
    private static Integer getSupport(Map<List<UUID>, Integer> result, UUID... items) {
        UUID[] sorted = items.clone();
        Arrays.sort(sorted, Comparator.comparing(UUID::toString));
        return result.get(Arrays.asList(sorted));
    }

    // ─── Frequent itemsets tests ─────────────────────────────────────────

    @Nested
    @DisplayName("frequent itemsets mining")
    class FrequentItemsetsTests {

        @Test
        void emptyListReturnsEmpty() {
            assertTrue(new FPGrowthCore(2, 0.1).mine(List.of()).isEmpty());
        }

        @Test
        void nullListReturnsEmpty() {
            assertTrue(new FPGrowthCore(2, 0.1).mine(null).isEmpty());
        }

        @Test
        void singleTransactionProducesAllSubsets() {
            // 1 tx {A,B,C} at minSupport=1 → 7 non-empty subsets
            List<Set<UUID>> tx = List.of(Set.of(uid(1), uid(2), uid(3)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(1, 0.0).mine(tx);
            assertEquals(7, r.size(), "7 non-empty subsets from {A,B,C}");
            assertNotNull(getSupport(r, uid(1), uid(2), uid(3)));
            assertNotNull(getSupport(r, uid(1), uid(2)));
            assertNotNull(getSupport(r, uid(1), uid(3)));
            assertNotNull(getSupport(r, uid(2), uid(3)));
            assertNotNull(getSupport(r, uid(1)));
            assertNotNull(getSupport(r, uid(2)));
            assertNotNull(getSupport(r, uid(3)));
        }

        @Test
        void itemBelowMinSupportIsAbsent() {
            // A:3, B:2, C:1 — C < minSupport=2 must not appear
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2), uid(3)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(2, 0.0).mine(tx);
            for (List<UUID> itemset : r.keySet()) {
                assertFalse(itemset.contains(uid(3)),
                        "C (support=1 < 2) must not appear");
            }
        }

        @Test
        void pairFoundWithCorrectSupport() {
            // T1={A,B}, T2={A,B}, T3={A} → A:3, B:2, {A,B}:2
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(2, 0.0).mine(tx);
            assertEquals(Integer.valueOf(2), getSupport(r, uid(1), uid(2)), "{A,B} support=2");
            assertEquals(Integer.valueOf(3), getSupport(r, uid(1)), "A support=3");
            assertEquals(Integer.valueOf(2), getSupport(r, uid(2)), "B support=2");
        }

        @Test
        void tripletFoundWithCorrectSupport() {
            // All three appear together in 3 transactions
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2), uid(3)),
                    Set.of(uid(1), uid(2), uid(3)),
                    Set.of(uid(1), uid(2), uid(3)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(3, 0.0).mine(tx);
            assertEquals(Integer.valueOf(3), getSupport(r, uid(1), uid(2), uid(3)),
                    "{A,B,C} support=3");
        }

        @Test
        void marketBasketKnownFrequencies() {
            // T1:{A,B,E}  T2:{B,C,D}  T3:{A,B,D,E}  T4:{A,C,D}  T5:{A,B,C,D,E}
            // Frequencies (minSupport=3): A:4, B:4, D:4, C:3, E:3
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2), uid(5)),           // T1
                    Set.of(uid(2), uid(3), uid(4)),           // T2
                    Set.of(uid(1), uid(2), uid(4), uid(5)),  // T3
                    Set.of(uid(1), uid(3), uid(4)),           // T4
                    Set.of(uid(1), uid(2), uid(3), uid(4), uid(5)) // T5
            );
            Map<List<UUID>, Integer> r = new FPGrowthCore(3, 0.0).mine(tx);

            assertEquals(Integer.valueOf(4), getSupport(r, uid(1)), "A:4");
            assertEquals(Integer.valueOf(4), getSupport(r, uid(2)), "B:4");
            assertEquals(Integer.valueOf(4), getSupport(r, uid(4)), "D:4");
            assertEquals(Integer.valueOf(3), getSupport(r, uid(3)), "C:3");
            assertEquals(Integer.valueOf(3), getSupport(r, uid(5)), "E:3");

            // Selected pairs with verifiable support
            assertEquals(Integer.valueOf(3), getSupport(r, uid(1), uid(2)), "{A,B} in T1,T3,T5");
            assertEquals(Integer.valueOf(3), getSupport(r, uid(1), uid(4)), "{A,D} in T3,T4,T5");
            assertEquals(Integer.valueOf(3), getSupport(r, uid(2), uid(4)), "{B,D} in T2,T3,T5");
            assertNull(getSupport(r, uid(1), uid(2), uid(4)), "{A,B,D} support=2 < minSupport=3");
        }

        @Test
        void itemsetsAreNonNullLists() {
            List<Set<UUID>> tx = List.of(Set.of(uid(1), uid(2)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(1, 0.0).mine(tx);
            for (List<UUID> itemset : r.keySet()) {
                assertNotNull(itemset);
                assertInstanceOf(List.class, itemset);
            }
        }
    }

    // ─── Rule generation tests ────────────────────────────────────────────

    @Nested
    @DisplayName("association rule generation")
    class AssociationRuleTests {

        @Test
        void noItemsetsNoRules() {
            FPGrowthCore miner = new FPGrowthCore(2, 0.1);
            miner.mine(List.of());
            assertTrue(miner.generateRules(10).isEmpty());
        }

        @Test
        void lowConfidenceRuleFiltered() {
            // T1={A,B}, T2={A,C} → P(B|A)=1/2=0.5, minConfidence=0.8
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(3)));
            FPGrowthCore miner = new FPGrowthCore(1, 0.8);
            miner.mine(tx);
            List<FPGrowthCore.AssociationRule> rules = miner.generateRules(2);
            assertTrue(rules.stream().noneMatch(r ->
                            r.antecedent().contains(uid(1)) && r.consequent().contains(uid(2))),
                    "A->B with conf=0.5 should be filtered by minConf=0.8");
            assertTrue(rules.stream().anyMatch(r ->
                            r.antecedent().contains(uid(2)) && r.consequent().contains(uid(1))),
                    "B->A has conf=1.0 and should remain");
        }

        @Test
        void pairGeneratesTwoRulesWithCorrectConfidence() {
            // T1={A,B}, T2={A,B}, T3={A} → A:3, B:2, {A,B}:2
            // A→B: conf=2/3, B→A: conf=2/2=1.0
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1)));
            FPGrowthCore miner = new FPGrowthCore(2, 0.0);
            miner.mine(tx);
            List<FPGrowthCore.AssociationRule> rules = miner.generateRules(3);

            assertEquals(2, rules.size(), "Two rules: A→B and B→A");

            FPGrowthCore.AssociationRule ab = rules.stream()
                    .filter(r -> r.antecedent().contains(uid(1)) && r.consequent().contains(uid(2)))
                    .findFirst().orElseThrow();
            assertEquals(2, ab.itemsetSupport());
            assertEquals(3, ab.antecedentSupport());
            assertEquals(2.0 / 3.0, ab.confidence(), 0.0001, "conf(A→B)=2/3");

            FPGrowthCore.AssociationRule ba = rules.stream()
                    .filter(r -> r.antecedent().contains(uid(2)) && r.consequent().contains(uid(1)))
                    .findFirst().orElseThrow();
            assertEquals(1.0, ba.confidence(), 0.0001, "conf(B→A)=2/2=1.0");
        }

        @Test
        void liftIsOneWhenIndependent() {
            // T1={A,B}, T2={A,B}, T3={A,B} → {A,B}:3, A:3, B:3
            // conf(A→B)=3/3=1.0, P(B)=3/3=1.0 → lift=1.0
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)));
            FPGrowthCore miner = new FPGrowthCore(3, 0.0);
            miner.mine(tx);
            FPGrowthCore.AssociationRule ab = miner.generateRules(3).stream()
                    .filter(r -> r.antecedent().contains(uid(1)) && r.consequent().contains(uid(2)))
                    .findFirst().orElseThrow();
            assertEquals(1.0, ab.lift(), 0.0001, "lift=1.0 when B always appears with A");
        }

        @Test
        void liftGreaterThanOneForPositiveCorrelation() {
            // T1={A,B}, T2={A,B}, T3={C} → {A,B}:2, A:2, B:2
            // conf(A→B)=2/2=1.0, P(B)=2/3 → lift=1.5
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(3)));
            FPGrowthCore miner = new FPGrowthCore(2, 0.0);
            miner.mine(tx);
            FPGrowthCore.AssociationRule ab = miner.generateRules(3).stream()
                    .filter(r -> r.antecedent().contains(uid(1)) && r.consequent().contains(uid(2)))
                    .findFirst().orElseThrow();
            assertTrue(ab.lift() > 1.0, "Expected lift > 1, got: " + ab.lift());
        }

        @Test
        void tripletGeneratesSixRules() {
            // T1={A,B,C}, T2={A,B,C}, T3={A,B,C} → all items:3, {A,B,C}:3
            // 6 rules each with conf=3/3=1.0
            List<Set<UUID>> tx = Arrays.asList(
                    Set.of(uid(1), uid(2), uid(3)),
                    Set.of(uid(1), uid(2), uid(3)),
                    Set.of(uid(1), uid(2), uid(3)));
            FPGrowthCore miner = new FPGrowthCore(3, 0.0);
            miner.mine(tx);
            List<FPGrowthCore.AssociationRule> rules = miner.generateRules(3);

            assertEquals(6, rules.size(), "3-item itemset → 6 rules");

            FPGrowthCore.AssociationRule abcRule = rules.stream()
                    .filter(r -> r.antecedent().contains(uid(1)) && r.antecedent().contains(uid(2))
                            && r.consequent().contains(uid(3)))
                    .findFirst().orElseThrow();
            assertEquals(1.0, abcRule.confidence(), 0.0001,
                    "A,B→C has conf=1.0 when {A,B,C} always co-occurs");
        }
    }

    // ─── FPTreeCore tests ────────────────────────────────────────────────

    @Nested
    @DisplayName("FPTreeCore")
    class FPTreeCoreTests {

        @Test
        void emptyTreeHasNoItems() {
            FPTreeCore tree = new FPTreeCore(List.of(), 2);
            assertTrue(tree.getItems().isEmpty());
            assertEquals(0, tree.getTransactionCount());
        }

        @Test
        void infrequentItemsFiltered() {
            // A:2 ≥ 2, B:1 < 2, C:1 < 2
            FPTreeCore tree = new FPTreeCore(Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(3))), 2);
            assertTrue(tree.getItems().contains(uid(1)));
            assertFalse(tree.getItems().contains(uid(2)), "B support=1 < 2");
            assertFalse(tree.getItems().contains(uid(3)), "C support=1 < 2");
        }

        @Test
        void supportOfSumsNodeCounts() {
            // T1={A,B}, T2={A,B}, T3={A} → A:3, B:2
            FPTreeCore tree = new FPTreeCore(Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1))), 1);
            assertEquals(3, tree.supportOf(uid(1)));
            assertEquals(2, tree.supportOf(uid(2)));
        }

        @Test
        void isSinglePathTrueForLinearTree() {
            FPTreeCore tree = new FPTreeCore(Arrays.asList(
                    Set.of(uid(1), uid(2), uid(3)),
                    Set.of(uid(1), uid(2), uid(3))), 1);
            assertTrue(tree.isSinglePath());
        }

        @Test
        void isSinglePathFalseForBranching() {
            // T1={A,B}, T2={A,C} → branching at A
            FPTreeCore tree = new FPTreeCore(Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(3))), 1);
            assertFalse(tree.isSinglePath());
        }

        @Test
        void nodesForTraversesAllOccurrences() {
            // T1={A,B}, T2={A,B}, T3={A} → two B nodes
            FPTreeCore tree = new FPTreeCore(Arrays.asList(
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1), uid(2)),
                    Set.of(uid(1))), 1);
            int bNodes = 0;
            for (FPTreeNode node : tree.nodesFor(uid(2))) {
                assertEquals(uid(2), node.getItem());
                bNodes++;
            }
            assertEquals(1, bNodes, "Shared prefixes should merge B into one node");
        }

        @Test
        void fromOrderedPathsBuildsConditionalTree() {
            // Two paths [A], [A] in conditional base for item X
            List<List<UUID>> paths = Arrays.asList(
                    Collections.singletonList(uid(1)),
                    Collections.singletonList(uid(1)));
            FPTreeCore condTree = FPTreeCore.fromOrderedPaths(paths, 2, null);
            assertEquals(2, condTree.getItemFrequency().getOrDefault(uid(1), 0),
                    "A freq in conditional tree = 2");
        }
    }

    // ─── Edge case tests ─────────────────────────────────────────────────

    @Nested
    @DisplayName("edge cases")
    class EdgeCaseTests {

        @Test
        void nullItemsIgnored() {
            Set<UUID> withNull = new HashSet<>();
            withNull.add(null);
            withNull.add(uid(1));
            FPGrowthCore miner = new FPGrowthCore(1, 0.0);
            assertDoesNotThrow(() -> miner.mine(Collections.singletonList(withNull)));
        }

        @Test
        void minSupportOneAcceptsAllItems() {
            List<Set<UUID>> tx = Arrays.asList(
                    Collections.singleton(uid(1)),
                    Collections.singleton(uid(2)),
                    Collections.singleton(uid(3)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(1, 0.0).mine(tx);
            assertFalse(r.isEmpty());
        }

        @Test
        void disjointTransactionsNoPairs() {
            // T1={A}, T2={B}, T3={C} → 3 singletons, no pairs
            List<Set<UUID>> tx = Arrays.asList(
                    Collections.singleton(uid(1)),
                    Collections.singleton(uid(2)),
                    Collections.singleton(uid(3)));
            Map<List<UUID>, Integer> r = new FPGrowthCore(1, 0.0).mine(tx);
            assertEquals(3, r.size(), "3 singletons, no pairs from disjoint items");
        }
    }
}
