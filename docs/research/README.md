# Research

This directory is the planning record for turning this fork into a workplace platform on top of Orca. It is not a vendor tree. No upstream project is copied here.

## How this was studied

On 2026-12-07 the GitHub API was queried for all 157 deduplicated repositories in the owner's list. For each one we kept the description, SPDX license when GitHub had one, star count, and URL. When SPDX was `NOASSERTION` or the license API returned nothing, the repository license file was fetched and summarized in [catalog.md](./catalog.md).

Orca itself was read from this tree: the CLI command surface (`src/cli`), orchestration, automations, bots (`SOUL.md` / `MEMORY.md`), skills, speech, browser, the mobile companion (`mobile/`), and the existing GitHub Actions workflows. README leads were fetched for the projects that phase 1 would otherwise be tempted to vendor (knowledge stores, routers, orchestrators, mobile clients, and security tools).

Full clones and line-by-line ports were not done. A later pull request that wants to adapt code has to re-read that project's license headers and record the adaptation in [ATTRIBUTION.md](./ATTRIBUTION.md).

[opensource.google](https://opensource.google/) was used as a philosophy check: ship small tools, keep licenses visible, and prefer calling a project over absorbing it. Nothing from that catalog was copied.

## What to read

- [catalog.md](./catalog.md) is one short entry per repository: what it is, the license, the idea worth keeping, and the integration decision.
- [../ARCHITECTURE.md](../ARCHITECTURE.md) describes the ring: one control plane, shared memory, a capability registry, and handoffs across the machines and agent CLIs the owner already runs.
- [../ROADMAP.md](../ROADMAP.md) builds that spine first (nodes, registry, memory, handoff, one status view, Android), then the later layers.

## License rules for later pull requests

Permissive licenses (MIT, Apache-2.0, BSD, ISC, MIT-0, CC0, MPL-2.0) allow a small adaptation with attribution. The default is still to reimplement the idea in Orca's style.

LGPL tools (Semgrep, Nautilus Trader) may be invoked as separate programs. Their code does not get linked into Orca.

AGPL, GPL-3.0, Elastic License 2.0, Business Source License, Sustainable Use / fair-code, custom commercial licenses, and repositories with no license file are ideas only. Do not copy their code, and do not make Orca phone home to their cloud.

Offensive automation (autonomous pentest frameworks, scanners aimed at arbitrary hosts, stealth browsers, phone SMS or payment access) is not wrapped, even when the license would allow it. Workspace-scoped secret scanning and SAST are the security work this plan will actually ship, and only by shelling out to tools the user installed.
