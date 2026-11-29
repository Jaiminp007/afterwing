# The oracle wins, but a flat learner reproduces the learned gradient

**L4 is not shown. Do not register this design.** The test was whether L3 could search a coupled L2 setting too large for a flat mixture and turn that search into a population advantage. It solved the search problem: learned META3 improved its own L2 by 1.55 flies on the 16 held-out worlds. It did not solve the separation problem. A flat learner using two raw tastes reproduced META3's census trajectory on every world. Another flat learner beat META3 on all 16.

This is a different failure from L4-J. Here the oracle clears the unchanged gate, by a wide margin. An exact product filter over all settings is too expensive, and a 48-expert fixed-share mixture does poorly. Neither fact keeps a flat learner from using a gradient.

## The three screens

Means give equal weight to independent world seeds. A fly is one live offspring at a census, averaged over 36 late censuses per world. SD and ranges below describe paired differences across worlds, not the uncertainty of individual bites. All p values are one-sided in the direction of benefit.

| Contrast, in flies | Tuning, 16 worlds | Held out, 16 worlds | Held-out decision |
|---|---:|---:|---|
| (a) Best constant L2 that META3 can adjust minus FIXED | -1.98 | **-1.62**, SD 0.58, 0/16, p = 1 | Fails. A fixed-gain contextual predictor is stronger. |
| Best Class F minus FIXED | +1.06 | **+1.05**, SD 0.63, 15 wins and one tie, p = 2/65,536 | Positive headroom for a *different* flat learner. |
| (b) Best setting per regime minus best single hindsight setting per world | +5.99 | **+5.87**, SD 0.59, range +4.94 to +6.81 | Real room, but no positive (a) for this L2. |
| (c) Oracle minus strongest Class F | +4.96 | **+5.18**, SD 0.84, 16/16, p = 1/65,536 | Required extra over F is +0.52. |
| Oracle d4 against strongest Class F | +8.86 | **+9.31**, SD 2.17, range +5.67 to +14.06, 16/16, p = 1/65,536 | Pass. Triggered the locked learned run. |
| Learned META3 d4 against the same F | -3.34 | **-3.28**, SD 1.56, range -6.14 to -0.97, 0/16, p = 1 | Fails. |
| META3 minus strongest Class F | -1.14 | **-1.12**, SD 0.54, range -2.22 to -0.33, 0/16, p = 1 | Fails even without the 1.5x requirement. |
| META3 minus matched flat likelihood fit | 0.00 | **0.00**, SD 0, 16 ties, p = 1 | Identical population and feeding trajectories at census resolution. |

The best depth-1 learner is not LAST. `direct_1` trains a linear predictor from the preceding pair of tastes, the current scout taste and the current cue with normalized LMS at fixed gain 0.2. It does not adapt its update rule. Every depth-1 candidate, including cold and parent-weight-inheriting local learners, was eligible to win. `local_6` and `local_7`, the best LAST configurations, tie the constant L2 exactly on tuning. At the chosen gains the most recent taste product determines both LAST's and L2's next probe action, including across birth. Their held-out value of 35.72 is thus implied by the measured L2 row, not an extra held-out run. Treating LAST alone as FIXED would hide the real failure in (a).

For (b), each seed contributes full ecological runs at each of its four true regime vectors, held *constant for the entire run*, plus the locked constant L2. These truth-aided runs are not feasible comparators. On holdout the best single setting per world averages 36.61, versus 42.48 when hindsight chooses separately for each of the three late regimes. The gain over the ordinary locked L2 is 6.77 (SD 0.68), or 5.87 over the more generous per-world constant. The splice chose the generating law in all 48 held-out regime cells. It combines censuses from different populations; it is not a live policy. The separately run oracle switches the L2 setting on the original trajectory. The half-gain target for the wrapped L2 is negative (-0.81), so it cannot certify (b); even charging half the *positive* Class F gain gives a target of only 0.52.

## What actually learned

