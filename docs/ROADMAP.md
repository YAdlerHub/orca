# Roadmap

The ring is one system. Pull requests land in dependency order. Each one is usable on its own and is what the next one calls. Nothing below is a mock UI over fake data.

Status: this file is the plan. The node directory and the capability registry are separate pull requests. Remote nodes stay `unchecked` until the reachability pull request lands. GitHub Actions on this fork lists no workflows, so `pnpm check:changed` on the branch is the check that has actually run.

## Already in Orca

Do not rebuild these. Spine pull requests wire them together.

- Parallel worktrees, terminals, and agent sessions, including sessions that keep running on a Remote Orca Server or SSH host after the laptop sleeps.
- Orchestration workers, messages, and human gates.
- Launch of whatever agent CLI is installed, including Claude Code, Codex, and Gemini CLI.
- Account lists and usage for those subscriptions.
- Skills, plugins, automations, browser, speech, computer use.
- The Android and iOS companion: pairing, session list, replies, dictation, approvals, notifications.
- Headless node: `orca serve` (on Linux the first binary is `orca-ide`).

## Spine 1 — Node directory

**Build.** The control plane keeps a node directory. This machine is the home node. The owner adds another node by pointing at a Remote Orca Server or SSH host Orca already knows how to reach, or by recording this machine explicitly. Each record stores id, label, kind (`local`, `remote-server`, `ssh`), endpoint, OS if known, and last-seen time.

Commands:

- `orca ring nodes` lists nodes.
- `orca ring nodes add` records one.
- `orca ring nodes probe <id>` updates last-seen. A local node is healthy. A remote node is healthy only after a real reachability check against that host succeeds. If the check is not wired yet, the status is `unchecked`, never healthy.

**Done when.** Two records can exist, the file survives a process restart, and a probe never reports a remote node healthy without a successful check. Agents can run `orca ring nodes --json`.

**Tests.** Add, list, and probe call the real store in a temporary profile. A local node is healthy. A remote node with no check is `unchecked`. A check that fails is `down`. Neither remote case is healthy.

**Verify.** Run the CLI and attach the transcript.

## Spine 2 — Capability registry

**Build.** On a node, discover what is actually installed and register it on the control plane.

- Agents: executables Orca already knows how to launch, checked on `PATH`.
- Tools: a built-in probe list the owner can extend (`git`, `gh`, `docker`, `gitleaks`, `semgrep`, `node`, `pnpm`). Absent tools are stored as unavailable.
- Scripts: `orca capabilities declare --kind script --id ... --command ...` for a command the owner already uses.
- Subscriptions and integrations: map existing local account and connector state into capabilities. If none are signed in, the list says so.
- Machines: the node record from spine 1 is a capability of kind `machine`.

Commands:

- `orca capabilities refresh` probes the local node and writes the registry.
- `orca capabilities` lists every capability, with node id and availability.
- `orca capabilities query <text>` returns ranked matches. No match returns an empty list.

The registry is the umbrella over subscriptions, tools, scripts, and services. A service the probe cannot see is absent until the owner declares it. Discovery does not scrape accounts or run network scans.

**Tests.** A PATH fixture that contains only `git` yields `tool:git` available and `tool:gitleaks` unavailable. Query for "git" returns the git capability and does not return an unrelated script. Declare rejects an empty command.

## Next — Real reachability

Spine 1 stores a remote node as `unchecked` because `orca ring nodes probe` does not contact it. The next code change makes that command do the check.

- `local` stays `healthy` with no network call.
- `ssh` runs `ssh` in batch mode with a connect timeout and a remote `true`. Exit 0 is `healthy`. Timeout, refusal, or a non-zero exit is `down`. Host-key checking stays on. The command does not prompt.
- `remote-server` opens a TCP connection to the host and port in the endpoint (pairing port 6768 when the endpoint has no port) with a short timeout. A completed handshake is `healthy`. Timeout or refusal is `down`. This phase records that the port accepted a connection. It does not claim an authenticated Orca session.

**Done when.** A probe of a closed port is `down`, a probe of a listener this test started is `healthy`, and skipping the check cannot mark a remote node `healthy`.

**Tests.** Bind a real local TCP port, probe it, then probe a port nothing is listening on. No mocked socket.

**Verify.** CLI transcript for both results.

## Spine 3 — Shared memory

**Build.** A store on the control plane with namespaces `sessions`, `studies`, and `ops`.

- `orca memory add --namespace studies --tag course:comp-101 --title ... --body ...` files a study note.
- `orca memory search <query>` returns ids and snippets, optionally limited to a namespace or tag. University notes and session observations use this same search.
- `orca memory brief --task <text>` prints the short brief that a launch will inject. It is a deterministic extract from search, not a model call.
- Session boundary: when Orca launches an agent it writes the brief into the workspace file that launch already passes to that CLI, or into the first message if that CLI has no instruction file. When the session exits, the hook appends an observation under `sessions` with the node, agent, and session ids. The observation body is the task text plus Orca's existing exit summary. If there is no summary, it stores the task and the exit code, and does not invent a narrative.

Cross-machine reads and writes go to the home control plane. A node that cannot reach the plane fails the memory call with a visible error. It does not keep a silent divergent copy and later pretend the writes landed.

