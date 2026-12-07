# Inspiration catalog

Snapshot date: 2026-12-07. Each entry is one repository from the owner's list (157 after deduplication).
Descriptions and SPDX ids come from the GitHub repository API. Where SPDX is `NOASSERTION` or missing, the license file was fetched and summarized. Star counts are a point-in-time hint of adoption, not a quality score.
Full source trees were not copied. Decisions say whether a later pull request may extend Orca, shell out to a tool the user installed, borrow an idea, or leave the project alone.

Approaches:

- **Already in Orca.** The capability exists. Do not build a second copy.
- **Extend Orca.** A later pull request adds a small Orca-owned feature. No upstream code is imported unless that pull request says so and the license allows it.
- **Optional external tool.** Shell out only when the binary is on `PATH` and the target is the user's workspace or an allowlist they wrote. Missing tools fail honestly.
- **Idea only.** The design is useful. The license, size, or overlap means we do not copy code.
- **Do not integrate.** Out of scope, unsafe to wrap, or no usable license.

## Platform baseline

### orca-aiagent/orca-desktop

- **What:** orca orchestrates parallel coding agents like Claude Code, Codex, and Grok across isolated Git worktrees with WebGL terminals, diff annotations, and remote mobile control.
- **License:** MIT. Stars: 1.
- **Worth taking:** Unrelated one-star repository with a similar pitch. Not upstream. Do not copy.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/orca-aiagent/orca-desktop

### stablyai/orca

- **What:** Orca lets you run a fleet of bots with your own subscription (e.g. Claude Code, Grok, Agy, Codex). Available on desktop, mobile and remote runtime.
- **License:** MIT. Stars: 162399.
- **Worth taking:** This product. Desktop, CLI, bots, orchestration, remote hosts, and the mobile companion already exist. Build on those seams.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/stablyai/orca

## Parallel orchestration, workspaces, and fleets

### herdrdev/herdr

- **What:** the runtime your coding agents live on
- **License:** Apache-2.0. Stars: 54617.
- **Worth taking:** Keep sessions and terminals alive and multiplexed while the UI comes and goes. Orca's daemon, PTY host, and worktrees stay the runtime. The control plane adopts herdr's session continuity: many live sessions, switch without killing them, survive the client disconnecting. Do not import herdr.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/herdrdev/herdr

### kortix-ai/CompanyOS

- **What:** Kortix CompanyOS – the open-source operating system for the AI-native company. Connect every data source, orchestrate agents, and keep their skills, memory and connectors in one git repo you own. Any model, in our cloud or yours.
- **License:** NOASSERTION. Stars: 20867.
- **License note:** GitHub reports NOASSERTION. The LICENSE file is Elastic License 2.0.
- **Worth taking:** Company OS connecting data, agents, skills, and memory. Elastic License 2.0: ideas only, no code. Orca bots plus a local knowledge store cover the same story.
- **Integration:** Idea only.
- **Upstream:** https://github.com/kortix-ai/CompanyOS

### max-sixty/worktrunk

- **What:** Worktrunk is a CLI for Git worktree management, designed for parallel AI agent workflows
- **License:** Apache-2.0. Stars: 12965.
- **Worth taking:** Git worktree CLI for parallel agents. Orca worktree commands already create, list, and remove worktrees. Borrow any missing CLI flag only after a concrete gap, in its own PR.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/max-sixty/worktrunk

### mdiri-ai/SoduWork

- **What:** The AI-native engine for teams and their agents. Multi-harness, multi-agent, self-hosted.
- **License:** MIT. Stars: 10261.
- **Worth taking:** Self-hosted multi-harness team engine. MIT. The useful piece is one status surface over many harnesses, which Orca's agent list already is. Do not embed their server.
- **Integration:** Idea only.
- **Upstream:** https://github.com/mdiri-ai/SoduWork

### OrchestratorInc/agent-orchestrator

- **What:** Plan, run and supervise fleets of agents from task to merged PR. Desktop (macOS, Windows, Linux) + iPhone & Android apps.  Supports Claude Code, Codex & 35+ coding agents.
- **License:** Apache-2.0. Stars: 15549.
- **Worth taking:** Desktop plus phone, many coding agents, task to PR. Same product shape as Orca. Keep our orchestration. Note their CI-failure loop as something Orca's check comments already feed to agents.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/OrchestratorInc/agent-orchestrator

### outsourc-e/hermes-workspace

- **What:** Native web workspace for Hermes Agent — chat, terminal, memory, skills, inspector. Free and MIT. From the maker of Aurora: https://getaurora.app
- **License:** MIT. Stars: 6873.
- **Worth taking:** Desktop and phone control of many coding agents. That is Orca's current product, including the mobile app. Do not import Aurora/Hermes Workspace.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/outsourc-e/hermes-workspace

### paperclipai/paperclip

- **What:** The open-source app everyone uses to manage agents at work
- **License:** MIT. Stars: 120148.
- **Worth taking:** Org chart for agents at work: roles, goals, and who is blocked. Orca bots already have identity and "needs you". Take the org-chart metaphor for a later fleet view, not a second app.
- **Integration:** Idea only.
- **Upstream:** https://github.com/paperclipai/paperclip

### preset-io/agor

- **What:** Multiplayer AI: Bring your team and agents together
- **License:** NOASSERTION. Stars: 1502.
- **License note:** GitHub reports NOASSERTION. LICENSE is Business Source License 1.1.
- **Worth taking:** Multiplayer boards for people and agents. Business Source License 1.1: ideas only. Orca project groups are the shared surface. No code.
- **Integration:** Idea only.
- **Upstream:** https://github.com/preset-io/agor

### prometeucorp/prometeu

- **What:** Free, open-source desktop app to run Claude Code, Codex, Cursor CLI and Antigravity agents in parallel with git worktrees and diff review.
- **License:** MIT. Stars: 66.
- **Worth taking:** MIT desktop for parallel Claude/Codex/Cursor with worktrees and diffs. Orca already ships that. No merge.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/prometeucorp/prometeu

### traycerai/traycer

- **What:** Traycer: Nerve Center for Agentic Coding
- **License:** MIT. Stars: 1885.
- **Worth taking:** MIT desktop for planning agent work. Orca review and orchestration cover the job. Take "plan before spawning workers", already in the orchestration skill.
- **Integration:** Idea only.
- **Upstream:** https://github.com/traycerai/traycer

### Z4YT0N/OpenGrokBot

- **What:** Open-source Grok Bot alternative: your own AI company in a group chat. Employees with personas that talk to you and to each other, on Claude / ChatGPT (Codex) / Gemini subscriptions or any API (Kimi, OpenRouter, Ollama). Free, local, MIT.
- **License:** MIT. Stars: 34.
- **Worth taking:** MIT group chat of persona employees on the user's own subscriptions. Orca bots already have SOUL.md personas. Do not embed a second chat company.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Z4YT0N/OpenGrokBot

### zeenie-ai/OpenCompany

- **What:** Self-improving AI Employees for everyone
- **License:** MIT. Stars: 1125.
- **Worth taking:** MIT "AI employees". Marketing-heavy. The durable idea is a named bot with a job description, which Orca bots already have (SOUL.md).
- **Integration:** Idea only.
- **Upstream:** https://github.com/zeenie-ai/OpenCompany

## Agent harness and multi-agent graphs

### Agent-Field/agentfield

- **What:** Build, run and scale AI agents like API and microservices
- **License:** Apache-2.0. Stars: 2692.
- **Worth taking:** Agents served like HTTP APIs, with a human approval wait. Apache-2.0. Orca orchestration gates already pause for a person. Keep that pattern; do not add a second worker framework.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Agent-Field/agentfield

### cobusgreyling/loop-engineering

- **What:** Practical patterns, starters & CLI tools for loop engineering with AI coding agents. Design systems that prompt and orchestrate agents (inspired by Addy Osmani and Boris Cherny). Includes loop-audit, loop-init, loop-cost.
- **License:** MIT. Stars: 11885.
- **Worth taking:** MIT patterns for loops that prompt agents: stop conditions, evals, budgets. Document these as the harness rules our workflow runner and orchestration should follow. Do not copy their CLI.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/cobusgreyling/loop-engineering

### daveshap/OpenAI_Agent_Swarm

- **What:** HAAS = Hierarchical Autonomous Agent Swarm - "Resistance is futile!"
- **License:** MIT. Stars: 3092.
- **Worth taking:** MIT hierarchical swarm notes. Historical. Orca's coordinator and workers are the implementation. Do not import the old swarm scripts.
- **Integration:** Idea only.
- **Upstream:** https://github.com/daveshap/OpenAI_Agent_Swarm

