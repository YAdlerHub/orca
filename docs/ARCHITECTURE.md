# Workplace architecture

One ring. Orca is the control plane over the owner's machines, agent CLIs, tools, subscriptions, scripts, and memory. Other projects contribute layers inside that plane. They are not installed beside it as a second IDE, a second phone app, or a second orchestrator.

## The ring

A person signs in on any computer, or on the Android companion, and sees the same fleet. One home runtime is the control plane. Every other computer runs a node and reports to it. Work is routed to a capability on a node. Agents read and write one shared memory. An agent hands a task to another agent by handing it a packet, not by the owner copying a prompt between terminals.

```text
Android companion          any desktop           CLI
        \                      |                  /
         \                     |                 /
          +-------- control plane (home Orca) --+
          |            shared memory            |
          |         capability registry         |
          |         handoff + approvals         |
          +----------------+--------------------+
                           |
           +---------------+---------------+
           |               |               |
        node A          node B        node C
        this laptop     a desktop     a headless box
        agents, tools   agents, tools agents, tools
        subscriptions   subscriptions scripts
```

The home control plane is an Orca desktop or `orca serve` the owner already runs. Nodes are the same runtime on other machines: desktop app, `orca serve`, or an SSH host Orca already manages. The lightweight node is that existing headless server, not a new daemon with a new protocol. Pairing, Tailscale, and the mobile WebSocket on port 6768 stay the way a client attaches. The new layer is the directory that makes every node, capability, memory entry, and handoff one system.

## What Orca already is

These stay. The ring is built on them.

| Layer                          | Today                                                                   | Role in the ring                                                                                                 |
| ------------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Desktop host                   | `src/main`                                                              | Control plane UI and the node that runs local sessions                                                           |
| CLI                            | `src/cli` specs and handlers                                            | The API agents and scripts use                                                                                   |
| Worktrees, terminals, PTY host | daemon, worktree commands                                               | Parallel sessions. Herdr-style continuity: a session keeps running when the UI leaves                            |
| Remote Orca Server and SSH     | `orca serve`, Settings → Remote Orca Servers, SSH hosts                 | Multi-machine. t3code-style "log in from anywhere" is a client of this runtime                                   |
| Orchestration                  | workers, gates, messages, `--dispatch-capability`                       | The handoff mechanism between agents. Generalize the packet; do not add a second orchestrator                    |
| Agent launch                   | Claude Code, Codex, Gemini CLI, Hermes, DeepSeek Harness, any other CLI | Capabilities of type `agent`                                                                                     |
| Accounts and usage             | per-agent account commands                                              | Subscriptions the registry exposes. No new billing integration                                                   |
| Bots                           | `SOUL.md`, `MEMORY.md`                                                  | A bot's persona. Shared memory is broader than one bot's files                                                   |
| Automations                    | schedules, PR events, webhooks                                          | Triggers that create handoffs. Not a second workflow engine                                                      |
| Skills and plugins             | `SKILL.md`, plugin host                                                 | Capabilities of type `skill` and `plugin`                                                                        |
| Browser, speech, computer use  | existing commands                                                       | Capabilities the registry lists                                                                                  |
| Android and iOS app            | `mobile/`                                                               | The remote control client. Extend it after the spine exists                                                      |
| Host metrics                   | `src/main/memory`                                                       | RAM and CPU only. Not the AI memory store                                                                        |
| Session search                 | `src/main/ai-vault`                                                     | Resume and search past transcripts. The new memory store can cite a vault session; it does not replace the vault |

`src/main/memory` must not be overloaded into the AI memory store. The shared memory is a new module with its own name so host metrics and agent memory cannot be confused.

## Shared memory

Always-on means Orca does it at the session boundary. The owner does not paste context. It does not mean Orca forks Claude Code, Codex, or Gemini CLI.

The store lives on the control plane and is reachable from every node. Entries are records, not a hidden vector database:

- `id`, `namespace`, `title`, `body`, `tags`
- `source`: which node, agent, and session wrote it
- `createdAt`
- optional citation: a workspace-relative path, or a vault session id

Namespaces:

- `sessions` — observations written when an agent session ends, and briefs read when one starts
- `studies` — the owner's university courses. Notes, readings, and lecture summaries the owner or an agent files under a course id
- `ops` — runbooks and decisions about the fleet itself

On launch, the control plane selects a short brief (token overlap against the task text, the workspace, and the course tag if the task names one) and places it where that agent CLI already looks:

- a file in the workspace that the launch command includes, or
- the first message Orca sends into the session

The agent-specific filename is chosen per capability (`CLAUDE.md` section, Codex or Gemini instructions file, or a neutral `ORCA_MEMORY.md` referenced from the prompt). The store is the same either way.

On exit, an existing agent hook in `src/main/agent-hooks` appends an observation: what was asked, what changed, what is unfinished. The observation is text Orca already has (the prompt and the exit summary), not a second model call that invents a recap. The first cut is start and exit. If that hook module already emits a mid-session event, the same writer appends an observation there too. If it does not, mid-session writes wait until a real hook exists. They are not simulated. A later phase can compress with the owner's own agent. The first cut stores the raw observation so a reboot cannot lose it.

Search returns the entry id, namespace, and a snippet. Callers that need the full body ask for the id. Empty memory returns an empty list.

Studies are not a separate app. A course is a tag in `studies`, for example `course:comp-101`. The same search feeds an agent that is helping with homework and an agent that is editing a repository. Notes the owner wants kept verbatim are added explicitly; session observations do not overwrite them.

claude-mem is the pattern (capture, compress later, inject next time, every agent). Its hooks and cloud sync are not imported. Apache-2.0 would allow a port; we still reimplement against Orca's launch and hook seams so the store is cross-machine.

