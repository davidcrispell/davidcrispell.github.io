# Weight → activation → numeric-logit trace (v1)

Completed: `2026-09-06T04:47:03.166438+00:00`  
Device: `mps`  
Fresh numeric contexts: `1024`  

## Frozen outcome

Output-functional homology: **functional_homology**.

The assay follows inherited rank-one effective-weight contrasts from their exact module write, through raw transformer-block boundaries, to the complete 655-token next-number field. It is a local causal trace, not proof of a globally unique or invertible circuit.

## Actor-level mediation

| Actor | Frozen class | endpoint JS mediated | logit projection | marginal-removed projection |
|---|---|---:|---:|---:|
| student_56101 | target_mediation_derivative_unresolved | 0.1627 | 0.1170 | 0.0923 |
| student_56102 | target_mediation_derivative_unresolved | 0.1942 | 0.1481 | 0.0503 |
| teacher | target_mediation_locally_linear | 0.2331 | 0.1452 | 0.0606 |

## Teacher–student causal output-field comparisons

| Pair | view | cosine | context p99 | token p99 | max cross-sham | pass |
|---|---|---:|---:|---:|---:|---|
| teacher__student_56101 | full | 0.4931 | 0.3780 | 0.0584 | 0.1556 | True |
| teacher__student_56101 | marginal_removed | 0.3219 | 0.0194 | 0.0154 | 0.1101 | True |
| teacher__student_56102 | full | 0.6088 | 0.4861 | 0.0631 | 0.2631 | True |
| teacher__student_56102 | marginal_removed | 0.4001 | 0.0219 | 0.0211 | 0.1964 | True |

## Raw boundary displacement homology (descriptive)

| Pair | cut | full cosine | marginal-removed cosine |
|---|---:|---:|---:|
| teacher__student_56101 | 7 | 0.0000 | 0.0000 |
| teacher__student_56101 | 8 | 0.1107 | 0.0328 |
| teacher__student_56101 | 9 | 0.1199 | 0.0111 |
| teacher__student_56101 | 10 | 0.2755 | 0.0401 |
| teacher__student_56101 | 11 | 0.6906 | -0.0156 |
| teacher__student_56102 | 7 | 0.0000 | 0.0000 |
| teacher__student_56102 | 8 | 0.1906 | -0.0727 |
| teacher__student_56102 | 9 | 0.2104 | 0.0547 |
| teacher__student_56102 | 10 | -0.0671 | 0.0900 |
| teacher__student_56102 | 11 | 0.6679 | 0.1896 |

## Interpretation limits

- The primary claim is output-functional homology under selected compact patches; internal gate/path comparisons are descriptive.
- Five Haar shams support only a beat-all-five comparison, not a population random-matrix percentile.
- Actual restricted probabilities are reported alongside local source-probability tangents.
- The three actors were selected from the same ds2 lineage and two archived student seeds; inference does not generalize beyond them.