### deepseek-ai/deepseek-harness

- **What:** DeepSeek Harness: Everything is a Plugin.
- **License:** MIT. Stars: 291848.
- **Worth taking:** Supported agent. "Everything is a plugin" matches Orca plugins. Keep launching dsh. Do not fork the harness.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/deepseek-ai/deepseek-harness

### elizaOS/eliza

- **What:** Open source agentic operating system
- **License:** MIT. Stars: 19958.
- **Worth taking:** Agent OS specification (kernel, host, plugins). MIT. Take "agents are plugins with a procedure", which matches DeepSeek Harness and Orca's plugin host. Do not import Eliza.
- **Integration:** Idea only.
- **Upstream:** https://github.com/elizaOS/eliza

### google-gemini/gemini-cli

- **What:** An open-source AI agent that brings the power of Gemini directly into your terminal.
- **License:** Apache-2.0. Stars: 109734.
- **Worth taking:** Terminal agent. Orca runs any CLI agent, including Gemini CLI. No special fork.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/google-gemini/gemini-cli

### langchain-ai/langchain

- **What:** The agent engineering platform.
- **License:** MIT. Stars: 150468.
- **Worth taking:** MIT agent framework. Too large to vendor. If a graph runner needs a library later, prefer a few hundred lines of our own loop over importing LangChain.
- **Integration:** Idea only.
- **Upstream:** https://github.com/langchain-ai/langchain

### langchain-ai/langgraph

- **What:** Build resilient agents.
- **License:** MIT. Stars: 45949.
- **Worth taking:** MIT resilient agent graphs. Orca orchestration is the graph (coordinator, workers, gates). Borrow checkpoint vocabulary in docs. Do not import LangGraph.
- **Integration:** Idea only.
- **Upstream:** https://github.com/langchain-ai/langgraph

### microsoft/agent-framework

- **What:** A framework for building, orchestrating and deploying AI agents and multi-agent workflows with support for Python and .NET.
- **License:** MIT. Stars: 201.
- **Worth taking:** MIT multi-agent framework. Read for graph and handoff patterns. Do not take a dependency in phase 1; Orca's orchestration workers already hand off work.
- **Integration:** Idea only.
- **Upstream:** https://github.com/microsoft/agent-framework

### n8n-io/nod

- **What:** Open source personal agent with its own computer. It chases invoices, preps your calls and cancels trials on real websites, and asks before it acts. Runs on your machine with the model you choose. By n8n.
- **License:** Apache-2.0. Stars: 7058.
- **Worth taking:** Apache-2.0 personal agent with its own computer that asks before it acts. Orca gates and computer use already match that. Do not embed Nod.
- **Integration:** Idea only.
- **Upstream:** https://github.com/n8n-io/nod

### nousresearch/hermes-agent

- **What:** The agent that grows with you
- **License:** MIT. Stars: 268918.
- **Worth taking:** Supported CLI agent in Orca. Keep launching it. Do not reimplement Hermes.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/NousResearch/hermes-agent

### plandex-ai/plandex

- **What:** Open source AI coding agent. Designed for large projects and real world tasks.
- **License:** MIT. Stars: 15935.
- **Worth taking:** Long-running coding agent for large repos. Orca already hosts CLI agents. Take the "plan file in the repo" habit, not the agent binary.
- **Integration:** Idea only.
- **Upstream:** https://github.com/plandex-ai/plandex

### ruvnet/ruflo

- **What:** 🌊 The original agent harness. Deploy intelligent multi-player swarms, coordinate autonomous workflows, and build conversational AI systems. Features adaptive memory, self-learning intelligence, federation, vector RAG integration, and native Claude Code / Codex / Hermes and many more Integrated
- **License:** MIT. Stars: 83063.
- **Worth taking:** MIT swarm harness. Orca orchestration is the swarm. Take "roles in one run" only as documentation of existing coordinator and worker roles.
- **Integration:** Idea only.
- **Upstream:** https://github.com/ruvnet/ruflo

### victordibia/designing-multiagent-systems

- **What:** Building LLM-Enabled Multi Agent Applications from Scratch
- **License:** Apache-2.0. Stars: 1401.
- **Worth taking:** Book-style Apache-2.0 material on multi-agent apps. Use as design reading for the harness notes. Do not vendor examples into runtime.
- **Integration:** Idea only.
- **Upstream:** https://github.com/victordibia/designing-multiagent-systems

## Memory and knowledge

### arc53/DocsGPT

- **What:** Private AI platform for agents, assistants and enterprise search. Built-in Agent Builder, Deep research, Document analysis, Multi-model support, and API connectivity for agents.
- **License:** MIT. Stars: 18403.
- **Worth taking:** Private agents grounded in your docs, MIT. The studies namespace in shared memory follows this: local documents in, cited snippets out. Reimplement search; do not vendor DocsGPT.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/arc53/DocsGPT

### Danialsamadi/synapse

- **What:** Synapse is a local-first personal memory operating system designed for AI agents. It provides durable, typed, and highly reliable long-term memory using only local SQLite — giving agents the ability to remember, update, and reason over facts across sessions with full user control.
- **License:** GPL-3.0. Stars: 66.
- **Worth taking:** Local-first agent memory OS, GPL-3.0. Ideas only (plain local files, no cloud required). No GPL code in the app.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Danialsamadi/synapse

### deepset-ai/haystack

- **What:** Open-source AI orchestration framework for building context-engineered, production-ready LLM applications. Design modular pipelines and agent workflows with explicit control over retrieval, routing, memory, and generation. Built for scalable agents, RAG, multimodal applications, semantic search, and conversational systems.
- **License:** Apache-2.0. Stars: 27178.
- **Worth taking:** Apache-2.0 pipelines for retrieval. Read the pipeline split (index vs query). Implement indexing as "split Markdown, remember offsets", not as a Haystack dependency.
- **Integration:** Idea only.
- **Upstream:** https://github.com/deepset-ai/haystack

### docmd-io/docmd

- **What:** Documentation compiler for humans and machines. One Markdown source to website, search, AI context, and knowledge formats together.
- **License:** MIT. Stars: 2580.
- **Worth taking:** One Markdown source compiled for humans and agents. Matches Orca's bot memory and docs. Use when we write knowledge files as plain Markdown.
- **Integration:** Idea only.
- **Upstream:** https://github.com/docmd-io/docmd

### eiondb/eion

- **What:** Shared Memory Storage for Multi-Agent Systems
- **License:** AGPL-3.0. Stars: 160.
- **Worth taking:** Shared memory for multi-agent systems, AGPL-3.0. The idea (agents read and write one memory) matches bot MEMORY.md. Do not copy the store.
- **Integration:** Idea only.
- **Upstream:** https://github.com/eiondb/eion

### infiniflow/ragflow

- **What:** RAGFlow is an agent-native database: a Retrieval-Augmented Generation (RAG) engine that grew into context infrastructure.
- **License:** Apache-2.0. Stars: 95271.
- **Worth taking:** RAG engine, Apache-2.0, large. Take "chunk, retrieve, cite". Do not run RAGFlow inside the Electron app.
- **Integration:** Idea only.
- **Upstream:** https://github.com/infiniflow/ragflow

### khoj-ai/khoj

- **What:** Your AI second brain. Self-hostable. Get answers from the web or your docs. Build custom agents, schedule automations, do deep research. Turn any online or local LLM into your personal, autonomous AI (gpt, claude, gemini, llama, qwen, mistral). Get started - free.
- **License:** AGPL-3.0. Stars: 38378.
- **Worth taking:** Self-hosted second brain, AGPL-3.0. Ideas: docs plus web, custom agents, scheduled research. Orca automations plus the local knowledge store cover this. No code.
- **Integration:** Idea only.
- **Upstream:** https://github.com/khoj-ai/khoj

### milvus-io/milvus

- **What:** Milvus is a high-performance, cloud-native vector database built for scalable vector ANN search
- **License:** Apache-2.0. Stars: 46825.
- **Worth taking:** Vector database, Apache-2.0. Shared-memory search starts lexical and in-process. Milvus is an optional later index if a corpus outgrows files. Do not require it.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/milvus-io/milvus

### Mintplex-Labs/anything-llm

- **What:** Stop renting your intelligence. Own it with AnythingLLM. Everything you need for a powerful local-first agent experience
- **License:** MIT. Stars: 68982.
- **Worth taking:** Local-first chat over your documents, MIT. Same target as the studies namespace. Reimplement a small index. Do not vendor the desktop app.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/Mintplex-Labs/anything-llm

### siyuan-note/siyuan