| Locked arm | Tuning population | Held-out population | Held-out probe hits, all generations |
|---|---:|---:|---:|
| FIXED, direct contextual LMS | 36.95 | 37.34 | 60.90% |
| L2, fitted constant law | 34.98 | 35.72 | 57.44% |
| Fixed-share, 48 complete L2 experts | 35.03 | 35.19 | 56.79% |
| Finite joint setting-orientation filter, 12 settings | 34.90 | 35.37 | 56.65% |
| Raw adjacent-pair regression and orientation filter | 36.80 | 37.28 | 60.63% |
| Monolithic marginal likelihood, same step as META3 | 36.88 | 37.26 | 61.02% |
| Recursive likelihood, including past-state derivatives | 36.87 | 37.24 | 60.72% |
| **Strongest Class F, approximate posterior on the sign vector** | **38.02** | **38.38** | **63.06%** |
| **ORACLE3, exact regime coefficients only** | **42.98** | **43.56** | **73.66%** |
| **Learned META3** | **36.88** | **37.26** | **61.02%** |
| No-write L3 | not run | 35.72 | 57.44% |
| Random-sign SHAM | not run | 33.57 | 53.38% |
| EVO-R, tuning selected no mutation | 34.98 | 35.72 | 57.44% |

Held-out META3 beats no-write and EVO-R by 1.55 (SD 0.79, 16/16, p = 1/65,536). It beats random-sign SHAM by 3.70 (SD 0.64, 16/16, same p), but the sham itself hurts relative to no-write. The no-write result is the useful evidence that the gradient learned something. META3 minus FIXED is -0.07 (SD 0.49, 7/16, p = .7195). With FIXED at 37.34 and Class F at 38.38, the 1.5x target is **38.90**. No interpretation of the sham win makes up that shortfall.

## Why exhaustive mixing fails

A bout has a scout fruit and a probe fruit. Each comes with two complementary choices. Let `H` be the fair hidden sign of the nutritious probe fruit, redrawn each bout. The scout sign is `S*H`, where `S` is a persistent, hidden orientation. A fresh public odor cue `x` has 24 independent signs. The probability that `S` reverses since the previous bout is `h = sigmoid(-1.3 + theta.x)`. Each of the four regimes draws `theta` independently and uniformly from vectors with 12 coefficients `+3.6/sqrt(24)` and 12 negative coefficients of the same magnitude. All arms know the generative model and the public regime boundaries. None except the stated diagnostics knows the realized coefficients. Even knowing `theta` gives neither the probe sign nor the current orientation.

There are `choose(24,12) = 2,704,156` possible settings, or `5,408,312` setting-orientation states even after eliminating `H`. The count is not the only obstacle. The balance constraint couples coordinates under the prior. The likelihood of a reversal depends on the *sum* of all signed cue coefficients through a sigmoid. Even with an observed transition, the off-diagonal log-likelihood Hessian terms are `-h*(1-h)*x_i*x_j`. They do not vanish. Multiplying 24 independent exact marginal filters is not the joint update.

A full-support enumerated filter would have to score millions of states per new cue. In the reference 24-dimensional Kalman regression, one dense update costs about `5*24^2` scalar arithmetic operations, giving about 8,640 for three. Even touching every enumerated orientation mass once exceeds that by two orders of magnitude. This is an operation-count argument against enumeration, **not a lower bound on prediction**. The largest finite-bank competitor uses 45 dense cue dot products and three constants, then scalar likelihood and share updates on 48 experts. Its leading cost is about 2,160 multiply/add operations plus linear-in-bank work. These are algorithm counts, not timings. The continuous fits and the approximate sign posterior take only a fixed number of loops over 24 coordinates per bout.

## The flat calculation that defeats META3

Write `a = .92` and `b = .68` for the reliabilities of the two tastes (one minus twice the taste-flip probability). A fly may demodulate its chosen fruit's taste with its own action. Let `u` and `v` be the resulting private scout and probe tastes. L1 turns `u` into its probe weight using the trust supplied by L2. From the probe error, L2 updates its estimate `m` of `S`. The hazard setting controls the persistence of that estimate when L2 supplies the *next* update. With `z = 1 - 2h`, the two possible L1 probe predictions, conditional on persistence and reversal, are `+a*u*m` and `-a*u*m`.

META3 scores those two updates against the realized probe taste. With `stay = (1 + b*v*a*u*m)/2` and `flip = 1-stay`, the gradient of the log probe likelihood with respect to the hazard logit, holding the incoming L2 state fixed, is

```text
g_META = h*(1-h)*(flip-stay) / ((1-h)*stay + h*flip).
```

Multiplying by `x` gives all 24 parameter derivatives in one pass. The measured improvement over no-write shows why gradients were worth testing here. It also explains why the discrete setting count does not protect L3.

