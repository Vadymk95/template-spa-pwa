# Changelog

## [3.4.0](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.7...v3.4.0) (2026-12-17)


### Features

* **fonts:** self-host Inter by default so every machine renders the same font ([#112](https://github.com/Vadymk95/template-spa-pwa/issues/112)) ([ce973d8](https://github.com/Vadymk95/template-spa-pwa/commit/ce973d87da1b36e0fdf6ed4548d786814ca02614))
* **gate:** a push that changes no harness file leaves out the pure harness tests ([#121](https://github.com/Vadymk95/template-spa-pwa/issues/121)) ([02da4b7](https://github.com/Vadymk95/template-spa-pwa/commit/02da4b7f15cfb36a4900e319b443af5e177e5a76))
* **gate:** iterate runs the commit hook's checks; phase 0 names every skipped stage ([#114](https://github.com/Vadymk95/template-spa-pwa/issues/114)) ([03ae8ee](https://github.com/Vadymk95/template-spa-pwa/commit/03ae8ee390c8036e25c12830cab87494a8ca6afd))
* **gate:** list the last pushes in trace:report, guard the moments map ([#138](https://github.com/Vadymk95/template-spa-pwa/issues/138)) ([0b4c34a](https://github.com/Vadymk95/template-spa-pwa/commit/0b4c34ae3dcc98396f241165ef7eaabad618254c))
* **gate:** log the commit and the red step in every gate trace row ([#137](https://github.com/Vadymk95/template-spa-pwa/issues/137)) ([d6f42ac](https://github.com/Vadymk95/template-spa-pwa/commit/d6f42acfb505b6041559a9283a9b0f16b22dc60e))
* **gate:** run the push through a step runner, ACT lines, text-summary coverage ([#136](https://github.com/Vadymk95/template-spa-pwa/issues/136)) ([7825edc](https://github.com/Vadymk95/template-spa-pwa/commit/7825edcdb5e2c72b9cc2c462f1aa458b35fed920))
* **gate:** take the harness from gatelaw and keep the repository halves of split tests ([#139](https://github.com/Vadymk95/template-spa-pwa/issues/139)) ([89cc107](https://github.com/Vadymk95/template-spa-pwa/commit/89cc107897dc9f32189ed5ce04abe86d50fef879))
* **gate:** take the vendor-neutral law and the test-one and lint-cache guards from gatelaw ([#141](https://github.com/Vadymk95/template-spa-pwa/issues/141)) ([09def2c](https://github.com/Vadymk95/template-spa-pwa/commit/09def2c132b5a7b102bb61f03ddd282f17ec1ec9))
* **lint:** fail on leaking effects, and format .mjs, .cjs, .css and .html files at commit ([#107](https://github.com/Vadymk95/template-spa-pwa/issues/107)) ([5f95b6b](https://github.com/Vadymk95/template-spa-pwa/commit/5f95b6b9d9b3ad2648c672d8e65c4a40becd237b))
* **scripts:** add fork:init, the local part of fork day in one command ([#118](https://github.com/Vadymk95/template-spa-pwa/issues/118)) ([4b3fd9e](https://github.com/Vadymk95/template-spa-pwa/commit/4b3fd9ef8a42a688275d47eb0da0b30423787f1f))


### Bug fixes

* **deps:** allow the unfixable picomatch advisory until 2026-12-02 ([#132](https://github.com/Vadymk95/template-spa-pwa/issues/132)) ([6c4c137](https://github.com/Vadymk95/template-spa-pwa/commit/6c4c137e886aa2dce7a80fe1a2a9b58b1cf2f042))
* **deps:** drop the picomatch allowance, GitHub withdrew the advisory ([#134](https://github.com/Vadymk95/template-spa-pwa/issues/134)) ([d4dce89](https://github.com/Vadymk95/template-spa-pwa/commit/d4dce897dd85c9da699b78b9d45853e5996657a8))
* **deps:** take cross-spawn, minimatch and ws fixes for new advisories ([#147](https://github.com/Vadymk95/template-spa-pwa/issues/147)) ([d41f03c](https://github.com/Vadymk95/template-spa-pwa/commit/d41f03c162ee6f7c72f28da561985f457e9ef2f8))
* **deps:** take vite 8.4.3, which closes the dev-server RCE advisory ([#151](https://github.com/Vadymk95/template-spa-pwa/issues/151)) ([ca2063d](https://github.com/Vadymk95/template-spa-pwa/commit/ca2063dd7df519f4868ba67d8e0af2a5599016ef))
* **e2e:** ignore .test.tsx unit tests in both Playwright configs ([#143](https://github.com/Vadymk95/template-spa-pwa/issues/143)) ([e2b961b](https://github.com/Vadymk95/template-spa-pwa/commit/e2b961b00866567e019c4c4cdd1ca7d47a8b119d))
* **fork-day:** the stress fixture owns its copy; gate docs name no seed ([#120](https://github.com/Vadymk95/template-spa-pwa/issues/120)) ([b50d7c5](https://github.com/Vadymk95/template-spa-pwa/commit/b50d7c59c2a92d2ff07731b6dc9c25fa98c65d33))
* **gate:** read a child's whole output and run the push lint without its cache ([#135](https://github.com/Vadymk95/template-spa-pwa/issues/135)) ([a010878](https://github.com/Vadymk95/template-spa-pwa/commit/a010878db76c469445ee70dcdd32f6f800ee8bbe))
* **hooks,ci:** pass commits of linter-ignored files; read gate labels when the job runs ([#110](https://github.com/Vadymk95/template-spa-pwa/issues/110)) ([2e2ecd1](https://github.com/Vadymk95/template-spa-pwa/commit/2e2ecd1fab01a4ee3003eb5878319961b54296f4))
* **hooks:** the hooks check refuses when a hook file is missing or not executable ([#127](https://github.com/Vadymk95/template-spa-pwa/issues/127)) ([b5f76e0](https://github.com/Vadymk95/template-spa-pwa/commit/b5f76e002b9ca7c03b6fdbf5cc8ad31be006af3b))
* **mutation:** run Stryker in the forks pool, the pool vitest run uses ([#113](https://github.com/Vadymk95/template-spa-pwa/issues/113)) ([87286aa](https://github.com/Vadymk95/template-spa-pwa/commit/87286aa2d78c2582ea5905f6fb92f2348ee0a14e))


### Build and dependencies

* **deps:** move @lhci/cli to 0.16.0 and drop the audit allowance it makes stale ([#125](https://github.com/Vadymk95/template-spa-pwa/issues/125)) ([7cd57e1](https://github.com/Vadymk95/template-spa-pwa/commit/7cd57e185ff9fc2109fd8ba07a6ae0bbca3a3194))
* **deps:** move oxlint and eslint-plugin-oxlint together to 1.93.0 ([#123](https://github.com/Vadymk95/template-spa-pwa/issues/123)) ([e77ac4e](https://github.com/Vadymk95/template-spa-pwa/commit/e77ac4e453b25fa0160e4bb650dfc4c8fb6abe62))


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 13 updates ([#126](https://github.com/Vadymk95/template-spa-pwa/issues/126)) ([5a21862](https://github.com/Vadymk95/template-spa-pwa/commit/5a21862eb6d90661aedf9802dfed66ed3af2bb46))
* **pwa:** drop the handle_links manifest member, which no engine or current spec reads ([#129](https://github.com/Vadymk95/template-spa-pwa/issues/129)) ([3f63434](https://github.com/Vadymk95/template-spa-pwa/commit/3f63434174d52dd005a29f7e8a63b695452a933e))
* **review:** run /review in a fresh subagent context ([#133](https://github.com/Vadymk95/template-spa-pwa/issues/133)) ([eb869f8](https://github.com/Vadymk95/template-spa-pwa/commit/eb869f89ea822d51e20c4d2de5afafcfeecb8b00))


### Documentation

* **agents:** spec and plan from two slices; one slice carries its criteria in the PR ([#117](https://github.com/Vadymk95/template-spa-pwa/issues/117)) ([1a6b409](https://github.com/Vadymk95/template-spa-pwa/commit/1a6b4094caf3be2592c20766400db057e33df018))
* **rules:** correct the Baseline tier example and the scrollbar-gutter Safari version ([#128](https://github.com/Vadymk95/template-spa-pwa/issues/128)) ([810cafa](https://github.com/Vadymk95/template-spa-pwa/commit/810cafa4e42273ee4e865ad72920638b57f55a21))


### Tests

* **gate:** take the full chain from the push plan in the repo push test ([#152](https://github.com/Vadymk95/template-spa-pwa/issues/152)) ([927e260](https://github.com/Vadymk95/template-spa-pwa/commit/927e2607715288e1961b687df6c377e0b8f17a17))
* **scripts:** give the auto-merge script cases their own time budget ([#122](https://github.com/Vadymk95/template-spa-pwa/issues/122)) ([2cbc68b](https://github.com/Vadymk95/template-spa-pwa/commit/2cbc68bc590598901ae61cc3c889e40f3a25b1ae))
* **scripts:** give the slow self-test groups their own time budget ([#119](https://github.com/Vadymk95/template-spa-pwa/issues/119)) ([8c5667c](https://github.com/Vadymk95/template-spa-pwa/commit/8c5667c039b330eb0d258d812bd954755ce33074))


### CI

* **cross-browser:** run in the official Playwright image, its tag read from the lock file ([#111](https://github.com/Vadymk95/template-spa-pwa/issues/111)) ([2fadf39](https://github.com/Vadymk95/template-spa-pwa/commit/2fadf3938881dfa74db7a3e37b12a1ae010ae8ee))
* **deps:** auto-merge Dependabot patch and minor updates after the required checks ([#115](https://github.com/Vadymk95/template-spa-pwa/issues/115)) ([0c947db](https://github.com/Vadymk95/template-spa-pwa/commit/0c947dba4178569844e018a70e7206193a3a04ee))

## [3.3.7](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.6...v3.3.7) (2026-11-07)


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 32 updates ([#102](https://github.com/Vadymk95/template-spa-pwa/issues/102)) ([571a7fa](https://github.com/Vadymk95/template-spa-pwa/commit/571a7faca29652fc74b8dcf798c6b8e03e35b910))
* **deps:** bump the size-limit group across 1 directory with 2 updates ([#98](https://github.com/Vadymk95/template-spa-pwa/issues/98)) ([71a3b92](https://github.com/Vadymk95/template-spa-pwa/commit/71a3b929201188c926e1ae2cefbff86f302a5f48))


### CI

* **deps:** bump the actions group across 1 directory with 3 updates ([#90](https://github.com/Vadymk95/template-spa-pwa/issues/90)) ([e4b2385](https://github.com/Vadymk95/template-spa-pwa/commit/e4b23858fa4b8449755cdba1b68d94c9affc443f))
* **workflows:** key the Playwright browser cache by the Ubuntu release ([#103](https://github.com/Vadymk95/template-spa-pwa/issues/103)) ([7d5adc4](https://github.com/Vadymk95/template-spa-pwa/commit/7d5adc4706cb4d6b0c02d4e63f998e3399df9cfe))

## [3.3.6](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.5...v3.3.6) (2026-11-07)


### Bug fixes

* **gate:** audit severity, intent-to-add siblings, dev-smoke cap, unjudgeable gate inputs ([#100](https://github.com/Vadymk95/template-spa-pwa/issues/100)) ([fff07a6](https://github.com/Vadymk95/template-spa-pwa/commit/fff07a6467e6eeb0cd359d82f057979854936514))

## [3.3.5](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.4...v3.3.5) (2026-10-29)


### Bug fixes

* **gate:** lessons from a fork build: mutation, probe, typed e2e, CSP guard, docs rules ([#95](https://github.com/Vadymk95/template-spa-pwa/issues/95)) ([d70f9e3](https://github.com/Vadymk95/template-spa-pwa/commit/d70f9e362ce94edb89c3759a74b626db0f4d6ff6))

## [3.3.4](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.3...v3.3.4) (2026-10-25)


### Bug fixes

* **deps:** bump zod, undici and body-parser for three high advisories ([#91](https://github.com/Vadymk95/template-spa-pwa/issues/91)) ([84a51a6](https://github.com/Vadymk95/template-spa-pwa/commit/84a51a68822675014a15e9621eb8f3964e5b6cfe))


### Documentation

* name the Actions switch a fork needs for release pull requests ([#93](https://github.com/Vadymk95/template-spa-pwa/issues/93)) ([8006ca4](https://github.com/Vadymk95/template-spa-pwa/commit/8006ca435ce5fe64e89f3dea5371fb30d6ee0d59))

## [3.3.3](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.2...v3.3.3) (2026-10-17)


### Bug fixes

* **app:** manifest and fonts out of a gate file, SW specs on any port, zod in one module ([#87](https://github.com/Vadymk95/template-spa-pwa/issues/87)) ([5b37c85](https://github.com/Vadymk95/template-spa-pwa/commit/5b37c85094586d40fe4557f976a2962936d1b741))

## [3.3.2](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.1...v3.3.2) (2026-10-16)


### Bug fixes

* **gate:** verify:iter checks git hooks first, so a hookless clone cannot push ungated ([#85](https://github.com/Vadymk95/template-spa-pwa/issues/85)) ([888eb0d](https://github.com/Vadymk95/template-spa-pwa/commit/888eb0dce2ff22ce7564f915587f062fb4358dc8))

## [3.3.1](https://github.com/Vadymk95/template-spa-pwa/compare/v3.3.0...v3.3.1) (2026-10-16)


### Bug fixes

* **a11y:** scan target size after render, pin actions by SHA, SECURITY.md ([#68](https://github.com/Vadymk95/template-spa-pwa/issues/68)) ([3deafcd](https://github.com/Vadymk95/template-spa-pwa/commit/3deafcd313ed0b5ce646074076058942dfee7467))
* **api:** stop retrying 4xx through safeFetch; refuse agent-memory imports in docs ([#73](https://github.com/Vadymk95/template-spa-pwa/issues/73)) ([77fdf7b](https://github.com/Vadymk95/template-spa-pwa/commit/77fdf7b5762d7d6e0088a91f10d1589d04c170d2))
* **ci:** audit workflows with zizmor, fail CI on flaky tests, end the Firefox flake ([#69](https://github.com/Vadymk95/template-spa-pwa/issues/69)) ([c4e9c37](https://github.com/Vadymk95/template-spa-pwa/commit/c4e9c3741cfda15abf392fcb616501a889a2f0c4))
* **gate:** close audit holes - CI steps, ruleset, size, boundary, safeFetch, shim ([#66](https://github.com/Vadymk95/template-spa-pwa/issues/66)) ([6e44134](https://github.com/Vadymk95/template-spa-pwa/commit/6e4413460bf3067d0c83666a45d019a4756b7845))
* **gate:** hook edits trigger docs-check at pre-commit ([#81](https://github.com/Vadymk95/template-spa-pwa/issues/81)) ([7a43104](https://github.com/Vadymk95/template-spa-pwa/commit/7a43104f9b1a7236444772be2c539b327d1ff983))
* **harness:** gate edits need a gate-change label; sibling, marker and date guards tightened ([#79](https://github.com/Vadymk95/template-spa-pwa/issues/79)) ([282ab64](https://github.com/Vadymk95/template-spa-pwa/commit/282ab648d82a6a8df44e353249a0b55fb8fc8292))
* **harness:** lock-age and Node-floor guards, quiet green gate, fork-path fixes ([#77](https://github.com/Vadymk95/template-spa-pwa/issues/77)) ([d9df82a](https://github.com/Vadymk95/template-spa-pwa/commit/d9df82aac2ffc7be9c857c6f7d51f3d241b84eea))
* **security:** ship default CSP and headers; suppressions need a reason; Lighthouse in CI ([#75](https://github.com/Vadymk95/template-spa-pwa/issues/75)) ([db26555](https://github.com/Vadymk95/template-spa-pwa/commit/db2655504a480cd932c39e5caaa3f7868f12aca0))
* **security:** test the auth-token guards, scan the dashboard for a11y, fix stale docs ([#67](https://github.com/Vadymk95/template-spa-pwa/issues/67)) ([6ba2515](https://github.com/Vadymk95/template-spa-pwa/commit/6ba25150c30e03a8233580f2b9a21476225e519b))


### Performance

* **gate:** split the slowest test suite; size-limit stays one PR; docs name majors ([#82](https://github.com/Vadymk95/template-spa-pwa/issues/82)) ([c469b82](https://github.com/Vadymk95/template-spa-pwa/commit/c469b82c3f371c0324a2c7f2ce84f0eb09ced812))


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 3 updates ([#84](https://github.com/Vadymk95/template-spa-pwa/issues/84)) ([ef2e999](https://github.com/Vadymk95/template-spa-pwa/commit/ef2e9998539163e633b4659cca07706bb2af6326))
* **deps:** bump the size-limit group with 2 updates ([#83](https://github.com/Vadymk95/template-spa-pwa/issues/83)) ([9928187](https://github.com/Vadymk95/template-spa-pwa/commit/9928187da18af9e8d661d5da72988a36288971ba))
* **deps:** newest compatible versions; holds and the cooldown bypass recorded ([#74](https://github.com/Vadymk95/template-spa-pwa/issues/74)) ([d23a5ff](https://github.com/Vadymk95/template-spa-pwa/commit/d23a5ffc39920c638183937cd67edda66bc31c40))


### Documentation

* **decisions:** date the next check of the vitest hold lift trigger ([#64](https://github.com/Vadymk95/template-spa-pwa/issues/64)) ([1e3800d](https://github.com/Vadymk95/template-spa-pwa/commit/1e3800dbfee3863ca2297b87f5ba9eb883172f7f))
* **harness:** one readable home for the gate chain; docs-check flags retold chains ([#80](https://github.com/Vadymk95/template-spa-pwa/issues/80)) ([b41513d](https://github.com/Vadymk95/template-spa-pwa/commit/b41513d3327957aef5bc48833057b57bc4f32a69))
* **harness:** slim agent docs, enforce version holds, resolve section pointers ([#76](https://github.com/Vadymk95/template-spa-pwa/issues/76)) ([b34a676](https://github.com/Vadymk95/template-spa-pwa/commit/b34a676be90be5cf0e422521c48d80acabc6ab2f))


### CI

* **deps:** bump the actions group across 1 directory with 4 updates ([#78](https://github.com/Vadymk95/template-spa-pwa/issues/78)) ([b03af75](https://github.com/Vadymk95/template-spa-pwa/commit/b03af758c8391e1cc513b78ad492bbdaa2d74d98))

## [3.3.0](https://github.com/Vadymk95/template-spa-pwa/compare/v3.2.3...v3.3.0) (2026-10-02)


### Features

* **agents:** committed limits deny force pushes, skipped hooks and env reads in every mode ([2bb9b58](https://github.com/Vadymk95/template-spa-pwa/commit/2bb9b5811a146dd8951c5930c7d8a1c001132b62))


### Bug fixes

* **deps:** raise the brace-expansion floor and floor basic-ftp past new high advisories ([348e8b5](https://github.com/Vadymk95/template-spa-pwa/commit/348e8b57e388978270c2bc55a00aade7b228ee5a))
* **test:** hold vitest at 4.1 until the Stryker runner kills mutants under vitest 5 ([1919370](https://github.com/Vadymk95/template-spa-pwa/commit/1919370d5a2bcffec6fc6ba17e520e0c7eea5e58))


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 10 updates ([#63](https://github.com/Vadymk95/template-spa-pwa/issues/63)) ([39d6cca](https://github.com/Vadymk95/template-spa-pwa/commit/39d6ccafbd3bba245410951b047a6da421467f0f))
* **gate:** cap e2e failures on the gate run and keep one last-run record per suite ([a12c2db](https://github.com/Vadymk95/template-spa-pwa/commit/a12c2dbf9cb0dbab37c7ffab5537da33bb3dfd98))


### Documentation

* **brain:** describe husky's generated helper directory without a path in the tree ([59814ec](https://github.com/Vadymk95/template-spa-pwa/commit/59814ec2de788cbd3fd6518eda1bbf3394007bc0))


### CI

* **deps:** one weekly Dependabot PR for minor and patch, so the lock file stops conflicting ([a159fd6](https://github.com/Vadymk95/template-spa-pwa/commit/a159fd65ce4c4d98e97a39fd705bbcf7cd1d6146))
* **release:** release-please prefers a RELEASE_PLEASE_TOKEN secret when one is set ([77fa15e](https://github.com/Vadymk95/template-spa-pwa/commit/77fa15e37e743673c7e61efb82223048c58ebbb3))

## [3.2.3](https://github.com/Vadymk95/template-spa-pwa/compare/v3.2.2...v3.2.3) (2026-09-27)


### Maintenance

* **deps:** bump the development-dependencies group with 12 updates ([#56](https://github.com/Vadymk95/template-spa-pwa/issues/56)) ([7b8018f](https://github.com/Vadymk95/template-spa-pwa/commit/7b8018f45fe860ddfebc4870f648e5fd92e31b25))
* **deps:** bump the production-dependencies group across 1 directory with 6 updates ([#55](https://github.com/Vadymk95/template-spa-pwa/issues/55)) ([17b36f2](https://github.com/Vadymk95/template-spa-pwa/commit/17b36f2b4fac4f2861831fc2227e191c80621173))

## [3.2.2](https://github.com/Vadymk95/template-spa-pwa/compare/v3.2.1...v3.2.2) (2026-09-13)


### Bug fixes

* **ci:** a fork that renames its default branch no longer loses CI and protection ([#52](https://github.com/Vadymk95/template-spa-pwa/issues/52)) ([f2534c1](https://github.com/Vadymk95/template-spa-pwa/commit/f2534c11ec6e7c524b9032c2812784e4053eee7c))

## [3.2.1](https://github.com/Vadymk95/template-spa-pwa/compare/v3.2.0...v3.2.1) (2026-09-13)


### Bug fixes

* **gate:** give the push budget a recency window so it can recover ([6d5eb4a](https://github.com/Vadymk95/template-spa-pwa/commit/6d5eb4a3477685160a02d27767a78074245dbb0f))
* **gate:** let release-please own the changelog format instead of the checker ([669b361](https://github.com/Vadymk95/template-spa-pwa/commit/669b361916ca636fc10dadc0b330fe84dc8815d8))
* **gate:** make eslint blind to an agent worktree inside the repository ([0a89774](https://github.com/Vadymk95/template-spa-pwa/commit/0a897744ca44f4b1de0e146756b1bac4247aba3e))
* **gate:** the push budget calibrates to the machine it runs on, not to mine ([#50](https://github.com/Vadymk95/template-spa-pwa/issues/50)) ([26d1679](https://github.com/Vadymk95/template-spa-pwa/commit/26d16791e53c0b9a3ee2f4806585c152e8bf5848))


### Documentation

* **agents:** say what a fork does NOT inherit, because settings do not travel ([#51](https://github.com/Vadymk95/template-spa-pwa/issues/51)) ([e9a267d](https://github.com/Vadymk95/template-spa-pwa/commit/e9a267dc3fcaf4bf4fece6fd5b48aea5e302841e))


### CI

* **deps:** bump googleapis/release-please-action in the actions group ([#49](https://github.com/Vadymk95/template-spa-pwa/issues/49)) ([652006d](https://github.com/Vadymk95/template-spa-pwa/commit/652006df4f2f96800426cac58d9059b02a785a19))

## [3.2.0](https://github.com/Vadymk95/template-spa-pwa/compare/v3.1.0...v3.2.0) (2026-09-13)


### Features

* **docs-check:** focused tests never land; an unconditional skip carries a dated quarantine ([8305dd7](https://github.com/Vadymk95/template-spa-pwa/commit/8305dd796f2b57e2185a9df4097742d3b4568cd1))
* **gate:** docs:check in a docs class; the tracer records the phase ([a3c3fc4](https://github.com/Vadymk95/template-spa-pwa/commit/a3c3fc43ed46876baec535d836eb1f097570893e))
* **gate:** the browser suite has a ceiling in the tier data; push budgets are per phase ([6887428](https://github.com/Vadymk95/template-spa-pwa/commit/6887428e930742f3208a24abb1193e9dd17bf4ae))
* **home:** the start page shows what is inside, how work flows and the agent commands ([ca9327a](https://github.com/Vadymk95/template-spa-pwa/commit/ca9327a72468aa06f47f8971375e9ad3784f7b31))


### Bug fixes

* **docs-check:** module references, attached rules, script families; verify:* in the law ([21e613a](https://github.com/Vadymk95/template-spa-pwa/commit/21e613a54f1fc7a1770ebfb5184207456d64d523))
* **home:** code chips keep their own foreground, contrast inside muted copy ([649ff26](https://github.com/Vadymk95/template-spa-pwa/commit/649ff266aaf0367d991beffc9d99534da09d86f5))
* **ports:** the probe answers what its callers ask, IPv6 loopback included ([dc532f5](https://github.com/Vadymk95/template-spa-pwa/commit/dc532f5e9d690e4bfa61adaab1d85e29126c7a09))
* **release:** the bootstrap sha must be the full 40 chars, or it never matches ([219450c](https://github.com/Vadymk95/template-spa-pwa/commit/219450c7d2d36fff4617a313d8aec5c465e2e40a))
* **theme:** the theme is applied before the first paint; the scrollbar keeps its gutter ([544a309](https://github.com/Vadymk95/template-spa-pwa/commit/544a3091e999afbb42a3b50abbd6f3f8de43c5ed))


### Build and dependencies

* **deps:** size-limit measures files only; the time plugin and estimo leave the tree ([488a89a](https://github.com/Vadymk95/template-spa-pwa/commit/488a89a68fda4a23d4cc2d416c910b0aee94b2aa))


### Maintenance

* **deps:** in-range update; the 3-day cooldown lifted once by operator decision ([69b74c1](https://github.com/Vadymk95/template-spa-pwa/commit/69b74c1b267998cd90517342c4ca8a8ec780cdb6))
* **size:** entry budget re-measured after zod 4.6 grew it by 1.5 kB brotli ([739e556](https://github.com/Vadymk95/template-spa-pwa/commit/739e5561a9b526cf96ea7c30eb965ecbd52f5598))


### Documentation

* **brain:** fold enterprise-upgrade into EXTENSIONS.md; port suites bind ephemeral ports ([3b7869a](https://github.com/Vadymk95/template-spa-pwa/commit/3b7869ae6fdedd28eec18cac563d07301e028585))


### CI

* **release:** release-please keeps a release PR with the version, changelog and tag ([d93d423](https://github.com/Vadymk95/template-spa-pwa/commit/d93d4233eaee9dd5d8c21c26a2ad9f3bb73e9166))