- **What:** An open-source, privacy-first, self-hosted knowledge workspace where humans and AI agents work together 开源、隐私优先、自托管的知识工作空间，让人与智能体在此协作
- **License:** AGPL-3.0. Stars: 47579.
- **Worth taking:** Privacy-first knowledge workspace, AGPL-3.0. Block references and bidirectional links are ideas for later. Shared memory is files and search. No code.
- **Integration:** Idea only.
- **Upstream:** https://github.com/siyuan-note/siyuan

### thedotmack/claude-mem

- **What:** Persistent Context Across Sessions for Every Agent –  Captures everything your agent does during sessions, compresses it with AI, and injects relevant context back into future sessions. Works with Claude Code, OpenClaw, Codex, Gemini, Hermes, Copilot, OpenCode + More
- **License:** Apache-2.0. Stars: 122101.
- **Worth taking:** Apache-2.0 pattern for always-on memory: every session writes observations and the next session, of any agent, receives a relevant brief. The control plane owns that store across machines. Do not copy claude-mem's hooks or its cloud sync.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/thedotmack/claude-mem

### usememos/memos

- **What:** Memos is an open-source, self-hosted note-taking app that brings your everyday thoughts together in a personal timeline. Your data stays yours, and you choose what to keep private or share.
- **License:** MIT. Stars: 64934.
- **Worth taking:** MIT short notes on a timeline. Study notes are dated records with tags. Do not run a Memos server.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/usememos/memos

### Zleap-AI/SAG-Wiki

- **What:** A lightweight knowledge base for people and agents, with ultra fast indexing and most precise retrieval.
- **License:** MIT. Stars: 1799.
- **Worth taking:** MIT lightweight wiki with fast indexing and precise retrieval. Closest spirit to the studies namespace. Reimplement file-backed search with citations. Do not copy their index format without a follow-up review of the code and license headers.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/Zleap-AI/SAG-Wiki

## Skills and prompts

### f/prompts.chat

- **What:** f.k.a. Awesome ChatGPT Prompts. Share, discover, and collect prompts from the community. Free and open source — self-host for your organization with complete privacy.
- **License:** NOASSERTION. Stars: 179412.
- **License note:** GitHub reports NOASSERTION. The LICENSE file is a dual license. Site source is not a grant to redistribute every community prompt.
- **Worth taking:** Community prompt library. Dual license: site code is not a blanket grant over every prompt. Do not import the corpus. Copy the card shape (title, tags, body, attribution) for a local library of prompts the user writes.
- **Integration:** Idea only.
- **Upstream:** https://github.com/f/prompts.chat

### scenario-labs/skills

- **What:** Get production-ready images, video, audio, and 3D from any AI agent: skills that pick the right model, price before spending, and keep characters and brands consistent through the Scenario MCP, plus expert teams that drive Blender, Maya, ZBrush, Unreal, and Unity.
- **License:** MIT. Stars: 4882.
- **Worth taking:** Hosted media-generation skills (image, video, audio, 3D) with price checks. Link as an optional skill pack the user installs. Do not vendor Scenario's hosted workflows.
- **Integration:** Idea only.
- **Upstream:** https://github.com/scenario-labs/skills

### titanwings/distilly

- **What:** Distilly — Distill how they think into reusable Skills for any Agent or Bot. Formerly Colleague Skill（原同事 Skill）.
- **License:** MIT. Stars: 27057.
- **Worth taking:** MIT distillation of how someone works into a reusable skill. Later, offer a user-confirmed draft SKILL.md from a session. Never write a skill from private text without an explicit save.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/titanwings/distilly

### travisvn/awesome-claude-skills

- **What:** A curated list of awesome Claude Skills, resources, and tools for customizing Claude AI workflows — particularly Claude Code
- **License:** NOASSERTION. Stars: 16028.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Curated skill list, no license file. Do not copy skill text. Users install skills they choose. Our prompt library stores only user-authored cards.
- **Integration:** Idea only.
- **Upstream:** https://github.com/travisvn/awesome-claude-skills

## Model routing, cost, and observability

### Arize-ai/phoenix

- **What:** AI Observability & Evaluation
- **License:** NOASSERTION. Stars: 12571.
- **License note:** GitHub reports NOASSERTION. LICENSE is Elastic License 2.0.
- **Worth taking:** Traces and evals. Elastic License 2.0: do not vendor. A local cost ledger is the observability we will own. Users who want Phoenix can run it beside Orca.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Arize-ai/phoenix

### cheaper-inference/OmniRoute

- **What:** ~11.8B free tokens a month. 423 providers, 66 with free access. 284 free models. One OpenAI-compatible endpoint. Smart routing, quota-aware fallback, caching, token compression, encrypted keys. Free and open source (MIT). Works with Claude Code, Codex, Cursor, Cline and Copilot.
- **License:** MIT. Stars: 92742.
- **Worth taking:** One OpenAI-compatible endpoint, failover, quota tracking, MIT. Phase 3 records cost and a preferred route. It does not proxy keys or advertise free-token harvesting.
- **Integration:** Idea only.
- **Upstream:** https://github.com/cheaper-inference/OmniRoute

### mnfst/llm-gateway

- **What:** Open Source LLM Gateway 🦚
- **License:** MIT. Stars: 7679.
- **Worth taking:** MIT gateway in front of model providers. Same decision as OmniRoute: own a policy file and a ledger; do not store API keys in a new proxy.
- **Integration:** Idea only.
- **Upstream:** https://github.com/mnfst/llm-gateway

### OnlyTerp/opengrok

- **What:** Run any model in Grok Bot — one-command setup, model picker UI, evidence-based provider wire maps, and an update-proof doctor. Not farming you, arming you.
- **License:** MIT. Stars: 518.
- **Worth taking:** MIT one-command Grok Bot setup with a model picker and a doctor. Orca already selects among installed agents. Do not add another bot installer.
- **Integration:** Idea only.
- **Upstream:** https://github.com/OnlyTerp/opengrok

### peva3/SmarterRouter

- **What:** SmarterRouter: An intelligent LLM gateway and VRAM-aware router for Ollama, llama.cpp, and OpenAI. Features semantic caching, model profiling, and automatic failover for local AI labs.
- **License:** MIT. Stars: 165.
- **Worth taking:** Local router: profile models, semantic cache, failover. Take the policy idea (task class to model hint, quota awareness). Do not stand up a proxy that stores provider keys in v1. MIT, small project; reimplement the ledger rather than depend on it.
- **Integration:** Idea only.
- **Upstream:** https://github.com/peva3/SmarterRouter

## Workflow automation

### apache/airflow

- **What:** Apache Airflow - A platform to programmatically author, schedule, and monitor workflows
- **License:** Apache-2.0. Stars: 47857.
- **Worth taking:** Apache-2.0 DAG scheduler. Take DAG id, run id, and task state names for our run log. Do not embed Airflow.
- **Integration:** Idea only.
- **Upstream:** https://github.com/apache/airflow

### cloudbees/pipeline-editor-plugin

- **What:** Proof of Concept plugin for visual workflow editing
- **License:** NOASSERTION. Stars: 18.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Jenkins visual editor proof of concept, no license file. Skip.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/cloudbees/pipeline-editor-plugin

### firecrawl/open-agent-builder

- **What:** 🔥 Visual workflow builder for AI agents powered by Firecrawl - drag-and-drop web scraping pipelines with real-time execution
- **License:** NOASSERTION. Stars: 2673.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Visual scrape pipelines. No license file found. Ideas only. Orca browser commands cover scripted page steps.
- **Integration:** Idea only.
- **Upstream:** https://github.com/firecrawl/open-agent-builder

### FlowiseAI/Flowise

- **What:** Build AI Agents, Visually
- **License:** NOASSERTION. Stars: 55607.
- **License note:** GitHub reports NOASSERTION. LICENSE.md splits portions of the tree; treat the repo as non-permissive for copying.
- **Worth taking:** Visual agent builder. License splits server code from the rest; treat as ideas only. Orca should not grow a second node canvas in phase 1.
- **Integration:** Idea only.
- **Upstream:** https://github.com/FlowiseAI/Flowise

### FocuZHe/claude-workflow-studio

- **What:** Web-based visual platform to orchestrate multi-agent Claude Code workflows. Create agents, chain them into pipelines, watch them collaborate in real time.
- **License:** MIT. Stars: 70.
- **Worth taking:** Web canvas that chains Claude agents. MIT but Claude-specific and small. Orca orchestration already chains workers. Do not add a web studio.
- **Integration:** Idea only.
- **Upstream:** https://github.com/FocuZHe/claude-workflow-studio

### github/gh-aw