Now discard both learners. A world-model fitter can form the raw observation `r = u*v` without choosing a rule, reading an L1 prediction or scoring an L2 intervention. The unobserved fair food sign cancels out. Conditional on the orientation, `P(r | S) = (1 + a*b*r*S)/2`. Marginalizing the two orientations gives the following likelihood and posterior:

```text
P(r | past, x) = (1 + a*b*r*m*z)/2
m_next         = (m*z + a*b*r) / (1 + a*b*r*m*z)
g_flat         = -0.5*(1-z*z)*a*b*r*m / (1 + a*b*r*m*z).
```

Because `1-z*z = 4h(1-h)`, **the raw-data gradient equals the L2-performance gradient**. The flat estimator takes the same step, uses the same clipping and birth/reset rule, and predicts the probe directly as `a*u*m*z`. This is not a hierarchy concealed in a single function. The sufficient statistic is available from the fruit pair before defining any adaptive learner. No realized performance of another component enters the flat likelihood. By induction from the same initial state, the two estimators have the same ideal-arithmetic predictions for any observation history. The independent brute-force latent-state check and the matched population trajectories test the implementation of that claim.

The winning flat learner does not need this identity. It approximates the posterior odds for each coefficient sign from the same pair evidence. When updating one sign, it integrates uncertainty in the other signs using a logistic-normal approximation and centers the log odds to reflect the balance constraint. It also carries the orientation mean. This is a deliberate approximation to a coupled posterior, not an assertion that the world factorizes. It gains 3.19 flies over the strongest tested fixed-share mixture on holdout (SD 0.67, 16/16). The oracle's remaining edge reflects parameter information the organisms have to estimate from noisy pairs: each lineage gets only 384 bouts before a new vector is drawn. It is not evidence that only a hierarchy can use that information.

## Ecology, resources and exposure

This is a constructed batch-feeding ecology based on the L4-J harness, not the spatial L4-H world or a blind draw. Each world starts with 48 founders. An adult takes 32 two-bite bouts, receives an independent taste flip with probability .04 on the scout and .16 on the probe, then dies after reproducing. Its clutch is stochastic rounding of `(0.5 + 3*fraction_nutritious)/(1 + adults/32)`. Nutrition controls the clutch but never enters a learner. The endpoint is mean live offspring at generations 13 through 48 inclusive. All arms face the same exogenous rules and private taste interface. Common random streams couple matching fly IDs; different policies can produce different descendants. The cue and regime clock are public. `ORACLE3` alone receives the correct hazard coefficients at each regime; the four hindsight arms receive just one privileged vector each. No learner sees the hidden food signs, census or other flies' tastes.

Every arm has the same cap of 25 inherited floats. META3 and the flat likelihood fit use 24 coefficients and one orientation mean. The 12-setting joint filter inherits all probabilities and orientation means. The 48-setting filters inherit their top eight IDs, masses and conditional orientations, plus the residual mean; omitted states split residual mass equally. Fixed-share changes only output weights. The product filter moves the conditional orientation with the latent setting when the setting changes. Neither finite-bank implementation claims full-support Bayes.

Node 22.19.0, base revision `286177b318dfae334d614884a328570e05b9c692`. Only ecology seeds **954001-954016** (tuning) and **954017-954032** (held out once) were used. The fixed comparison vectors use the public design constant `0x47415445`, not an extra ecology seed. Fixtures use scripted signs. The tuning batch ran 54 arms x 16 seeds. The held-out screen ran 14 locked arms x 16; its prespecified positive-oracle trigger added exactly three *new* arms x 16, with no repeat or reselection. The no-write and random-sign controls use the locked META3 step size. Across 1,136 complete populations there were 125,404,160 bites and zero final extinctions. Every long batch ran detached.

`screen.mjs` validates the source hashes, seed-arm coverage, census sums, clutches in aggregate, bites and hit counts. `check.mjs` independently sums over food and orientation signs and checks prediction and inheritance equality across births and regime resets. `analyze.mjs` recomputes every reported contrast from integer census sums; all `docs/paper/stats.mjs` sign-flip probabilities agree with enumeration of 65,536 assignments. The full grids, seed vectors, source hashes and timestamps are in [tune.json](tune.json), [hold.json](hold.json) and [learned.json](learned.json). [Analysis](analysis.json) includes dispersion, comparisons, exact p values and the setting selected for every regime. [All seed endpoints](endpoints.md) and the three raw NDJSON files retain every run, including losers. Recheck without running a new ecology seed:

```sh
node scratch/design-astra-l4k/check.mjs
node scratch/design-astra-l4k/analyze.mjs
```

**Pass probability:** zero in exact arithmetic for this learned rule against its admissible equal-rate raw-likelihood twin on paired seeds. My practical estimate for this implementation passing *all* unchanged gates is **effectively 0%**. Tiny floating-point differences are not a defensible source of superiority. I would not spend a practice or registered final bank. This rules out this design and this source of claimed separation, not every possible L3 in the microverse. A larger setting space addresses the cost of enumeration. A successful replacement still has to explain why L2's realized outcomes supply a useful search direction that an equal-budget learner cannot obtain directly from the same observations.

## Every seed endpoint

Cells are integer sums of 36 late offspring censuses. Divide by 36 for flies. The raw NDJSON files retain all census and feeding counts.

### Tuning

| Arm | 954001 | 954002 | 954003 | 954004 | 954005 | 954006 | 954007 | 954008 | 954009 | 954010 | 954011 | 954012 | 954013 | 954014 | 954015 | 954016 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| local_0 | 1207 | 1184 | 1238 | 1194 | 1192 | 1145 | 1232 | 1198 | 1185 | 1203 | 1214 | 1216 | 1209 | 1245 | 1217 | 1214 |
| local_1 | 1253 | 1229 | 1268 | 1218 | 1227 | 1203 | 1278 | 1257 | 1220 | 1242 | 1260 | 1228 | 1264 | 1274 | 1239 | 1248 |
| local_2 | 1244 | 1230 | 1283 | 1257 | 1248 | 1220 | 1288 | 1267 | 1225 | 1269 | 1250 | 1255 | 1280 | 1272 | 1259 | 1250 |
| local_3 | 1244 | 1230 | 1283 | 1257 | 1248 | 1220 | 1288 | 1267 | 1225 | 1269 | 1250 | 1255 | 1280 | 1272 | 1259 | 1250 |
| local_4 | 1215 | 1191 | 1228 | 1204 | 1193 | 1152 | 1231 | 1201 | 1181 | 1200 | 1203 | 1188 | 1200 | 1239 | 1208 | 1215 |
| local_5 | 1242 | 1237 | 1283 | 1233 | 1223 | 1245 | 1262 | 1255 | 1221 | 1247 | 1264 | 1227 | 1268 | 1278 | 1249 | 1217 |
| local_6 | 1259 | 1244 | 1294 | 1256 | 1248 | 1240 | 1285 | 1257 | 1241 | 1268 | 1248 | 1230 | 1296 | 1274 | 1263 | 1244 |
| local_7 | 1259 | 1244 | 1294 | 1256 | 1248 | 1240 | 1285 | 1257 | 1241 | 1268 | 1248 | 1230 | 1296 | 1274 | 1263 | 1244 |
| direct_0 | 1321 | 1312 | 1333 | 1314 | 1262 | 1315 | 1357 | 1300 | 1299 | 1319 | 1330 | 1297 | 1327 | 1312 | 1325 | 1301 |
| direct_1 | 1340 | 1319 | 1359 | 1327 | 1297 | 1351 | 1344 | 1325 | 1303 | 1369 | 1310 | 1308 | 1345 | 1338 | 1319 | 1332 |
| direct_2 | 1302 | 1284 | 1308 | 1258 | 1280 | 1272 | 1293 | 1292 | 1295 | 1300 | 1311 | 1249 | 1308 | 1276 | 1267 | 1288 |
| direct_3 | 1253 | 1246 | 1245 | 1236 | 1204 | 1220 | 1274 | 1237 | 1205 | 1247 | 1258 | 1231 | 1219 | 1250 | 1230 | 1224 |
| l2_0 | 1195 | 1241 | 1248 | 1211 | 1205 | 1208 | 1246 | 1202 | 1205 | 1210 | 1263 | 1215 | 1237 | 1267 | 1248 | 1218 |
| l2_1 | 1259 | 1244 | 1294 | 1256 | 1248 | 1240 | 1285 | 1257 | 1241 | 1268 | 1248 | 1230 | 1296 | 1274 | 1263 | 1244 |
| l2_2 | 1259 | 1244 | 1294 | 1256 | 1248 | 1240 | 1285 | 1257 | 1241 | 1268 | 1248 | 1230 | 1296 | 1274 | 1263 | 1244 |
| l2_3 | 1266 | 1230 | 1267 | 1232 | 1218 | 1218 | 1266 | 1256 | 1229 | 1246 | 1250 | 1221 | 1273 | 1273 | 1231 | 1232 |
| l2_4 | 1237 | 1211 | 1271 | 1263 | 1211 | 1216 | 1249 | 1230 | 1237 | 1230 | 1263 | 1246 | 1276 | 1277 | 1237 | 1212 |
| l2_5 | 1258 | 1251 | 1269 | 1220 | 1218 | 1220 | 1267 | 1251 | 1209 | 1215 | 1259 | 1222 | 1262 | 1235 | 1261 | 1228 |
| l2_6 | 1140 | 1146 | 1180 | 1150 | 1116 | 1185 | 1191 | 1229 | 1169 | 1158 | 1205 | 1154 | 1166 | 1144 | 1164 | 1164 |
| l2_7 | 1177 | 1164 | 1139 | 1185 | 1131 | 1116 | 1169 | 1168 | 1138 | 1147 | 1196 | 1158 | 1217 | 1208 | 1122 | 1134 |
| l2_8 | 1141 | 1195 | 1219 | 1125 | 1136 | 1136 | 1175 | 1145 | 1129 | 1121 | 1155 | 1164 | 1165 | 1105 | 1232 | 1129 |
| share_0 | 1248 | 1236 | 1273 | 1253 | 1243 | 1285 | 1285 | 1262 | 1217 | 1263 | 1262 | 1218 | 1263 | 1271 | 1266 | 1223 |
| share_1 | 1214 | 1238 | 1298 | 1225 | 1212 | 1251 | 1271 | 1270 | 1223 | 1219 | 1252 | 1197 | 1253 | 1282 | 1243 | 1215 |
| share_2 | 1258 | 1255 | 1291 | 1254 | 1224 | 1246 | 1255 | 1234 | 1230 | 1219 | 1265 | 1204 | 1243 | 1266 | 1254 | 1221 |
| share_3 | 1253 | 1256 | 1302 | 1228 | 1229 | 1274 | 1269 | 1252 | 1228 | 1255 | 1252 | 1216 | 1257 | 1283 | 1231 | 1234 |
| share_4 | 1286 | 1251 | 1289 | 1250 | 1259 | 1280 | 1272 | 1259 | 1207 | 1237 | 1265 | 1221 | 1271 | 1270 | 1239 | 1214 |
| share_5 | 1281 | 1277 | 1305 | 1238 | 1258 | 1245 | 1292 | 1252 | 1243 | 1255 | 1271 | 1223 | 1264 | 1292 | 1271 | 1212 |
| joint_0 | 1269 | 1242 | 1273 | 1252 | 1234 | 1274 | 1264 | 1262 | 1237 | 1259 | 1256 | 1238 | 1283 | 1271 | 1262 | 1224 |
| joint_1 | 1240 | 1241 | 1289 | 1212 | 1210 | 1250 | 1254 | 1257 | 1228 | 1220 | 1253 | 1210 | 1234 | 1279 | 1240 | 1201 |
| joint_2 | 1239 | 1257 | 1275 | 1220 | 1230 | 1290 | 1276 | 1249 | 1206 | 1242 | 1253 | 1231 | 1265 | 1274 | 1247 | 1221 |
| joint_3 | 1276 | 1271 | 1285 | 1239 | 1253 | 1270 | 1273 | 1254 | 1229 | 1239 | 1269 | 1212 | 1249 | 1294 | 1244 | 1233 |
| pairs_0 | 1297 | 1234 | 1283 | 1251 | 1255 | 1254 | 1292 | 1260 | 1247 | 1269 | 1250 | 1244 | 1297 | 1279 | 1264 | 1244 |
| pairs_1 | 1329 | 1303 | 1334 | 1282 | 1269 | 1308 | 1365 | 1312 | 1295 | 1319 | 1289 | 1301 | 1326 | 1325 | 1315 | 1311 |
| pairs_2 | 1319 | 1322 | 1336 | 1309 | 1339 | 1324 | 1357 | 1318 | 1302 | 1360 | 1315 | 1302 | 1331 | 1322 | 1324 | 1319 |
| cavity_0 | 1356 | 1316 | 1384 | 1333 | 1310 | 1362 | 1364 | 1345 | 1344 | 1382 | 1355 | 1336 | 1392 | 1357 | 1343 | 1319 |
| cavity_1 | 1381 | 1366 | 1376 | 1328 | 1344 | 1371 | 1385 | 1392 | 1351 | 1404 | 1365 | 1328 | 1387 | 1393 | 1362 | 1364 |
| cavity_2 | 1383 | 1327 | 1378 | 1366 | 1343 | 1386 | 1394 | 1357 | 1352 | 1381 | 1370 | 1363 | 1391 | 1380 | 1358 | 1346 |
| marginal_0 | 1293 | 1234 | 1290 | 1257 | 1249 | 1252 | 1288 | 1260 | 1237 | 1278 | 1240 | 1230 | 1297 | 1280 | 1263 | 1246 |
| marginal_1 | 1343 | 1292 | 1351 | 1312 | 1287 | 1305 | 1348 | 1286 | 1304 | 1321 | 1335 | 1290 | 1375 | 1341 | 1327 | 1331 |
| marginal_2 | 1337 | 1306 | 1348 | 1303 | 1288 | 1341 | 1360 | 1325 | 1311 | 1363 | 1322 | 1301 | 1347 | 1355 | 1327 | 1306 |
| recursive_0 | 1280 | 1245 | 1290 | 1259 | 1244 | 1245 | 1284 | 1262 | 1248 | 1271 | 1250 | 1242 | 1281 | 1274 | 1263 | 1242 |
| recursive_1 | 1321 | 1303 | 1365 | 1314 | 1294 | 1333 | 1342 | 1313 | 1298 | 1340 | 1301 | 1319 | 1376 | 1322 | 1325 | 1309 |
| recursive_2 | 1328 | 1312 | 1352 | 1310 | 1302 | 1326 | 1354 | 1312 | 1310 | 1346 | 1344 | 1301 | 1344 | 1369 | 1326 | 1303 |
| evo_0 | 1259 | 1244 | 1294 | 1256 | 1248 | 1240 | 1285 | 1257 | 1241 | 1268 | 1248 | 1230 | 1296 | 1274 | 1263 | 1244 |
| evo_1 | 1192 | 1172 | 1184 | 1144 | 1140 | 1180 | 1173 | 1161 | 1177 | 1173 | 1183 | 1153 | 1155 | 1141 | 1146 | 1141 |
| evo_2 | 1170 | 1159 | 1199 | 1147 | 1138 | 1129 | 1175 | 1191 | 1134 | 1171 | 1169 | 1167 | 1174 | 1155 | 1175 | 1161 |
| meta_0 | 1293 | 1234 | 1290 | 1257 | 1249 | 1252 | 1288 | 1260 | 1237 | 1278 | 1240 | 1230 | 1297 | 1280 | 1263 | 1246 |
| meta_1 | 1343 | 1292 | 1351 | 1312 | 1287 | 1305 | 1348 | 1286 | 1304 | 1321 | 1335 | 1290 | 1375 | 1341 | 1327 | 1331 |
| meta_2 | 1337 | 1306 | 1348 | 1303 | 1288 | 1341 | 1360 | 1325 | 1311 | 1363 | 1322 | 1301 | 1347 | 1355 | 1327 | 1306 |
| hindsight_0 | 1133 | 1153 | 1156 | 1160 | 1148 | 1209 | 1165 | 1160 | 1150 | 1168 | 1170 | 1149 | 1216 | 1172 | 1179 | 1181 |
| hindsight_1 | 1327 | 1282 | 1254 | 1225 | 1267 | 1308 | 1316 | 1289 | 1228 | 1304 | 1271 | 1224 | 1286 | 1292 | 1314 | 1276 |
| hindsight_2 | 1290 | 1292 | 1302 | 1212 | 1250 | 1269 | 1265 | 1267 | 1279 | 1312 | 1296 | 1281 | 1266 | 1341 | 1319 | 1225 |
| hindsight_3 | 1297 | 1277 | 1237 | 1267 | 1262 | 1286 | 1373 | 1303 | 1258 | 1284 | 1268 | 1263 | 1297 | 1288 | 1284 | 1240 |
| ORACLE3 | 1565 | 1508 | 1572 | 1537 | 1595 | 1561 | 1565 | 1541 | 1536 | 1546 | 1536 | 1550 | 1509 | 1543 | 1566 | 1525 |