**Inspired by.** claude-mem for the capture-and-inject loop. DocsGPT, AnythingLLM, Memos, and SAG-Wiki for cited notes. The `studies` namespace is the owner's course library.

**Tests.** A study note with a unique sentence is returned for those words. A session observation in another namespace is not returned when search is limited to `studies`. A brief for a task that matches nothing is empty. A path or id that escapes the store is rejected.

**Verify.** Add a course note, search it, print a brief, and show an observation written from a real agent exit in a fixture workspace (a fake agent command that exits, not a mocked hook).

## Spine 4 — Handoff

**Build.** `orca handoff propose` creates a packet: from the current session, to a capability id from the registry, with a task and memory ids. The target must be an available `agent` capability on a known node. Propose does not launch.

`orca handoff approve <id>` launches that agent on the target node through the existing launch path, with the task and `orca memory brief` injected. `orca handoff list` shows state. The receiver's exit observation is linked on the packet.

If the registry has no such capability, approve fails and the packet stays `proposed`. Approval is explicit in this phase. An agent-to-agent policy that skips the prompt is a later switch, default off.

Parallel fan-out inside one repo stays on the existing orchestration commands. Handoff is for crossing agents and machines.

**Tests.** Propose against an unknown capability fails. Approve with a local stand-in agent (a script on `PATH` registered as an agent capability in the test) runs, and the packet ends `done` only after that process exits 0. A non-zero exit marks `failed`. The test does not mock the process runner.

## Spine 5 — One view of the ring

**Build.** `orca ring status` prints nodes, capability counts, the latest memory entries, and open handoffs in one report. Desktop gets one panel that renders that same report, using the existing UI tokens. The panel is seeded in development from the same store the CLI uses.

This is the herdr/t3code gap: every live node and its sessions in one place, on top of the sessions Orca already keeps. The panel lists sessions the node already reports. It does not invent sessions.

**Verify.** Screenshot the panel with seeded nodes and sessions, and attach it to the pull request. Also run `orca ring status` in the terminal.

## Spine 6 — Android companion on the ring

**Build.** Extend `mobile/` so a paired phone can:

- see nodes from spine 1
- search capabilities
- search memory, including a course tag
- approve or reject a handoff
- receive the existing notification when a handoff needs the owner

No second app. No Flutter rewrite. The signed release APK remains `.github/workflows/mobile-android-release.yml`, which needs the Android signing secrets. If this fork does not have those secrets, the pull request documents the blocker and attaches a debug build or an emulator recording instead of a fake store listing.

**Verify.** Drive the flow on an emulator or the mobile web bundle: open a seeded handoff, approve it, see the state change. Attach screenshots.

## After the spine

Each of these is still one pull request, and each reads the registry or the memory store.

| Order | Feature        | Notes                                                                                                                                                                                                                                                                           |
| ----- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7     | Prompt cards   | Owner-written prompts with attribution. Do not import prompts.chat. A later Distilly-style "save this session as a skill" requires an explicit confirm.                                                                                                                         |
| 8     | Route defaults | A policy file that picks a default capability when `query` returns several. Cost ledger records only numbers the caller supplies. No proxy, no stored API keys.                                                                                                                 |
| 9     | Scoped scans   | `gitleaks` and `semgrep` only inside an opened workspace. `nuclei`, `amass`, `prowler`, and a Wazuh-style check only against a target on the owner's allowlist, and only after that run is confirmed. Shell out. Missing binary or an off-list target: error, no fake findings. |
| 10    | Workflow runs  | YAML whose steps are memory writes and handoffs. States: `pending`, `running`, `succeeded`, `failed`, `cancelled`.                                                                                                                                                              |
| 11    | Study desk     | Course list over the `studies` namespace in the desktop and on Android. Same store as spine 3.                                                                                                                                                                                  |

## Fork CI

`.github/workflows/pr.yml` is the upstream check. On this fork the Actions API lists zero workflows and zero runs, and the app token cannot read Actions permissions. Until that is enabled, the gate that has actually run is `pnpm check:changed`. Do not add a model-backed review job without a repository key. The required review is a written pass on the pull request.

## Will not ship

- A second control plane, daemon, or mobile app beside Orca.
- Vendoring herdr, t3code, claude-mem, n8n, Dify, Flowise, Langflow, RAGFlow, Coolify, or a pentest framework.
- Launching nuclei, amass, prowler, semgrep, gitleaks, or a Wazuh-style check at a target the owner did not register and confirm. These tools are optional capabilities, not autonomous agents.
- Memory that claims an agent read context when the brief was not actually passed into the launch.
- A capability marked available when the probe failed.
- Phone SMS, payment access, or stealth browsers.
- Copying unlicensed or non-permissive upstream code. See [research/README.md](./research/README.md).

## Pull request order

1. This plan.
2. Spine 1 node directory.
3. Spine 2 capability registry.
4. Real reachability probe for remote nodes.
5. Spine 3 shared memory, including the studies namespace.
6. Spine 4 handoff.
7. Spine 5 one status view.
8. Spine 6 Android.
9. The post-spine features, in the table above, including scoped scans.

Review each pull request, fix it, then merge before the next spine branch is cut from `main`, so later work sits on the real store and registry.