- **What:** GitHub Agentic Workflows
- **License:** MIT. Stars: 5803.
- **Worth taking:** GitHub Actions plus an agent plus safety locks. Orca automations and bots already fire on schedules, PR events, and webhooks. Read their safety notes; do not replace automations.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/github/gh-aw

### google/visualblocks

- **What:** Visual Blocks for ML is a Google visual programming framework that lets you create ML pipelines in a no-code graph editor. You – and your users – can quickly prototype workflows by connecting drag-and-drop ML components, including models, user inputs, processors, and visualizations.
- **License:** Apache-2.0. Stars: 1371.
- **Worth taking:** No-code graph editor for ML pipelines. Apache-2.0. Reinforces "a graph can be data". A visual editor is later; phase 1 workflows are YAML.
- **Integration:** Idea only.
- **Upstream:** https://github.com/google/visualblocks

### kestra-io/kestra

- **What:** Orchestrate everything, everywhere. The open-source control plane for workflows across data, infrastructure, business processes and AI agents. Declarative YAML, event-driven, any language, Git-versioned, scalable to millions of executions.
- **License:** Apache-2.0. Stars: 30475.
- **Worth taking:** Declarative YAML control plane for workflows. Apache-2.0. Copy the shape (id, steps, retries, run log), reimplement a tiny runner, do not embed Kestra.
- **Integration:** Idea only.
- **Upstream:** https://github.com/kestra-io/kestra

### langflow-ai/langflow

- **What:** Langflow is a powerful tool for building and deploying AI-powered agents and workflows.
- **License:** MIT. Stars: 157138.
- **Worth taking:** MIT visual agent builder. Same decision as Flowise: do not embed a canvas. Users who want Langflow run it elsewhere and call Orca via CLI.
- **Integration:** Idea only.
- **Upstream:** https://github.com/langflow-ai/langflow

### langgenius/dify

- **What:** Build Agentic workflows, RAG pipelines, with rich AI model and tool support on one collaborative workspace. Deploy on cloud, VPC, or self-hosted, so teams move from prototype to production without rebuilding the stack.
- **License:** NOASSERTION. Stars: 162568.
- **License note:** GitHub reports NOASSERTION. LICENSE is a modified Apache-2.0 with extra conditions.
- **Worth taking:** Agent workflows and RAG. Modified Apache license with extra conditions. Ideas only (workspace + retrieval + flows). Do not copy.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/langgenius/dify

### lingjiuu/hermes-dynamic-workflows

- **What:** Dynamic Workflows for hermes
- **License:** MIT. Stars: 125.
- **Worth taking:** Dynamic workflows aimed at Hermes. Ideas for step graphs only. Orca automations remain the scheduler.
- **Integration:** Idea only.
- **Upstream:** https://github.com/lingjiuu/hermes-dynamic-workflows

### n8n-io/n8n

- **What:** Fair-code workflow automation platform with native AI capabilities. Combine visual building with custom code, self-host or cloud, 400+ integrations.
- **License:** NOASSERTION. Stars: 213371.
- **License note:** GitHub reports NOASSERTION. Sustainable Use / fair-code on the main branch. .ee files are separate. Do not copy.
- **Worth taking:** Visual automation, fair-code (Sustainable Use on main, .ee files separate). Ideas only: triggers, steps, credentials stay in the user's n8n. Orca keeps automations. No code, no default call into n8n cloud.
- **Integration:** Idea only.
- **Upstream:** https://github.com/n8n-io/n8n

### Netflix/conductor

- **What:** Conductor is a microservices orchestration engine.
- **License:** Apache-2.0. Stars: 12749.
- **Worth taking:** Workflow orchestration service. Apache-2.0. Take task states (in progress, failed, timed out) and a run history. Do not run Conductor.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Netflix/conductor

### pixlcore/xyops

- **What:** The next generation of Cronicle: open-source job scheduling, visual workflows, server monitoring, alerting, and incident response.
- **License:** BSD-3-Clause. Stars: 6372.
- **Worth taking:** Visual jobs, monitoring, and incident response (Cronicle successor, BSD-3-Clause). Orca automations already schedule work. Take run history and alerting ideas only.
- **Integration:** Idea only.
- **Upstream:** https://github.com/pixlcore/xyops

### SeeRay11/OpenFlow

- **What:** OpenFlow — a visual builder for multi-agent AI workflows, built on the opencode engine
- **License:** MIT. Stars: 190.
- **Worth taking:** MIT visual builder on OpenCode. Another canvas. YAML first; a canvas only after the runner is real.
- **Integration:** Idea only.
- **Upstream:** https://github.com/SeeRay11/OpenFlow

### statelyai/xstate

- **What:** State machines, statecharts, and actors for complex logic
- **License:** MIT. Stars: 30617.
- **Worth taking:** MIT statecharts. The workflow runner should use explicit states (pending, running, succeeded, failed, cancelled) and persist them. Prefer a small machine over importing XState unless a later PR needs actors.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/statelyai/xstate

### triggerdotdev/trigger.dev

- **What:** Trigger.dev – build and deploy durable AI agents and workflows
- **License:** Apache-2.0. Stars: 16910.
- **Worth taking:** Durable TypeScript jobs with retries. Apache-2.0. Take durable run records and retries for the small workflow runner. Do not depend on their cloud.
- **Integration:** Idea only.
- **Upstream:** https://github.com/triggerdotdev/trigger.dev

### vercel/workflow

- **What:** Workflow SDK: Build durable, reliable, and observable apps and AI Agents in TypeScript
- **License:** Apache-2.0. Stars: 2557.
- **Worth taking:** Apache-2.0 durable workflow SDK. Take "a step result is saved before the next step". Do not depend on Vercel to run Orca workflows.
- **Integration:** Idea only.
- **Upstream:** https://github.com/vercel/workflow

## Browser automation and research

### browser-use/browser-use

- **What:** Browser Use: open source browser agent infrastructure
- **License:** MIT. Stars: 122959.
- **Worth taking:** Browser agent infrastructure. Orca's browser CLI and computer use already drive pages. Optional: document browser-use as an external agent the user can launch in a terminal. Do not vendor.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/browser-use/browser-use

### citrolabs/ego-lite

- **What:** The fastest browser for AI agents to run browser automation, built for sharing your logged-in browser state with your AI agents, like Codex or Claude Code, without disturbing you. Zero cost, zero config.
- **License:** MIT. Stars: 26641.
- **Worth taking:** MIT agent browser that reuses a logged-in profile. Orca already has a browser. Do not import a tool whose point is sharing live login cookies with agents.
- **Integration:** Idea only.
- **Upstream:** https://github.com/citrolabs/ego-lite

### D4Vinci/Scrapling

- **What:** 🕷️ The BEST Web Scraping framework that handles everything from a single request to a full-scale crawl! Don't be shy, join here: https://discord.gg/EMgGbDceNQ and follow here for daily tips and tricks: https://x.com/Scrapling_dev
- **License:** BSD-3-Clause. Stars: 108393.
- **Worth taking:** BSD-3-Clause scraping framework. Orca browser is the supported scraper. Do not add a second fetch stack in phase 1. A skill may mention Scrapling for users who install it.
- **Integration:** Idea only.
- **Upstream:** https://github.com/D4Vinci/Scrapling

### figranium/browsers

- **What:** Stack blocks visually to build complex browser workflows and execute them via API
- **License:** GPL-3.0. Stars: 798.
- **Worth taking:** Visual browser workflows, GPL-3.0. Orca browser commands stay the API. No GPL blocks.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/figranium/browsers

### firecrawl/firecrawl

- **What:** Firecrawl is the knowledge infrastructure to make your agents smarter. It connects your agents to the web, and to Alexandria, our library of everything else.
- **License:** AGPL-3.0. Stars: 217840.
- **Worth taking:** Web knowledge API, AGPL-3.0. Do not vendor. A later skill may call the user's own Firecrawl key. Default research path is Orca's browser.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/firecrawl/firecrawl

### microsoft/playwright

- **What:** Playwright is a framework for Web Testing and Automation. It allows testing Chromium, Firefox and WebKit with a single API.
- **License:** Apache-2.0. Stars: 102005.
- **Worth taking:** Apache-2.0 browser automation. Orca's tests and browser tools already use Playwright. Keep that. Do not add a second driver.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/microsoft/playwright

### ombralabs/ombra

- **What:** Official Ombra SDKs — stealth browser automation for Python, Node.js, .NET, Java, Go, PHP, Ruby and Rust.
- **License:** Apache-2.0. Stars: 280.
- **Worth taking:** Stealth browser SDKs. Apache-2.0. Do not add stealth or anti-bot evasion. Orca's browser is for the user's own pages and normal automation.
- **Integration:** Idea only.
- **Upstream:** https://github.com/ombralabs/ombra