### Held-out screen

| Arm | 954017 | 954018 | 954019 | 954020 | 954021 | 954022 | 954023 | 954024 | 954025 | 954026 | 954027 | 954028 | 954029 | 954030 | 954031 | 954032 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| direct_1 | 1333 | 1348 | 1362 | 1337 | 1358 | 1333 | 1355 | 1356 | 1331 | 1324 | 1383 | 1333 | 1328 | 1332 | 1333 | 1359 |
| l2_1 | 1288 | 1304 | 1266 | 1288 | 1295 | 1285 | 1282 | 1310 | 1269 | 1255 | 1301 | 1250 | 1307 | 1286 | 1305 | 1283 |
| share_5 | 1265 | 1296 | 1263 | 1226 | 1261 | 1258 | 1241 | 1297 | 1272 | 1271 | 1273 | 1259 | 1277 | 1263 | 1276 | 1274 |
| joint_0 | 1285 | 1300 | 1262 | 1235 | 1272 | 1285 | 1266 | 1309 | 1243 | 1259 | 1249 | 1266 | 1288 | 1301 | 1297 | 1258 |
| pairs_2 | 1334 | 1334 | 1341 | 1329 | 1338 | 1344 | 1353 | 1322 | 1331 | 1354 | 1372 | 1340 | 1323 | 1340 | 1349 | 1367 |
| cavity_1 | 1399 | 1401 | 1373 | 1374 | 1358 | 1376 | 1384 | 1364 | 1351 | 1390 | 1394 | 1379 | 1365 | 1376 | 1394 | 1429 |
| marginal_2 | 1324 | 1354 | 1344 | 1332 | 1339 | 1340 | 1344 | 1315 | 1336 | 1348 | 1382 | 1341 | 1345 | 1322 | 1314 | 1384 |
| recursive_2 | 1316 | 1341 | 1314 | 1347 | 1342 | 1338 | 1309 | 1366 | 1318 | 1360 | 1365 | 1303 | 1334 | 1359 | 1362 | 1377 |
| evo_0 | 1288 | 1304 | 1266 | 1288 | 1295 | 1285 | 1282 | 1310 | 1269 | 1255 | 1301 | 1250 | 1307 | 1286 | 1305 | 1283 |
| ORACLE3 | 1568 | 1530 | 1595 | 1554 | 1611 | 1574 | 1566 | 1565 | 1539 | 1546 | 1586 | 1577 | 1559 | 1553 | 1599 | 1566 |
| hindsight_0 | 1214 | 1187 | 1163 | 1196 | 1150 | 1204 | 1140 | 1205 | 1161 | 1177 | 1142 | 1168 | 1182 | 1172 | 1192 | 1179 |
| hindsight_1 | 1274 | 1305 | 1301 | 1326 | 1249 | 1291 | 1291 | 1273 | 1288 | 1340 | 1271 | 1296 | 1320 | 1292 | 1315 | 1286 |
| hindsight_2 | 1328 | 1273 | 1289 | 1266 | 1278 | 1294 | 1269 | 1303 | 1299 | 1335 | 1337 | 1314 | 1349 | 1240 | 1322 | 1241 |
| hindsight_3 | 1319 | 1235 | 1265 | 1254 | 1282 | 1336 | 1263 | 1277 | 1319 | 1338 | 1307 | 1318 | 1324 | 1285 | 1356 | 1272 |

### Conditional learned run

| Arm | 954017 | 954018 | 954019 | 954020 | 954021 | 954022 | 954023 | 954024 | 954025 | 954026 | 954027 | 954028 | 954029 | 954030 | 954031 | 954032 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| meta_2 | 1324 | 1354 | 1344 | 1332 | 1339 | 1340 | 1344 | 1315 | 1336 | 1348 | 1382 | 1341 | 1345 | 1322 | 1314 | 1384 |
| NOWRITE | 1288 | 1304 | 1266 | 1288 | 1295 | 1285 | 1282 | 1310 | 1269 | 1255 | 1301 | 1250 | 1307 | 1286 | 1305 | 1283 |
| SHAM | 1174 | 1210 | 1206 | 1217 | 1216 | 1225 | 1214 | 1219 | 1164 | 1188 | 1236 | 1193 | 1222 | 1214 | 1215 | 1221 |