## Capability registry

The registry is how the ring knows what exists. A capability is a record:

- `id` stable on that node (`agent:claude`, `tool:gitleaks`, `script:backup-photos`, `integration:github`, `subscription:codex`)
- `nodeId`
- `kind`: `agent`, `tool`, `script`, `integration`, `subscription`, `skill`, `machine`
- `title`, `summary` the owner can read
- `available`: boolean from the last probe
- `probe`: how it was detected (`path`, `account`, `declared`)

Discovery on a node is local and honest:

- Agent CLIs: look up known executables on `PATH` (`claude`, `codex`, `gemini`, and the other launchers Orca already knows). Present or absent. No version is invented.
- Tools and scripts: the owner declares a command, or a probe checks `PATH`. A missing binary stays `available: false`.
- Integrations and subscriptions: read Orca's existing account and connector state on that node. A subscription capability means "this node has a signed-in account", not a promise about remaining quota. Quota stays in the existing usage commands.
- Machines: the node record itself (OS, hostname, last seen, how to attach: remote server, SSH, or local).

`orca capabilities` lists them. `orca capabilities query <text>` ranks by token overlap on title and summary so an agent can ask "where can I run tests?" or "which machine has Codex?". Routing a handoff uses a chosen capability id. The registry does not silently send work to a machine the owner did not select when several match; it returns the matches and the caller picks, unless a policy on the control plane names a default.

## Handoffs

A handoff packet:

- `from`: node, session, agent capability
- `to`: agent capability id and node id
- `task`: the instruction
- `memoryIds`: entries the receiver must be able to read
- `workspace`: path or worktree id on the target node
- `state`: `proposed`, `approved`, `running`, `done`, `failed`, `rejected`

The owner, or an agent whose policy allows it, proposes a handoff. Gates Orca already has are the approval step when the target is allowed to act. The control plane launches the target CLI through the existing agent-launch path and injects the task plus the memory brief. The receiver writes back into `sessions` memory when it exits. Context is the packet and the memory ids, not a private side channel.

Any registered agent CLI can be a sender or a receiver. Orchestration workers remain the way one task fans out in parallel inside a repo. A handoff is the way that work crosses agents or machines.

## What herdr and t3code contribute

Both overlap Orca. The work is to close the gaps, not to vendor them.

This is from their READMEs and product descriptions, not from a diff of their source. The acceptance tests below are the behavior this fork will hold Orca to. They are not a port.

Herdr (Apache-2.0): sessions and terminals stay up, multiplexed, while the person moves between them. Orca's PTY host and remote server already aim at this. The ring's acceptance test is: start two agent sessions on a node, detach the client, reattach from another client, and both sessions are still there with their scrollback. If that fails, fix Orca's existing host. Do not embed herdr.

t3code (MIT): one list of agent sessions you can drive from another computer or a phone. Orca's mobile app and remote servers already do a version of this per runtime. The gap is the single list across nodes, fed by the registry. The Android app shows that list. Do not port t3code.

Worktrunk's worktree CLI is already Orca's worktree commands. Parallel terminals stay the pane and tab model.

## Android companion

The app in `mobile/` is the companion. It already pairs, lists worktrees and agents, shows transcripts, takes replies and dictation, and raises approvals. After the spine exists on the control plane, the app gains, in this order:

1. Nodes and whether they are reachable
2. Capability search
3. Memory search, including `studies`
4. Handoff approvals and notifications

It talks to the control plane over the existing paired socket. It does not keep a second copy of memory. Protocol changes follow `mobile/README.md`: new RPC methods are additive and do not bump the protocol; breaking changes do.

Phone-Senses is not a model for this app. The companion does not read SMS, payments, or notification contents from other apps.

## Layers after the spine

These are consumers of the registry and the memory store. They are not separate products.

| Layer                 | Uses                                                                                                                                                             | Inspiration, not a dependency                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Prompt cards          | memory namespace or a sibling store of instructions the owner wrote                                                                                              | prompts.chat card shape only                                |
| Route policy          | capability query plus a default the owner wrote                                                                                                                  | OmniRoute, SmarterRouter, llm-gateway. No key-storing proxy |
| Scoped scans          | `gitleaks` and `semgrep` inside an opened workspace; `nuclei`, `amass`, `prowler`, and a Wazuh-style check only against an allowlisted target after confirmation | shell out, do not vendor                                    |
| Workflow runs         | handoffs and memory writes as steps, with a run log                                                                                                              | XState state names, Kestra's YAML shape                     |
| University study desk | `studies` namespace, course tags, the same brief injector                                                                                                        | DocsGPT, AnythingLLM, Memos, SAG-Wiki                       |

`nuclei`, `amass`, `prowler`, and a Wazuh-style check are optional capabilities the owner asked for. The platform shells out to the binary when it is on PATH. A run is refused unless the target is on an allowlist the owner registered and that invocation was confirmed. There is no default target and no scan of the public internet. Autonomous pentest frameworks that pick their own targets are not capabilities the platform launches.

## Rules for code in this fork

- One feature, one branch, one pull request against `main`, in the order in [ROADMAP.md](./ROADMAP.md).
- A review written against the diff is posted on the pull request before merge. Fix what it finds.
- Tests call real code. A registry probe that does not find a binary reports it missing. A memory search that finds nothing returns nothing.
- UI changes ship with a screenshot or recording of the real surface, using seeded data.
- Licenses: permissive code may be adapted with a row in [research/ATTRIBUTION.md](./research/ATTRIBUTION.md). AGPL, Elastic, BSL, fair-code, and missing licenses stay ideas. No upstream tree is vendored.
- Paths are cross-platform. A folder workspace is valid; a git worktree is not required. Remote nodes and the local node use the same records.