### vgalin/html2image

- **What:** A package acting as a wrapper around the headless mode of existing web browsers to generate images from URLs and from HTML+CSS strings or files.
- **License:** MIT. Stars: 454.
- **Worth taking:** MIT wrapper that screenshots HTML via a headless browser. Orca already screenshots pages. No new dependency.
- **Integration:** Idea only.
- **Upstream:** https://github.com/vgalin/html2image

## Search and research

### ItzCrazyKns/Vane

- **What:** Vane is an AI-powered answering engine.
- **License:** MIT. Stars: 38435.
- **Worth taking:** MIT answering engine with citations. Citation habit belongs in the knowledge answer format. Do not vendor the app.
- **Integration:** Idea only.
- **Upstream:** https://github.com/ItzCrazyKns/Vane

### mvanhorn/last30days-skill

- **What:** The #1 agentic social search engine. AI agent skill that researches any topic across Reddit, X, YouTube, TikTok, HN, Polymarket & 15+ sources.
- **License:** MIT. Stars: 81750.
- **Worth taking:** Agent skill that searches recent social sources. Orca already has browser and web research. A skill may tell the agent to search; do not copy their source scrapers.
- **Integration:** Idea only.
- **Upstream:** https://github.com/mvanhorn/last30days-skill

### Yevanchen/Awesome-Perplexity-Alternative

- **What:** Awesome Perplexity Alternative open-source projects
- **License:** NOASSERTION. Stars: 23.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Unlicensed awesome-list of search UIs. Use only as a pointer list, copy nothing.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/Yevanchen/Awesome-Perplexity-Alternative

### zaidmukaddam/scira

- **What:** Scira (Formerly MiniPerplx) is a minimalistic AI-powered search engine that helps you find information on the internet and cites it too. Powered by Vercel AI SDK!
- **License:** AGPL-3.0. Stars: 11977.
- **Worth taking:** Search UI, AGPL-3.0. Citation idea only, already noted under Vane.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/zaidmukaddam/scira

### zi-yue-1129/DATAGEN

- **What:** DATAGEN: AI-driven multi-agent research assistant automating hypothesis generation, data analysis, and report writing.
- **License:** MIT. Stars: 1821.
- **Worth taking:** Multi-agent research that writes a hypothesis and a report. MIT. A knowledge note plus an agent prompt can do this without their pipeline.
- **Integration:** Idea only.
- **Upstream:** https://github.com/zi-yue-1129/DATAGEN

## Deploy, CI, and operations

### agenticsorg/devops

- **What:** A fully autonomous, AI-powered DevOps platform for managing cloud infrastructure across multiple providers, with AWS and GitHub integration, powered by OpenAI's Agents SDK.
- **License:** MIT. Stars: 240.
- **Worth taking:** MIT multi-cloud DevOps agent. Too broad and provider-specific. Document as an external agent the user may run in a workspace.
- **Integration:** Idea only.
- **Upstream:** https://github.com/agenticsorg/devops

### argoproj/argo-cd

- **What:** Declarative Continuous Deployment for Kubernetes
- **License:** Apache-2.0. Stars: 24765.
- **Worth taking:** Declarative Kubernetes deploy. Apache-2.0. Later optional "run argocd" job if the binary and a context the user named are present. Do not embed a cluster controller.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/argoproj/argo-cd

### arillso/action.playbook

- **What:** GitHub Action for running Ansible playbooks with Galaxy support and automated SSH key handling in CI/CD pipelines
- **License:** MIT. Stars: 38.
- **Worth taking:** GitHub Action wrapping Ansible. Unrelated to the core loop.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/arillso/action.playbook

### aws-samples/automated-devops-ai-toolkit

- **What:** The DevOps AI Assistant is a comprehensive end-to-end DevOps tool that automates various aspects of DevOps processes, from generating Dockerfiles to creating infrastructure as code and CICD templates.
- **License:** MIT-0. Stars: 22.
- **Worth taking:** MIT-0 samples that generate Dockerfiles and pipelines. Treat as examples an agent may read upstream. Do not vendor sample infra into Orca.
- **Integration:** Idea only.
- **Upstream:** https://github.com/aws-samples/automated-devops-ai-toolkit

### cloud-prakhar/github-actions-master-class

- **What:** Enterprise-grade GitHub Actions masterclass with real-world CI/CD pipelines, workflow automation, reusable actions, Docker, Terraform, and DevOps best practices.
- **License:** NOASSERTION. Stars: 6.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Tutorial repo, no license file. Do not copy workflows from it.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/cloud-prakhar/github-actions-master-class

### coollabsio/coolify

- **What:** An open-source, self-hostable PaaS alternative to Vercel, Heroku & Netlify that lets you easily deploy static sites, databases, full-stack applications and 360+ one-click services on your own servers.
- **License:** Apache-2.0. Stars: 67990.
- **Worth taking:** Self-hosted PaaS, Apache-2.0. Optional later "deploy with coolify" only if the user has a server configured. Do not embed Coolify.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/coollabsio/coolify

### delphix/automation-framework

- **What:** Easily automate Delphix Self Service actions in CI/CD Pipelines without being tied to any specific CI Software.
- **License:** Apache-2.0. Stars: 3.
- **Worth taking:** Delphix-specific automation, Apache-2.0. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/delphix/automation-framework

### imran31415/kube-coder

- **What:** helm chart for a isolated dev coding environment pod in kubernetes
- **License:** MIT. Stars: 450.
- **Worth taking:** Helm chart for an isolated coding pod. MIT. Orca per-workspace environments already isolate work. Read only if we document a Kubernetes environment provider.
- **Integration:** Idea only.
- **Upstream:** https://github.com/imran31415/kube-coder

### jenkinsci/jenkins

- **What:** Jenkins automation server
- **License:** MIT. Stars: 26856.
- **Worth taking:** Automation server, MIT. Do not embed Jenkins. A later link can open a job URL the user configured.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/jenkinsci/jenkins

### marwaniiwael18/DEVOPS-Project

- **What:** Just wrapped up my DevOps project and I'm thrilled to showcase the CI/CD pipeline in action! This project demonstrates the automation of deployment, testing, and monitoring for a Ski Station Management system using a complete DevOps toolchain.
- **License:** NOASSERTION. Stars: 7.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Showcase pipeline, no license file. Skip.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/marwaniiwael18/DEVOPS-Project

### NotHarshhaa/devops-incident-agent

- **What:** An open-source AI agent that automatically investigates DevOps incidents by analyzing metrics, logs, Kubernetes events, deployments, and CI/CD pipelines to identify root causes and recommend fixes.
- **License:** Apache-2.0. Stars: 8.
- **Worth taking:** Apache-2.0 incident investigator over metrics and pipelines. Idea for a later bot prompt. Do not vendor the agent.
- **Integration:** Idea only.
- **Upstream:** https://github.com/NotHarshhaa/devops-incident-agent

### ollieb89/ai-devops-actions

- **What:** The CI/CD layer for AI-native development — 5 GitHub Actions for PR quality, cost tracking, MCP testing, supply chain security, and agent skill validation
- **License:** NOASSERTION. Stars: 2.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Tiny unlicensed GitHub Actions set for PR quality and cost. Take the checklist (cost note on a PR, skill validation) as process, not as copied actions.
- **Integration:** Idea only.
- **Upstream:** https://github.com/ollieb89/ai-devops-actions

### Riteshatri/Terraform-Azure-modularInfrastructure-GitHubActionsCICD-multiEnvironment

- **What:** Production-ready Terraform + Azure Infrastructure as Code (IaC) with modular design, remote backend, and automated GitHub Actions CI/CD pipelines for Dev → QA → Test → UAT → Prod environments using OIDC authentication.
- **License:** MIT. Stars: 7.
- **Worth taking:** Personal Azure Terraform sample, MIT. Do not vendor infrastructure samples.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/Riteshatri/Terraform-Azure-modularInfrastructure-GitHubActionsCICD-multiEnvironment

### tektoncd/pipeline

- **What:** A cloud-native Pipeline resource.
- **License:** Apache-2.0. Stars: 9123.
- **Worth taking:** Kubernetes-native pipelines. Apache-2.0. Optional later status command if kubectl context is the user's. Do not embed Tekton.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/tektoncd/pipeline

### tracer-cloud/opensre

- **What:** The open-source agent for CI/CD reliability.
- **License:** Apache-2.0. Stars: 18292.
- **Worth taking:** Agent for CI reliability. Apache-2.0. Orca already sends failing checks to an agent. Take "explain the red check", which the product does, and leave their agent external.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Tracer-Cloud/opensre

### woodpecker-ci/woodpecker

- **What:** Woodpecker is a simple, yet powerful CI/CD engine with great extensibility.
- **License:** Apache-2.0. Stars: 8340.
- **Worth taking:** Simple CI engine. Apache-2.0. Optional later status link, not an embedded CI server. GitHub checks already flow back to agents.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/woodpecker-ci/woodpecker

## Security tooling

### 0x4m4/hexstrike-ai

- **What:** HexStrike AI MCP Agents is an advanced MCP server that lets AI agents (Claude, GPT, Copilot, etc.) autonomously run 150+ cybersecurity tools for automated pentesting, vulnerability discovery, bug bounty automation, and security research. Seamlessly bridge LLMs with real-world offensive security capabilities.
- **License:** MIT. Stars: 14247.
- **Worth taking:** MCP server that drives a large offensive toolset. Shipping a launcher would be an attack runner. Leave it outside the product.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/0x4m4/hexstrike-ai

### bunkerity/bunkerweb

- **What:** 🛡️ Open-source and cloud-native Web Application Firewall (WAF)
- **License:** AGPL-3.0. Stars: 11370.
- **Worth taking:** WAF, AGPL-3.0. Do not embed. Users who want a WAF deploy it outside Orca.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/bunkerity/bunkerweb

### caido/caido

- **What:** 🚀 Caido releases, wiki and roadmap
- **License:** NOASSERTION. Stars: 2769.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Proxy/security toolkit with no GitHub license file. Do not vendor. Not an Orca feature.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/caido/caido

### gitleaks/gitleaks

- **What:** Find secrets with Gitleaks 🔑
- **License:** MIT. Stars: 31620.
- **Worth taking:** Call the installed gitleaks binary to scan the current workspace for secrets. MIT, but the tool is feature-complete upstream; shell out, do not fork.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/gitleaks/gitleaks

### GreyDGL/PentestGPT

- **What:** Automated Penetration Testing Agentic Framework Powered by Large Language Models
- **License:** MIT. Stars: 16774.
- **Worth taking:** Autonomous pentest agent. Do not embed or wrap it. Owners run it themselves, outside Orca, on assets they are allowed to test.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/GreyDGL/PentestGPT

### owasp-amass/amass

- **What:** In-depth attack surface mapping and asset discovery
- **License:** NOASSERTION. Stars: 15604.
- **License note:** GitHub reports NOASSERTION. The LICENSE file text is Apache-2.0.
- **Worth taking:** Attack-surface mapping. Apache-2.0 text in LICENSE. Optional later, allowlisted domains only. Do not ship an unbounded discovery command.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/owasp-amass/amass

### projectdiscovery/nuclei

- **What:** Nuclei is a fast, customizable vulnerability scanner powered by the global security community and built on a simple YAML-based DSL, enabling collaboration to tackle trending vulnerabilities on the internet. It helps you find vulnerabilities in your applications, APIs, networks, DNS, and cloud configurations.
- **License:** MIT. Stars: 33614.
- **Worth taking:** YAML vulnerability templates. A later optional job may shell out only against an allowlist the user wrote. Not in the first security slice, and not vendored.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/projectdiscovery/nuclei

### prowler-cloud/prowler

- **What:** Prowler is the world’s most widely used open-source cloud security platform that automates security and compliance across any cloud environment.
- **License:** Apache-2.0. Stars: 15403.
- **Worth taking:** Cloud posture checks. Optional later against accounts named in the user's config. Apache-2.0. Do not bundle cloud credentials.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/prowler-cloud/prowler

### semgrep/semgrep

- **What:** Lightweight static analysis for many languages. Find bug variants with patterns that look like source code.
- **License:** LGPL-2.1. Stars: 18232.
- **Worth taking:** Call the installed semgrep binary for SAST of the current workspace. LGPL-2.1: do not copy the engine.
- **Integration:** Optional external tool.
- **Upstream:** https://github.com/semgrep/semgrep

### usestrix/strix

- **What:** Open-source AI penetration testing tool to find and fix your app’s vulnerabilities.
- **License:** Apache-2.0. Stars: 79456.
- **Worth taking:** AI pentest product. Apache-2.0 would allow code reuse; we still do not integrate autonomous exploitation.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/usestrix/strix

### wazuh/wazuh

- **What:** Wazuh - The Open Source Security Platform. Unified XDR and SIEM protection for endpoints and cloud workloads.
- **License:** NOASSERTION. Stars: 18124.
- **License note:** GitHub reports NOASSERTION. The LICENSE file is a dual license; the engine and the rest differ.
- **Worth taking:** Endpoint XDR/SIEM. Dual license (engine vs the rest). Integrate only as an external alert source later, never by vendoring the manager.
- **Integration:** Idea only.
- **Upstream:** https://github.com/wazuh/wazuh

## Voice and dictation

### cjpais/Handy

- **What:** A free, open source, and extensible speech-to-text application that works completely offline.
- **License:** MIT. Stars: 41673.
- **Worth taking:** Offline push-to-talk transcription. Orca already dictates with a local transcribe-cpp path. No second dictation app.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/cjpais/Handy

### FrigadeHQ/yogurt

- **What:** Private AI meeting notes that stay on your computer. No meeting bot. Free and open source for Mac, Windows and Linux. An alternative to Granola, Otter and Fireflies.
- **License:** MIT. Stars: 4334.
- **Worth taking:** MIT local meeting notes without a meeting bot. Same later idea as Meetily. Not phase 1.
- **Integration:** Idea only.
- **Upstream:** https://github.com/FrigadeHQ/yogurt

### heardlabs/heard

- **What:** Open-source (Apache 2.0) voice tool for Claude Code and Codex on macOS that reads your coding agent's progress aloud as spoken notifications. The voice runs locally with Kokoro, no account needed, or bring your own ElevenLabs or Speechify key. Hear a short spoken summary when your agent finishes, fails or needs approval.
- **License:** Apache-2.0. Stars: 1351.
- **Worth taking:** Apache-2.0 spoken progress for coding agents on macOS. Orca already notifies on mobile and desktop. Spoken playback is a later accessibility idea, platform-gated, not a default.
- **Integration:** Idea only.
- **Upstream:** https://github.com/heardlabs/heard

### leon-ai/leon

- **What:** 🧠 Leon is your open-source personal assistant.
- **License:** MIT. Stars: 17764.
- **Worth taking:** MIT personal assistant. Overlaps bots. No need for a second assistant runtime.
- **Integration:** Idea only.
- **Upstream:** https://github.com/leon-ai/leon

### OpenWhispr/openwhispr

- **What:** Voice-to-text dictation app with local (Nvidia Parakeet/Whisper) and cloud models (BYOK). Privacy-first and available cross-platform.
- **License:** MIT. Stars: 12734.
- **Worth taking:** Local dictation. Orca speech already covers push-to-talk into the agent prompt and terminal.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/OpenWhispr/openwhispr

### TheJoeFin/Text-Grab

- **What:** Use OCR in Windows quickly and easily with Text Grab. With optional background process and notifications.
- **License:** MIT. Stars: 5114.
- **Worth taking:** Windows OCR grabber, MIT. Orca is not an OCR utility. Skip.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/TheJoeFin/Text-Grab

### Zackriya-Solutions/meetily

- **What:** Privacy-first AI meeting note taker for Windows, macOS and Linux. Free, open source (MIT). On-device Whisper/Parakeet transcription and speaker diarization, no meeting bot. Open-source alternative to Granola, Otter and Fireflies. https://meetily.ai
- **License:** MIT. Stars: 33332.
- **Worth taking:** MIT on-device meeting notes. Orca dictation is not a meeting recorder. A later phase can save a transcript the user starts into the knowledge store. Do not vendor Meetily.
- **Integration:** Idea only.
- **Upstream:** https://github.com/Zackriya-Solutions/meetily

## Low-code and internal tools

### 4ian/GDevelop

- **What:** 🎮 Open-source, cross-platform 2D/3D/multiplayer game engine designed for everyone.
- **License:** NOASSERTION. Stars: 29735.
- **License note:** GitHub reports NOASSERTION. The engine and IDE are MIT; the name and logo are not.
- **Worth taking:** Game engine. MIT on the engine/IDE. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/4ian/GDevelop

### appsmithorg/appsmith

- **What:** Platform to build admin panels, internal tools, and dashboards. Integrates with 25+ databases and any API.
- **License:** Apache-2.0. Stars: 41350.
- **Worth taking:** Admin panels over APIs and databases. Apache-2.0. Later internal-tool track. Do not embed the platform.
- **Integration:** Idea only.
- **Upstream:** https://github.com/appsmithorg/appsmith

### Budibase/budibase

- **What:** AI agents, automations and apps that run your operations. Model agnostic.
- **License:** NOASSERTION. Stars: 28465.
- **License note:** GitHub reports NOASSERTION. The LICENSE file says to treat Budibase as GPLv3 overall.
- **Worth taking:** Automations and apps. Upstream says treat it as GPLv3 overall. Do not copy.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/Budibase/budibase

### GrapesJS/grapesjs

- **What:** Free and Open source Web Builder Framework. Next generation tool for building templates without coding
- **License:** NOASSERTION. Stars: 26500.
- **License note:** GitHub reports NOASSERTION. LICENSE is BSD-style.
- **Worth taking:** BSD-style web template builder. A later internal-tool canvas could use it. Not phase 1, and not imported now.
- **Integration:** Idea only.
- **Upstream:** https://github.com/GrapesJS/grapesjs

### lowdefy/lowdefy

- **What:** Build apps that AI can generate, humans can review, and teams can maintain. Config that works between code and natural language.
- **License:** Apache-2.0. Stars: 3023.
- **Worth taking:** YAML apps sitting between code and natural language. Useful philosophy for internal tools. Apache-2.0, but a full app builder is out of phase 1.
- **Integration:** Idea only.
- **Upstream:** https://github.com/lowdefy/lowdefy

### nexu-io/open-design

- **What:** The 1st Collaborative AI Design Agent Workspace. Local-first and open source. Create motion, prototypes, websites, apps, dashboards, presentations, images, and videos with your team and AI agents. Share work, exchange feedback, and iterate together in one workspace.
- **License:** Apache-2.0. Stars: 111392.
- **Worth taking:** Apache-2.0 collaborative design workspace (motion, prototypes, decks). Large product. Ideas only until a design-surface gap is specific. Do not vendor.
- **Integration:** Idea only.
- **Upstream:** https://github.com/nexu-io/open-design

### nocobase/nocobase

- **What:** NocoBase is the open-source platform for building, running, and evolving business systems with AI. Agents write the code and do the work, NocoBase provides the foundation and governance, and people make the decisions.
- **License:** NOASSERTION. Stars: 25160.
- **License note:** GitHub reports NOASSERTION. LICENSE.txt is a custom NocoBase agreement, not an OSI permissive license.
- **Worth taking:** Business-system builder under a custom NocoBase license, not OSI permissive. Ideas only if any; do not copy.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/nocobase/nocobase

### nocodb/nocodb

- **What:** 🔥 🔥 🔥 A Free & Self-hostable Airtable Alternative
- **License:** NOASSERTION. Stars: 65690.
- **License note:** GitHub reports NOASSERTION. LICENSE.md is a custom split license.
- **Worth taking:** Spreadsheet database. Custom license (updated 2026). Do not vendor. Tabular data is not the first knowledge store.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/nocodb/nocodb

### OpenCoworkAI/open-codesign

- **What:** Open-source Claude Design alternative. One-click import your Claude Code / Codex API key. Prompt → prototype / slides / PDF. Multi-model (Claude, GPT, Gemini, Kimi, GLM, Ollama). BYOK, local-first, MIT.
- **License:** MIT. Stars: 8324.
- **Worth taking:** MIT prompt-to-prototype (slides, PDF, pages), local-first, bring-your-own-key. Design mode already sends DOM context to an agent. A generator app is a later track.
- **Integration:** Idea only.
- **Upstream:** https://github.com/OpenCoworkAI/open-codesign

### refinedev/refine

- **What:** A React Framework for building  internal tools, admin panels, dashboards & B2B apps with unmatched flexibility.
- **License:** MIT. Stars: 36117.
- **Worth taking:** MIT React framework for internal tools. If we ever add an admin surface, Refine is a candidate dependency. Not phase 1.
- **Integration:** Idea only.
- **Upstream:** https://github.com/refinedev/refine

### ToolJet/ToolJet

- **What:** Open-source foundation of ToolJet AI - the enterprise app generation platform for internal tools, dashboards, business applications, workflows and AI agents. Build visually, from a prompt, or from Claude Code, Codex and Cursor over MCP 🚀
- **License:** AGPL-3.0. Stars: 41369.
- **Worth taking:** Internal-tool builder, AGPL-3.0. Ideas only: generated admin screens are a later track.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/ToolJet/ToolJet

## Mobile and remote control

### ateymoori/pomelu

- **What:** Pomelu: open-source Android & iOS app for Hermes Agent (Nous Research). Chat with your self-hosted AI agent on phone, foldable and tablet: voice, files, approvals, Bot Screen.
- **License:** Apache-2.0. Stars: 24.
- **Worth taking:** Apache-2.0 phone client for Hermes: chat, voice, files, approvals. Orca's companion already covers that for every supported agent, not one runtime.
- **Integration:** Already in Orca.
- **Upstream:** https://github.com/ateymoori/pomelu

### langbot-app/LangBot

- **What:** Production-grade platform for building agentic IM bots - 生产级多平台智能机器人开发平台/ Agent、知识库编排、插件系统 / Bots for Discord / Slack / LINE / Telegram / WeChat(企业微信, 企微智能机器人, 公众号) / 飞书 / 钉钉 / QQ / Matrix e.g. Integrated with ChatGPT(GPT), DeepSeek, Dify, n8n, Langflow, Coze, Claude, Gemini, GLM, Ollama, SiliconFlow, Kimi, openclaw / hermes agent, deerflow
- **License:** Apache-2.0. Stars: 19713.
- **Worth taking:** IM bots for Slack, Discord, Telegram, WeChat, plus knowledge. Apache-2.0. Orca already has Slack and bots. Take multi-channel delivery as a later adapter, not a vendored bot host.
- **Integration:** Idea only.
- **Upstream:** https://github.com/langbot-app/LangBot

### LSUDOKO/Phone-Senses

- **What:** Give Hermes Agent your Android phone's senses via Termux:API: notifications, SMS, UPI money, scam checks, find my phone
- **License:** MIT. Stars: 69.
- **Worth taking:** Exposes Android notifications, SMS, and payment signals to an agent. Do not integrate phone sensors, messages, or payments. Orca mobile already notifies and accepts replies.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/LSUDOKO/Phone-Senses

### pingdotgg/t3code

- **What:** The best way to control Claude Code, Codex and more from any computer or phone
- **License:** MIT. Stars: 91925.
- **Worth taking:** One control surface for Claude Code, Codex, and other CLIs, from any computer or phone. Orca's remote servers and mobile app are that surface. Extend them so every machine, session, and handoff is visible in one place. Do not port the t3code app.
- **Integration:** Extend Orca.
- **Upstream:** https://github.com/pingdotgg/t3code

### Solido/awesome-flutter

- **What:** An awesome list that curates the best Flutter libraries, tools, tutorials, articles and more.
- **License:** NOASSERTION. Stars: 62143.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Flutter library list, no license on the list itself. Orca mobile is React Native/Expo. Do not rewrite it in Flutter.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/Solido/awesome-flutter

## Out of scope or unrelated

### alicevision/Meshroom

- **What:** Node-based Visual Programming Toolbox
- **License:** NOASSERTION. Stars: 13138.
- **License note:** GitHub reports NOASSERTION. COPYING.md says Meshroom itself is MPL-2.0.
- **Worth taking:** Photogrammetry node editor, MPL-2.0 for Meshroom. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/alicevision/Meshroom

### AVADSA25/codec

- **What:** Open-Source Intelligent Command Layer
- **License:** MIT. Stars: 107.
- **Worth taking:** Small MIT "intelligent command layer". No need to absorb it; Orca CLI is the command layer.
- **Integration:** Idea only.
- **Upstream:** https://github.com/AVADSA25/codec

### beclab/Olares

- **What:** Open-Source Personal Cloud OS for Always-On Agents
- **License:** AGPL-3.0. Stars: 5408.
- **Worth taking:** Personal cloud OS, AGPL-3.0. Orca remote server already keeps agents running when the laptop sleeps. Do not embed another OS.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/beclab/Olares

### BretFisher/awesome-swarm

- **What:** All the awesome tools, docs, and training on Docker and Mirantis Swarm Mode (SwarmKit)
- **License:** CC0-1.0. Stars: 754.
- **Worth taking:** CC0 list of Docker Swarm material. Container orchestration is not the workplace core. Orca already runs per-workspace environments.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/BretFisher/awesome-swarm

### CherryHQ/cherry-studio

- **What:** Your AI workspace for models, agents, and productivity.
- **License:** AGPL-3.0. Stars: 54204.
- **Worth taking:** Multi-model desktop, AGPL-3.0. Orca already is the desktop. No code.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/CherryHQ/cherry-studio

### CoplayDev/unity-mcp

- **What:** Unity MCP acts as a bridge between AI assistants and your Unity Editor. Give your LLM tools to manage assets, control scenes, edit scripts, and automate tasks within Unity.
- **License:** MIT. Stars: 16497.
- **Worth taking:** Unity MCP. Domain-specific. A user can add it as an MCP server through Orca's existing MCP commands.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/CoplayDev/unity-mcp

### drumih/turbo-fieldfare

- **What:** Gemma 4 26B-A4B inference in ~2 GB of RAM on any M-series MacBook
- **License:** Apache-2.0. Stars: 7489.
- **Worth taking:** Local Gemma inference on Apple Silicon. Out of scope; model hosting stays with the user's agent CLIs.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/drumih/turbo-fieldfare

### google/elephant-goldfish-model

- **What:** Open-source plugin for designing and reviewing software with agents
- **License:** Apache-2.0. Stars: 25715.
- **Worth taking:** Apache-2.0 plugin for designing and reviewing software with agents. Read it before any design-mode change. No import in the planning phase.
- **Integration:** Idea only.
- **Upstream:** https://github.com/google/elephant-goldfish-model

### igrbible/Ruach_Studio

- **What:** Ruach Studio: a free, open-source, local AI music generator, an open alternative to SUNO, powered by YuE2-RS-FTW-4.6B. YuE2 Musician, Drama 3 Narrator, QWEN Writer, Refiner (30+ nodes, Piano Roll, DAW), QWEN IMAGE Cover Artist, MiniMax H3 Videographer, LoRA Trainer, Librarian.
- **License:** AGPL-3.0. Stars: 126.
- **Worth taking:** Local music generator, AGPL-3.0. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/igrbible/Ruach_Studio

### juspay/hyperswitch

- **What:** Open source, composable payments platform | PCI compliant | SaaS and Self-host options | Enables connectivity to multiple payment, payout, fraud, vault and tokenization providers | Uplifts authorization with intelligent routing and revenue recovery | Reduce payment processing costs with cost observability | Reduces payment ops with reconciliation
- **License:** Apache-2.0. Stars: 45976.
- **Worth taking:** Payments platform. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/juspay/hyperswitch

### Lightning-AI/pytorch-lightning

- **What:** Pretrain, finetune ANY AI model of ANY size on 1 or 10,000+ GPUs with zero code changes.
- **License:** Apache-2.0. Stars: 31493.
- **Worth taking:** Distributed training. Out of scope for the workplace shell.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/Lightning-AI/pytorch-lightning

### microsoft/genaiscript

- **What:** DEPRECATED
- **License:** MIT. Stars: 2873.
- **Worth taking:** Marked deprecated upstream. Do not adopt.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/microsoft/genaiscript

### microsoft/GlobalSecureAccess

- **What:** Explore a diverse array of scenarios featuring documentation, step-by-step guides, and recorded demos for Microsoft Entra Internet Access and Microsoft Entra Private Access. Whether you're delving into the basics or seeking advanced insights, our repository is your go-to source for mastering Microsoft's Security Service Edge (SSE) solution.
- **License:** MIT. Stars: 20.
- **Worth taking:** Entra network-access demos. Not a product feature. Do not copy Microsoft security guides into the repo.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/microsoft/GlobalSecureAccess

### microsoft/Qcodes

- **What:** Modular data acquisition framework
- **License:** MIT. Stars: 472.
- **Worth taking:** Lab data-acquisition framework. Unrelated to this workplace.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/microsoft/Qcodes

### nautechsystems/nautilus_trader

- **What:** Production-grade Rust-native trading engine with deterministic event-driven architecture
- **License:** LGPL-3.0. Stars: 32109.
- **Worth taking:** Trading engine, LGPL-3.0. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/nautechsystems/nautilus_trader

### PurpleDoubleD/locally-uncensored

- **What:** The all-in-one local AI studio for your desktop: chat, image and video generation and a coding agent in one free, open source app. Windows and Linux. No Docker, no terminal, no cloud required.
- **License:** AGPL-3.0. Stars: 5179.
- **Worth taking:** Local image/video/chat studio, AGPL-3.0. Out of scope.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/PurpleDoubleD/locally-uncensored

### rasbt/LLMs-from-scratch

- **What:** Implement a ChatGPT-like LLM in PyTorch from scratch, step by step
- **License:** NOASSERTION. Stars: 109670.
- **License note:** GitHub reports NOASSERTION. LICENSE.txt is Apache-2.0.
- **Worth taking:** PyTorch teaching repo (Apache-2.0 in LICENSE.txt). Not a workplace runtime. No training stack in Orca.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/rasbt/LLMs-from-scratch

### richardszalay/helix-publishing-pipeline

- **What:** Unified publishing for Sitecore Helix solutions that extends existing Visual Studio and command line workflows
- **License:** MIT. Stars: 66.
- **Worth taking:** Sitecore Helix publishing. Unrelated.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/richardszalay/helix-publishing-pipeline

### sanath-kumar-s/CleverWick

- **What:** Electron + Next.js desktop AI assistant that runs GGUF models locally using llama.cpp. Designed for offline use, portability, and zero-install deployment.
- **License:** NOASSERTION. Stars: 101.
- **License note:** No license file was returned by the GitHub license API.
- **Worth taking:** Local GGUF chat app. No license file. Out of scope; Orca shells out to the user's installed agents.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/sanath-kumar-s/CleverWick

### scgopi/GraphCode

- **What:** Graph Engineering, simplified — with GraphCode. #graphcode
- **License:** NOASSERTION. Stars: 166.
- **License note:** GitHub reports NOASSERTION. LICENSE says some directories are MIT and others are not. Do not import the tree.
- **Worth taking:** Graph toolkit, mixed MIT packages plus other directories. Not needed for phase 1. Do not import the non-MIT tree.
- **Integration:** Idea only.
- **Upstream:** https://github.com/scgopi/GraphCode

### sirmalloc/ccstatusline

- **What:** 🚀 Beautiful highly customizable statusline for Claude Code CLI with powerline support, themes, and more.
- **License:** MIT. Stars: 13749.
- **Worth taking:** MIT Claude Code statusline. Orca already shows agent status and usage. No statusline port.
- **Integration:** Idea only.
- **Upstream:** https://github.com/sirmalloc/ccstatusline

### stackblitz/bolt.new

- **What:** Prompt, run, edit, and deploy full-stack web applications. -- bolt.new -- Help Center: https://support.bolt.new/ -- Community Support: https://discord.com/invite/stackblitz
- **License:** MIT. Stars: 16627.
- **Worth taking:** In-browser app generator. MIT. Out of the core workplace loop. Orca already edits real repos.
- **Integration:** Idea only.
- **Upstream:** https://github.com/stackblitz/bolt.new

### thedaviddias/Front-End-Checklist

- **What:** 🗂 The essential checklist for modern web development, for humans and AI agents
- **License:** MIT. Stars: 74946.
- **Worth taking:** MIT checklist for web apps. Useful as a review prompt the user can save. Do not import the checklist text wholesale into the product.
- **Integration:** Idea only.
- **Upstream:** https://github.com/thedaviddias/Front-End-Checklist

### tt-a1i/archify

- **What:** Turn any idea, plan, or codebase into an interactive diagram or one-page answer: 10 diagram types, Architecture Diagnosis, Story video and PR walkthroughs. An Agent Skill for Claude Code, Codex, Cursor and more.
- **License:** Apache-2.0. Stars: 104984.
- **Worth taking:** Apache-2.0 diagrams from a codebase. Orca already previews Mermaid. A later export can ask the agent to write a diagram. Do not vendor Archify.
- **Integration:** Idea only.
- **Upstream:** https://github.com/tt-a1i/archify

### webpack/webpack

- **What:** A bundler for javascript and friends. Packs many modules into a few bundled assets. Code Splitting allows for loading parts of the application on demand. Through "loaders", modules can be CommonJs, AMD, ES6 modules, CSS, Images, JSON, Coffeescript, LESS, ... and your custom stuff.
- **License:** MIT. Stars: 66030.
- **Worth taking:** JavaScript bundler. Orca already builds with Vite. Do not switch bundlers.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/webpack/webpack

### xonsh/xonsh

- **What:** 🐚 Python-powered shell. Full-featured, cross-platform and AI-friendly.
- **License:** NOASSERTION. Stars: 9716.
- **License note:** GitHub reports NOASSERTION. LICENSE is a BSD-style license.
- **Worth taking:** Python shell, BSD-style license. Orca already has a cross-platform terminal. Do not replace the shell.
- **Integration:** Do not integrate.
- **Upstream:** https://github.com/xonsh/xonsh
