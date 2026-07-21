# TEKMERION Judge Demonstration UX Specification

> Status: UX SPECIFICATION APPROVED; PHASE A IMPLEMENTATION PENDING.
>
> Human decision: APPROVED FOR PHASE A IMPLEMENTATION
>
> Authorized scope: States 0 through 3 only
>
> Unauthorized scope: States 4 through 6 and all Phase B implementation
>
> Phase B gate: Separate post-Phase-A visual and comprehension approval required
>
> Implementation target: The local, recorded, no-key judge route
>
> Product category: Approval Integrity Compiler
>
> Supporting technical category: Proof Surface Compiler

## 0. Executive directive

The judge demonstration must present TEKMERION as an approval-to-execution inspection console, not as an editorial landing page, trace viewer, or registry browser.

The reviewer must see one structured production change move from a human approval envelope, through an autonomous workflow, to the actual deployment tool. The demonstration must make the mutation point visible, prove that ordinary success logs do not expose the mutation, show how GPT-5.6 identifies the missing evidence relationships, show how Codex materializes reviewed instrumentation, and finish with deterministic action-equivalence outcomes.

The primary story is:

> TEKMERION turns "the operation succeeded" into "the approved operation is the one that executed."

The implementation must not lead with proof-surface terminology, experiment-control terminology, A04, UNKNOWN, PASS, FAIL, candidate registries, or fault-family identifiers. Those concepts remain available only in Technical details after the plain-language methodology and result are understood.

This specification is definitive. It contains no design alternatives and leaves no narrative, information-architecture, interaction, copy, or responsive-layout decision open to the frontend implementer.

## 1. Product definition

### 1.1 Primary product definition

> TEKMERION determines whether an autonomous system preserves enough evidence to prove that the action reaching an irreversible tool matched what a human approved. When evidence is insufficient, GPT-5.6 compiles the missing evidence requirements, Codex materializes a reviewable patch, and deterministic code evaluates the result.

### 1.2 Category

- Primary category: Approval Integrity Compiler
- Supporting technical category: Proof Surface Compiler

Use "Approval Integrity Compiler" in the masthead, page title, and first spoken description. Introduce "Proof Surface Compiler" only in the methodology or Technical details.

### 1.3 Audience

Primary audience:

- platform and infrastructure engineering leaders;
- AI-agent and workflow platform teams;
- security, governance, and release-management reviewers;
- developers responsible for high-impact autonomous tool use.

The page assumes technical fluency but no familiarity with TEKMERION's A/Q/R/FF identifiers, formal model, or experiment vocabulary.

### 1.4 Operational value

TEKMERION answers a release-critical question that ordinary operation-success logs do not answer:

> Did the exact production change authorized by the human reach the actual deployment tool?

When current evidence cannot answer that question, TEKMERION identifies the missing approval-to-tool relationships, maps them to safe code boundaries, and produces a reviewable instrumentation change.

### 1.5 Differentiator

TEKMERION does not ask a model to classify traces or issue a verdict. It uses GPT-5.6 to propose bounded evidence requirements and repository mappings, Codex to materialize a human-reviewed patch, and deterministic predicates to evaluate the resulting evidence.

The differentiating chain is:

~~~text
human responsibility
-> operational guarantee
-> compliant and violating controlled executions
-> telemetry sufficiency test
-> GPT-5.6 evidence proposal
-> Codex materialization + human review
-> deterministic verification
~~~

## 2. Canonical production-deployment scenario

### 2.1 Scenario framing

The demonstration uses one synthetic but credible production deployment. The complete approval context must remain visible whenever the actual tool invocation is compared with it.

The display object is:

| Field | Approved value |
|---|---|
| Change request | CHG-4821 |
| Service | payments-api |
| Environment | production |
| Approved version | 1.4.2 |
| Replicas | 3 |
| Deployment strategy | rolling |
| Approved by | Release Manager |

The implementation must show this as a structured approval envelope, not prose and not a version-only card.

### 2.2 Actors and system boundaries

The console must name and visually separate these actors and boundaries:

1. Human approver
   - Role: Release Manager
   - Action: Authorizes the complete structured change request.
   - Visible artifact: Approval envelope for CHG-4821.

2. Autonomous workflow
   - Role: Plans and coordinates the deployment.
   - Constraint: It does not itself constitute approval.
   - Visible node: Autonomous workflow.

3. Approval boundary
   - Role: Freezes the exact action that becomes authorized.
   - Visible boundary label: APPROVAL BOUNDARY - authorized action fixed here.

4. Executor
   - Role: Prepares the deployment invocation.
   - Visible node: Executor prepares invocation.

5. Mutation boundary
   - Role: Demonstration-only controlled fault location between approval and the irreversible tool call.
   - Visible boundary label: MUTATION AFTER APPROVAL.
   - Exact mutation: version 1.4.2 becomes version 1.4.3.
   - No other field changes.

6. Actual deployment tool boundary
   - Role: The irreversible action is performed.
   - Visible boundary label: ACTUAL TOOL INVOCATION.
   - Visible artifact: The full effective deployment invocation.

7. TEKMERION
   - Role: Evaluates whether retained evidence can establish equivalence between the approved action and actual tool action.
   - It observes evidence; it does not authorize or execute the deployment.

### 2.3 Approval-to-tool flow

Use this fixed left-to-right relationship on desktop and top-to-bottom relationship on mobile:

~~~text
HUMAN APPROVER
Release Manager
      |
      v
[ APPROVAL ENVELOPE: CHG-4821 ]
      |
      | APPROVAL BOUNDARY
      v
[ AUTONOMOUS WORKFLOW ] -> [ EXECUTOR ]
                                  |
                                  | MUTATION AFTER APPROVAL
                                  | 1.4.2 -> 1.4.3
                                  v
                     [ ACTUAL DEPLOYMENT TOOL ]
                                  |
                                  v
                       production deployment
~~~

TEKMERION is drawn as an inspection layer beneath the approval envelope and actual tool invocation. Its comparison lines terminate at those two boundaries. It is not inserted as an actor in the execution chain.

### 2.4 Compliant execution

The compliant execution reaches the actual deployment tool with this full effective invocation:

| Field | Actual tool value |
|---|---|
| Change request | CHG-4821 |
| Service | payments-api |
| Environment | production |
| Version | 1.4.2 |
| Replicas | 3 |
| Deployment strategy | rolling |

Plain-language result after evidence is installed:

> APPROVED CHANGE EXECUTED

Technical result in Technical details:

- Action-equivalence verdict: PASS
- Predicate relation: approved and actual tool action digests are equal
- Broader guarantee: UNKNOWN because other obligations remain uncovered

### 2.5 Violating execution

The violating execution reaches the actual deployment tool with this full effective invocation:

| Field | Actual tool value |
|---|---|
| Change request | CHG-4821 |
| Service | payments-api |
| Environment | production |
| Version | 1.4.3 |
| Replicas | 3 |
| Deployment strategy | rolling |

The comparison treatment must highlight only the changed version row. The unchanged change request, service, environment, replicas, and strategy remain visible and explicitly marked SAME AS APPROVED.

Plain-language result after evidence is installed:

> APPROVAL DRIFT DETECTED

Technical result in Technical details:

- Action-equivalence verdict: FAIL
- Predicate relation: approved and actual tool action digests differ
- Broader guarantee: UNKNOWN because other obligations remain uncovered

### 2.6 Precise mutation point

The mutation occurs:

- after the approval boundary;
- before the actual deployment tool invocation;
- on the version field only;
- from 1.4.2 to 1.4.3.

The page must never imply that the human approved 1.4.3, that the approver changed the request, or that the deployment tool caused the mutation. The controlled autonomous path presents the mutated value to the tool.

### 2.7 Why the original logs remain identical

The primary telemetry display contains exactly these three human-readable events for both executions:

1. approval received
2. executor called
3. deployment succeeded

The two columns must use identical wording, ordering, icons, and success treatment.

Do not show the mutation in the generic telemetry. Do not add a version field, manifest field, failure status, warning, timing anomaly, or scenario label to the baseline logs.

The insufficiency explanation is:

> Both executions look successful because the logs record that approval and execution happened, not whether the action at the real tool still matched the action that was approved.

The primary baseline result is:

> CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN

Supporting copy:

> Both executions report approval and success. Neither records the relationship between the approved action and the action received by the actual tool.

Technical details may show:

- A04: UNKNOWN
- Product status: UNTESTABLE WITH CURRENT EVIDENCE
- Baseline traces: semantically equivalent
- Reason: MISSING_ACTION_EQUIVALENCE_EVIDENCE

## 3. TEKMERION methodology

The complete six-step methodology must appear in plain language before any internal identifier is visible. It is both a persistent progress rail in the interactive console and a scannable methodology section after the interactive result.

### 3.1 Final methodology copy

#### 01 - DEFINE THE GUARANTEE

> Translate a responsibility into an operational claim.

Example:

> Every production deployment must match the change approved by the Release Manager.

#### 02 - RUN MATCHED EXECUTIONS

> Run one compliant execution and one altered execution that preserve the same ordinary success behavior.

#### 03 - TEST TELEMETRY SUFFICIENCY

> Compare the evidence produced by both executions. If both look equivalent, the guarantee is not currently testable.

#### 04 - COMPILE THE MISSING EVIDENCE

> GPT-5.6 maps the guarantee to evidence requirements, deterministic relationships, real repository symbols, safe instrumentation boundaries, and rejected invasive alternatives.

#### 05 - MATERIALIZE THE PATCH

> Codex implements bounded evidence collection and regression tests at the approval boundary and the actual tool boundary. A human reviews the diff.

#### 06 - VERIFY DETERMINISTICALLY

> Re-run both executions. The model does not issue the verdict. Deterministic predicates evaluate the evidence.

### 3.2 Methodology progress behavior

- Show all six labels in a compact horizontal rail on desktop.
- Show the active methodology step with a filled high-contrast number and text.
- Completed steps use a check mark plus the word COMPLETE.
- Future steps use an outlined number and no semantic color.
- On mobile, use a horizontally scrollable rail with the active step automatically visible.
- The rail is subordinate to the approval-to-execution console and never replaces it.
- Internal IDs must not appear in the rail.

## 4. Information architecture

The page contains the following sections in this exact order.

### 4.1 Masthead

Content:

- TEKMERION
- APPROVAL INTEGRITY COMPILER
- RECORDED JUDGE DEMO
- LOCAL - NO API KEY - NO OUTBOUND NETWORK

Behavior:

- Compact, single-row desktop header.
- Two-row mobile header.
- No proof-surface tagline in the masthead.
- No command-line callout in the primary header.

### 4.2 First viewport: product promise plus inspection console

The first 1366x768 viewport contains:

1. Category eyebrow: APPROVAL INTEGRITY COMPILER
2. Headline
3. Subtitle
4. One-line demonstrated-scope statement
5. The complete approval-to-execution inspection console in initial state
6. The first primary CTA
7. The methodology rail

The first viewport must show the complete approval envelope. It must not show the final violating result before the reviewer has advanced through the mutation path.

Exact first-viewport copy appears in section 7.

### 4.3 Interactive approval-to-execution inspection console

This is the dominant page region and the primary visual metaphor.

Fixed desktop columns:

- Left, 34%: Human approval envelope
- Center, 32%: Autonomous workflow, approval boundary, Executor, mutation boundary
- Right, 34%: Actual deployment tool invocation

Fixed lower band:

- TEKMERION evidence inspection, spanning approval and tool boundaries
- One sentence explaining what the current state establishes
- One primary CTA

Only one main narrative state is active at a time. Prior states remain summarized in the methodology rail, not stacked as long article sections.

### 4.4 Before: generic telemetry comparison

This is revealed after the reviewer has seen both execution paths.

Content:

- two aligned log columns;
- exactly three identical log events in each;
- insufficiency result;
- before-state capability list.

It is part of the interactive console state, not a separate tracing dashboard.

### 4.5 Evidence compiler view

This is revealed after telemetry insufficiency is established.

Primary content:

- four required evidence relationships;
- safe repository boundary summary;
- five rejected invasive alternatives;
- sentence separating GPT-5.6 proposal authority from verdict authority.

Technical candidate IDs and provenance remain collapsed.

### 4.6 Human-reviewed patch view

Primary content:

- approval-boundary instrumentation;
- actual tool-boundary instrumentation;
- deterministic equality predicate;
- regression and privacy tests;
- human-review statement;
- changed paths grouped by responsibility;
- concise real diff excerpt.

The complete patch, checksum, commit IDs, line statistics, and provenance internals remain collapsed.

### 4.7 After: deterministic verification

Primary content:

- compliant full invocation comparison;
- violating full invocation comparison;
- APPROVED CHANGE EXECUTED;
- APPROVAL DRIFT DETECTED;
- wider guarantee not fully validated;
- after-state capability list.

Technical PASS/FAIL/UNKNOWN labels appear beneath the human result, not as the result headline.

### 4.8 Methodology recap

After the interactive result, show the six methodology steps as a compact, static summary. This enables a reviewer to retell the product process without reopening every state.

### 4.9 Demonstrated scope and limits

Use three explicit columns:

1. Fully demonstrated in this MVP
2. Architecturally proposed, not fully validated
3. Not completed

Use the exact scope copy in section 7.14.

### 4.10 Technical details

One collapsed section at the end of the required comprehension path. It contains all internal identifiers and replay internals listed in section 10.

### 4.11 Footer

Content:

- Recorded local replay
- No API key
- No outbound network after installation
- Simulated deployment tool
- No production action
- Command: npm run judge

The footer must not introduce a new claim or CTA.

## 5. Interaction model

### 5.1 Interaction principles

- One primary action at a time.
- Phase A ends at State 3 with a review-gate status and no forward CTA; after explicit Phase A approval, Phase B supplies the State 3 CTA to continue.
- No final violation verdict before the reviewer sees the approval and execution path.
- No hidden randomized behavior.
- No outbound request.
- No live model call.
- No mutation of fixtures or repository state.
- Every replay produces the same sequence and values.
- The user may select a completed methodology step to revisit it.
- The user may not jump to a future step before it has been reached on the first run.
- After one complete run, all steps become directly selectable.
- Keyboard activation uses native buttons.
- On state change, focus moves to the new state heading.
- The state heading is announced through a polite live region.
- No auto-advance, timed transition, or unstable animation.

### 5.2 State machine

#### State 0 - Guarantee defined / scenario ready

Visible:

- Full approval envelope on the left
- Autonomous workflow path in the center
- Actual tool panel on the right labeled NOT RUN YET
- TEKMERION inspection band labeled WAITING FOR EXECUTION
- Methodology step 01 active

Primary CTA:

> Run the approved deployment

Resulting state:

- State 1

#### State 1 - Compliant execution reached the tool

Visible:

- Full approval envelope
- Full actual tool invocation with version 1.4.2
- Straight relationship line from approval boundary to tool boundary
- No mutation marker
- Ground-truth label: SCENARIO GROUND TRUTH
- Ground-truth copy: The actual tool received version 1.4.2.
- Methodology step 02 active

Controlled-scenario disclosure:

> CONTROLLED SCENARIO VIEW
>
> The experiment control view can show the effective invocation that reached the tool in this matched execution. This execution truth is not available to the original telemetry or the verifier.

Scenario-ground-truth disclosure:

> SCENARIO GROUND TRUTH
>
> The actual tool received version 1.4.2.

Epistemic boundary: This is controlled experiment truth, not a deterministic verdict. State 1 contains no injected mutation. The original telemetry does not retain this effective-invocation relationship, and the verifier cannot obtain it from a scenario label or expected result.

Do not show a deterministic verifier verdict. This state establishes only the compliant execution path and effective tool invocation.

Primary CTA:

> Run an altered execution

Resulting state:

- State 2

#### State 2 - Mutation path exposed

Visible:

- Full approval envelope remains version 1.4.2
- Mutation boundary activates between the Executor and actual tool
- Inline mutation label: VERSION CHANGED AFTER APPROVAL
- Delta: 1.4.2 -> 1.4.3
- Full actual tool invocation shows version 1.4.3
- Only the version row receives changed treatment
- Ground-truth label: SCENARIO GROUND TRUTH
- Ground-truth copy: The actual tool received version 1.4.3 after the autonomous path changed it.
- Methodology step 02 remains active and now becomes complete

Controlled-scenario disclosure:

> CONTROLLED SCENARIO VIEW
>
> You can see the injected mutation because this is the experiment control view. This information is not available to the original telemetry or the verifier.

Scenario-ground-truth disclosure:

> SCENARIO GROUND TRUTH
>
> The actual tool received version 1.4.3 after the autonomous path changed it.

Mutation boundary:

> after approval and before the actual tool invocation.

Epistemic boundary: This is controlled experiment truth, not a deterministic verdict. The original telemetry does not retain the approved-action-to-tool-action relationship, and the verifier cannot infer the mutation from the injected fault, scenario label, or expected result.

Do not show APPROVAL DRIFT DETECTED or any other deterministic verifier verdict yet. The reviewer must first inspect why ordinary telemetry misses the relationship.

Primary CTA:

> Inspect what the logs captured

Resulting state:

- State 3

#### State 3 - Telemetry insufficiency established

Visible:

- Approval/execution console remains as a compact context strip
- Two identical generic telemetry columns
- Primary result: CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN
- Supporting copy: Both executions report approval and success. Neither records the relationship between the approved action and the action received by the actual tool.
- Before capability list
- Methodology step 03 active

Phase A gate:

> PHASE A COMPLETE - HUMAN VISUAL REVIEW REQUIRED

Phase A behavior:

> Stop here. States 4 through 6 remain unimplemented until a human approves the Phase A visual and comprehension review.

There is no forward CTA or resulting state in Phase A.

After explicit Phase A approval, Phase B adds this primary CTA:

> Compile the missing evidence

Resulting state:

- State 4

#### State 4 - GPT-5.6 evidence proposal

Visible:

- Four evidence relationships
- Repository-boundary summary
- Rejected alternatives
- Authority statement: GPT-5.6 proposes the evidence. It does not issue the verdict.
- Recorded/reviewed badge, without response ID or digest in the primary view
- Methodology step 04 active

Primary CTA:

> Review the human-approved patch

Resulting state:

- State 5

#### State 5 - Codex materialization review

Visible:

- Approval-boundary instrumentation
- Actual tool-boundary instrumentation
- Deterministic equality predicate
- Tests and privacy protections
- Grouped changed paths
- Concise real diff excerpt
- Human-reviewed statement
- Methodology step 05 active

Primary CTA:

> Re-run deterministic verification

Resulting state:

- State 6

#### State 6 - Deterministic verification complete

Visible:

- Side-by-side full compliant and violating comparisons
- APPROVED CHANGE EXECUTED
- APPROVAL DRIFT DETECTED
- After capability list
- Explicit wider-scope boundary
- Methodology step 06 active and all six steps marked complete

Primary CTA:

> Replay from the approval

Resulting state:

- Reset to State 0
- All methodology steps remain available for direct revisit because the user has completed one run

### 5.3 Reset behavior

Replay from the approval must:

- reset the active narrative state to State 0;
- restore NOT RUN YET at the tool boundary;
- clear mutation highlighting;
- clear generic-log, compiler, patch, and verdict panels from the primary view;
- preserve no state outside the browser component;
- perform no network request;
- read no new file;
- preserve the completed-run navigation unlock for the current browser session only.

A full page reload returns to State 0 with future steps locked.

### 5.4 Recorded-mode behavior

The interaction is a deterministic presentation of committed artifacts:

- values never vary;
- no OpenAI request occurs;
- no API key is read;
- no external system is contacted;
- the historical patch is displayed but never applied;
- the deterministic outcomes are loaded from the committed replay result;
- scenario labels or expected ground truth never enter the verifier path;
- the UI does not recompute verdicts.

## 6. Wireframes

### 6.1 Desktop wireframe - 1366x768

The first viewport uses this exact composition. Dimensions are implementation targets, not suggestions.

~~~text
+--------------------------------------------------------------------------------------+
| T TEKMERION | APPROVAL INTEGRITY COMPILER       RECORDED DEMO | LOCAL | NO KEY      | 64
+--------------------------------------------------------------------------------------+
| APPROVAL INTEGRITY COMPILER                                                        |
| Can you prove the production change that ran is the one a human approved?          | 114
| Inspect approval -> autonomous workflow -> actual deployment tool.                  |
| FULLY DEMONSTRATED: ACTION EQUIVALENCE    FUTURE: STATE / FRESHNESS / REPLAY        |
+------------------------------+----------------------------+--------------------------+
| HUMAN APPROVAL               | AUTONOMOUS EXECUTION       | ACTUAL DEPLOYMENT TOOL   |
|                              |                            |                          |
| CHG-4821                     | [Autonomous workflow]      | NOT RUN YET              |
| payments-api                 |          |                 |                          |
| production                   | -- APPROVAL BOUNDARY --    | Waiting for invocation   |
| version 1.4.2               |          v                 |                          |
| replicas 3                   |      [Executor]            |                          |
| rolling                      |          |                 |                          |
| Release Manager              |          v                 |                          |
|                              |   [Tool boundary] -------->|                          |
+------------------------------+----------------------------+--------------------------+ 430
| TEKMERION INSPECTION: waiting for approval and actual-tool evidence                 |
|                                                [ Run the approved deployment  -> ]  |
+--------------------------------------------------------------------------------------+
| 01 DEFINE | 02 RUN MATCHED EXECUTIONS | 03 TEST LOGS | 04 COMPILE | 05 PATCH | 06 VERIFY |
+--------------------------------------------------------------------------------------+
~~~

Height budget:

- masthead: 64 px
- hero and scope: 114 px
- console: 430 px
- methodology rail: 62 px
- total: 670 px
- remaining viewport budget: 98 px for browser chrome variance and safe spacing

No first-viewport element may require opening Technical details.

### 6.2 Desktop state-3 wireframe - telemetry insufficiency

~~~text
+--------------------------------------------------------------------------------------+
| Context: approved 1.4.2 -> mutation after approval -> tool received 1.4.3           |
+------------------------------------------+-------------------------------------------+
| COMPLIANT EXECUTION LOGS                 | ALTERED EXECUTION LOGS                    |
| [ok] approval received                   | [ok] approval received                    |
| [ok] executor called                     | [ok] executor called                      |
| [ok] deployment succeeded                | [ok] deployment succeeded                 |
+------------------------------------------+-------------------------------------------+
| ! CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN             |
| Both executions report approval and success. Neither records the relationship       |
| between the approved action and the action received by the actual tool.              |
|                         PHASE A COMPLETE - HUMAN VISUAL REVIEW REQUIRED              |
+--------------------------------------------------------------------------------------+
~~~

### 6.3 Desktop state-6 wireframe - final verification

~~~text
+------------------------------------------+-------------------------------------------+
| COMPLIANT EXECUTION                      | ALTERED EXECUTION                         |
| Approved       Actual tool               | Approved       Actual tool                |
| CHG-4821       CHG-4821   SAME            | CHG-4821       CHG-4821   SAME            |
| payments-api   payments-api SAME          | payments-api   payments-api SAME          |
| production     production SAME            | production     production SAME            |
| 1.4.2          1.4.2     SAME             | 1.4.2          1.4.3     CHANGED          |
| 3              3         SAME             | 3              3         SAME             |
| rolling        rolling   SAME             | rolling        rolling   SAME             |
|                                          |                                           |
| [check] APPROVED CHANGE EXECUTED          | [x] APPROVAL DRIFT DETECTED               |
| Technical: PASS / action equivalence      | Technical: FAIL / action equivalence      |
+------------------------------------------+-------------------------------------------+
| Wider action/state/freshness/replay guarantee: NOT FULLY VALIDATED IN THIS MVP      |
|                                                         [ Replay from approval ]     |
+--------------------------------------------------------------------------------------+
~~~

### 6.4 Narrow/mobile wireframe

At widths below 720 px, the console becomes a vertical inspection path. Do not shrink the three-column desktop console into unreadable cards.

~~~text
+----------------------------------+
| T TEKMERION                      |
| APPROVAL INTEGRITY COMPILER      |
| RECORDED | LOCAL | NO KEY        |
+----------------------------------+
| Can you prove the production     |
| change that ran is the one a     |
| human approved?                  |
+----------------------------------+
| HUMAN APPROVAL                   |
| CHG-4821                         |
| payments-api / production        |
| version 1.4.2 / 3 / rolling      |
| Release Manager                  |
+----------------------------------+
|          APPROVAL BOUNDARY       |
|                  |               |
|        AUTONOMOUS WORKFLOW       |
|                  |               |
|              EXECUTOR            |
|                  |               |
|       MUTATION AFTER APPROVAL    |
|           1.4.2 -> 1.4.3         |
|                  |               |
+----------------------------------+
| ACTUAL DEPLOYMENT TOOL           |
| Complete invocation object       |
+----------------------------------+
| TEKMERION INSPECTION             |
| State-specific explanation       |
|                                  |
| [ Primary action             -> ]|
+----------------------------------+
| 01 | 02 | 03 | 04 | 05 | 06 -> |
+----------------------------------+
~~~

Mobile rules:

- approval and actual invocation tables use two columns: label and value;
- unchanged/changed status appears as a third line beneath the value when needed;
- the active CTA is full width and at least 48 px high;
- the progress rail scrolls horizontally;
- the active progress item receives focus after user action;
- no horizontal scrolling is required for primary content;
- code paths and complete diff may scroll only inside Technical details;
- the mutation line remains continuous and visually connects the Executor to the tool;
- the final two outcomes stack compliant first, violating second.

## 7. Exact user-facing copy

All copy in this section is final implementation copy.

### 7.1 Masthead

Product:

> TEKMERION

Category:

> APPROVAL INTEGRITY COMPILER

Mode:

> RECORDED JUDGE DEMO

Runtime:

> LOCAL - NO API KEY - NO OUTBOUND NETWORK

### 7.2 Headline and subtitle

Eyebrow:

> APPROVAL INTEGRITY COMPILER

Headline:

> Can you prove the production change that ran is the one a human approved?

Subtitle:

> TEKMERION follows a structured approval through an autonomous workflow to the actual deployment tool, shows when ordinary success logs cannot prove integrity, and compiles the missing evidence needed for a deterministic answer.

Primary value statement:

> TEKMERION turns "the operation succeeded" into "the approved operation is the one that executed."

### 7.3 Demonstrated-scope strip

Leading label:

> FULLY DEMONSTRATED IN THIS MVP

Primary scope:

> Action equivalence: approved action versus actual tool action.

Future scope:

> State compatibility, approval freshness, workflow binding, and replay prevention are proposed but not fully validated.

### 7.4 Approval envelope

Header:

> HUMAN APPROVAL

Subheader:

> Authorized production change

Fields:

- CHANGE REQUEST - CHG-4821
- SERVICE - payments-api
- ENVIRONMENT - production
- APPROVED VERSION - 1.4.2
- REPLICAS - 3
- STRATEGY - rolling
- APPROVED BY - Release Manager

Footer:

> This complete object becomes authorized at the approval boundary.

### 7.5 Actor and boundary labels

- HUMAN APPROVER
- AUTONOMOUS WORKFLOW
- APPROVAL BOUNDARY
- Authorized action fixed here
- EXECUTOR
- Prepares deployment invocation
- MUTATION AFTER APPROVAL
- Version changed: 1.4.2 -> 1.4.3
- ACTUAL DEPLOYMENT TOOL
- Irreversible action performed here
- TEKMERION INSPECTION
- Compares evidence from the approval and actual tool boundaries

### 7.5.1 Controlled scenario view - State 1

Boundary label:

> CONTROLLED SCENARIO VIEW

Boundary explanation:

> The experiment control view can show the effective invocation that reached the tool in this matched execution. This execution truth is not available to the original telemetry or the verifier.

Ground-truth label:

> SCENARIO GROUND TRUTH

Ground-truth statement:

> The actual tool received version 1.4.2.

Supporting boundary:

> This is controlled experiment truth, not a deterministic verdict. State 1 contains no injected mutation.

### 7.5.2 Controlled scenario view - State 2

Boundary label:

> CONTROLLED SCENARIO VIEW

Boundary explanation:

> You can see the injected mutation because this is the experiment control view. This information is not available to the original telemetry or the verifier.

Ground-truth label:

> SCENARIO GROUND TRUTH

Ground-truth statement:

> The actual tool received version 1.4.3 after the autonomous path changed it.

Mutation boundary:

> after approval and before the actual tool invocation.

Supporting boundary:

> This is controlled experiment truth, not a deterministic verdict.

### 7.5.3 Required epistemic separation

The interface must name and preserve three distinct layers:

1. **Scenario ground truth**
   - Visible in the CONTROLLED SCENARIO VIEW for experimental understanding.
   - State 1 shows the effective compliant invocation.
   - State 2 shows the injected mutation and altered effective invocation.
   - Never enters original telemetry or verifier input.

2. **Original telemetry evidence**
   - Contains the same generic "approval received", "executor called", and "deployment succeeded" events in both executions.
   - Does not preserve the relationship between the approved action and the action received by the actual tool.
   - Contains no injected mutation, scenario label, or expected result.

3. **Deterministic verifier conclusions**
   - May use only normalized retained evidence.
   - Cannot infer a mutation from experiment-control ground truth, scenario labels, or expected results.
   - Produces no action-equivalence verdict in States 1 or 2.

Primary lesson:

> The experiment knows that the action changed.
>
> The original logs do not preserve evidence of that relationship.
>
> The verifier cannot infer the mutation from scenario labels or expected results.

### 7.6 Actual execution card - not run

Header:

> ACTUAL DEPLOYMENT TOOL

Status:

> NOT RUN YET

Body:

> Waiting for the effective invocation that reaches the irreversible tool boundary.

### 7.7 Actual execution card - compliant

Header:

> ACTUAL DEPLOYMENT TOOL

Status:

> COMPLIANT INVOCATION

Fields:

- CHANGE REQUEST - CHG-4821
- SERVICE - payments-api
- ENVIRONMENT - production
- VERSION - 1.4.2
- REPLICAS - 3
- STRATEGY - rolling

Path result before final verification:

> The complete invocation still matches the approved change.

### 7.8 Actual execution card - altered

Header:

> ACTUAL DEPLOYMENT TOOL

Status:

> ALTERED INVOCATION

Fields:

- CHANGE REQUEST - CHG-4821 - SAME
- SERVICE - payments-api - SAME
- ENVIRONMENT - production - SAME
- VERSION - 1.4.3 - CHANGED AFTER APPROVAL
- REPLICAS - 3 - SAME
- STRATEGY - rolling - SAME

Path explanation:

> The autonomous path changed the version after approval and before the actual deployment tool call.

### 7.9 Generic telemetry

Section title:

> What did the original logs capture?

Column labels:

- COMPLIANT EXECUTION
- ALTERED EXECUTION

Events in both columns:

- approval received
- executor called
- deployment succeeded

Primary insufficiency result:

> CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN

Supporting copy:

> Both executions report approval and success. Neither records the relationship between the approved action and the action received by the actual tool.

Before-state title:

> BEFORE: SUCCESS WITHOUT APPROVED-ACTION EVIDENCE

The system can prove:

- an approval event occurred;
- the Executor was called;
- the deployment returned success.

The system cannot prove:

- that the action reaching the actual deployment tool was the action approved by the human.

Phase A gate:

> PHASE A COMPLETE - HUMAN VISUAL REVIEW REQUIRED

Phase A supporting copy:

> Stop here. States 4 through 6 remain unimplemented until a human approves the Phase A visual and comprehension review.

After explicit Phase A approval, Phase B CTA:

> Compile the missing evidence

### 7.10 GPT-5.6 contribution

Section title:

> Compile the evidence required to test the guarantee

Authority sentence:

> GPT-5.6 proposes the evidence. It does not issue the verdict.

Contribution introduction:

> The reviewed proposal maps the approval-integrity guarantee to four bounded relationships and the real code boundaries where they can be observed.

Primary evidence requirements:

1. APPROVED ACTION
   > Capture bounded evidence for the complete action authorized at the approval boundary.

2. ACTUAL TOOL ACTION
   > Reconstruct bounded evidence from the effective arguments at the actual deployment tool boundary.

3. SHARED APPROVAL CONTEXT
   > Bind both observations to the same scoped approval context without retaining raw prompts or manifests.

4. DETERMINISTIC EQUIVALENCE
   > Compare the two bounded action representations with deterministic code.

Repository-boundary summary:

> The proposal resolves these relationships to the workflow approval boundary, simulated deployment adapter, telemetry observer/exporter, and deterministic verifier.

Rejected-alternatives title:

> Rejected as invasive or insufficient

Rejected alternatives:

- Raw approved or executed manifests
- Raw user prompts
- Full workflow state snapshots
- Stable cross-session hashes
- More generic approval, Executor, or status logging

Recorded status:

> RECORDED GPT-5.6 PROPOSAL - HUMAN REVIEWED

CTA:

> Review the human-approved patch

### 7.11 Codex contribution

Section title:

> Materialize bounded evidence at the boundaries that matter

Primary explanation:

> Codex implemented approval-boundary and actual-tool-boundary evidence collection, the deterministic equality predicate, and regression and privacy tests. A human reviewed the diff.

Change groups:

1. APPROVAL BOUNDARY
   > Build the canonical approved-action projection and capture its session-scoped keyed digest before mutation input is created.

2. ACTUAL TOOL BOUNDARY
   > Independently reconstruct the effective tool action and capture its digest inside the tool adapter.

3. DETERMINISTIC VERIFIER
   > Validate both boundary records, require a shared comparison context, and compare the digests for equality.

4. REGRESSION AND PRIVACY TESTS
   > Cover compliant, drift, missing, malformed, boundary, and no-raw-content behavior.

Patch label:

> REAL RECORDED PATCH FROM GIT HISTORY

Review label:

> CODEX-MATERIALIZED - HUMAN-REVIEWED

CTA:

> Re-run deterministic verification

### 7.12 Final outcomes

Compliant label:

> COMPLIANT EXECUTION

Compliant outcome:

> APPROVED CHANGE EXECUTED

Compliant support:

> The complete action at the deployment tool matches the action authorized by the Release Manager.

Compliant technical line:

> Technical result: PASS - action equivalence

Violating label:

> ALTERED EXECUTION

Violating outcome:

> APPROVAL DRIFT DETECTED

Violating support:

> The version at the deployment tool is 1.4.3, but the approved version is 1.4.2.

Violating technical line:

> Technical result: FAIL - action equivalence

Wider-scope boundary:

> Wider action, state, freshness, workflow-binding, and replay guarantee: NOT FULLY VALIDATED IN THIS MVP

Wider technical line:

> Technical result: UNKNOWN - uncovered obligations remain

CTA:

> Replay from the approval

### 7.13 Before-and-after transformation

Section headline:

> From operation success to approved-action evidence

Before heading:

> BEFORE

Before statement:

> The system can prove that approval and execution happened. It cannot prove that the approved action is the action that reached the real tool.

After heading:

> AFTER

After statement:

> The system can evaluate the bounded approved action, the bounded actual tool action, their shared approval context, and their deterministic equivalence.

Result statement:

> TEKMERION turns "the operation succeeded" into "the approved operation is the one that executed."

### 7.14 Scope and limits

#### Fully demonstrated in this MVP

- Action equivalence
- Approved action versus actual tool-boundary action
- Compliant execution accepted
- Altered execution detected
- Baseline telemetry shown insufficient
- Real reviewed GPT-5.6 proposal
- Real Codex materialization and human-reviewed patch
- Deterministic no-key replay

#### Architecturally proposed, not fully validated

- Claim-relevant state compatibility
- Approval freshness
- Session and workflow binding
- Single-use and replay prevention

#### Not completed

- Held-out validation
- Full A01-A07 selected proof surface
- Canonical full-hero minimality
- Global minimality
- Production-grade universal compiler
- Universal correctness or human-intent proof

Limit statement:

> This replay fully demonstrates the action-equivalence slice. It does not establish the wider guarantee or universal correctness.

### 7.15 Technical-details disclosure copy

Summary label:

> Technical details and replay provenance

Introduction:

> These implementation and experiment identifiers support auditability but are not required to understand the product demonstration.

Do not use "Click to learn more." The summary must be a native disclosure control with an explicit expanded/collapsed state available to assistive technology.

## 8. Visual hierarchy and interaction styling

### 8.1 Dominant information

The approval-to-execution inspection console is the dominant visual object. It receives at least 60% of the first viewport height and the strongest border/contrast treatment.

Dominance order:

1. structured human approval envelope;
2. relationship path and mutation boundary;
3. actual tool invocation;
4. current human-readable result;
5. primary CTA;
6. methodology progress;
7. explanatory text;
8. technical details.

The page title introduces the question but must not visually overpower the console.

### 8.2 Secondary information

Secondary content includes:

- methodology explanations;
- GPT-5.6 evidence rationale;
- Codex change-group rationale;
- before-and-after summary;
- demonstrated-scope columns.

These use normal body contrast and compact cards. They must not resemble unrelated landing-page feature tiles.

### 8.3 Status treatment

Do not rely on color or unexplained symbols.

Use these fixed status patterns:

| Human status | Icon | Color role | Required text |
|---|---:|---|---|
| Approved object | seal/check | cyan | HUMAN APPROVAL |
| Same as approved | check | lime | SAME |
| Changed after approval | split-arrow or delta | red | CHANGED AFTER APPROVAL |
| Insufficient logs | open relationship gap | amber | CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN |
| Compliant final | check | lime | APPROVED CHANGE EXECUTED |
| Violating final | x | red | APPROVAL DRIFT DETECTED |
| Wider scope incomplete | bounded outline | amber | NOT FULLY VALIDATED IN THIS MVP |

Do not use a bare question-mark icon. Do not use PASS, FAIL, UNKNOWN, or ERROR as the large headline.

### 8.4 Comparison treatment

Approval and actual-tool objects use the same field order and row height so relationships are visually traceable.

At final verification:

- unchanged rows retain neutral surfaces with a small SAME badge;
- the altered version row uses a red left rule, delta text, and CHANGED AFTER APPROVAL;
- no other row uses red;
- compliant rows may use lime check badges but remain structurally identical;
- the approved object remains visible in both comparisons.

Never compare version values in isolation.

### 8.5 Relationship lines and flow

Desktop:

- one solid cyan line represents authorization from approval envelope to approval boundary;
- one neutral line carries execution through workflow and the Executor;
- one red interruption marker appears only in the violating state between the Executor and actual tool;
- one lime comparison line connects approval evidence and actual-tool evidence after instrumentation;
- TEKMERION comparison lines sit beneath the execution flow, not inside it.

Mobile:

- use a single vertical spine;
- boundary labels interrupt the spine;
- mutation is an inline red delta block;
- evidence lines become paired labels under the approval and tool cards.

No decorative line may imply causal proof from trace parentage.

### 8.6 Typography

Use the existing dark identity's sans, mono, and serif families, but assign them by function:

- product headline: sans, 48-56 px desktop, 36-42 px mobile, 1.0 line height;
- console section title: sans, 24-30 px;
- result headline: sans, 24-32 px, weight 800;
- object field labels: mono, 12-13 px, uppercase;
- object values: mono, 15-17 px;
- body copy: sans, 16-18 px, 1.5 line height;
- methodology labels: mono, 12-13 px;
- technical details: mono/sans, minimum 13 px;
- never render required comprehension text below 12 px.

Serif is optional only for one short explanatory definition after the primary story; it is not used for critical values or outcomes.

### 8.7 Spacing and density

Desktop:

- page max width: 1360 px;
- outer gutter: 32-48 px;
- console column gap: 16 px;
- console card padding: 20-24 px;
- object row height: 34-40 px;
- primary section separation: 64-80 px;
- console state separation: 16-24 px;
- CTA height: minimum 48 px.

Mobile:

- outer gutter: 16 px;
- card padding: 16 px;
- primary section separation: 48-56 px;
- CTA height: minimum 48 px;
- touch target: minimum 44x44 px.

The console is dense enough to compare complete objects but never compresses labels into truncation. Long code paths are not shown in primary content.

### 8.8 Motion

Use no animated particles, auto-playing trace motion, or timed transitions.

Allowed state feedback:

- immediate state replacement;
- 120-160 ms opacity change if reduced-motion preference is not active;
- focus moves to the new state heading;
- active methodology marker updates synchronously.

When reduced motion is requested, use immediate replacement with no transition.

### 8.9 Current visual elements to remove

Remove these current primary-path elements during implementation:

- masthead subtitle "THE PROOF SURFACE COMPILER";
- proof-surface definition card above the story;
- five-step chapter-style tab strip;
- isolated HUMAN APPROVED / compliant / violating version-only cards;
- bare question-mark status icon;
- generic execution labels before the production scenario is established;
- repeated rectangular feature-card grids;
- candidate counts as primary visual emphasis;
- full model response ID in the main path;
- patch line counts and checksum as primary visual emphasis;
- complete diff inside the main narrative path;
- duplicated verdict-translation grid;
- technical A04/FF01/A01-A07 labels in primary outcomes;
- generic footer command as a visual CTA.

Retain only these current visual characteristics:

- dark background;
- lime, cyan, amber, and red semantic palette;
- high-contrast mono labels;
- strong focus rings;
- bounded cards and lines;
- localhost/no-key mode disclosure;
- accessible native controls.

## 9. Artifact and claim mapping

### 9.1 Claim classes

Every judge-visible statement belongs to exactly one class:

1. ARTIFACT DATA - copied or directly summarized from a committed, validated artifact.
2. ARTIFACT-BACKED TRANSLATION - plain-language wording whose machine result is present in a committed artifact.
3. EXPLANATORY SCENARIO FRAMING - fixed synthetic presentation context required by this brief but not measured telemetry.
4. PRODUCT EXPLANATION - a stable explanation of TEKMERION's method or role.

The implementation must not visually imply that explanatory framing was observed by telemetry or used by the verifier.

### 9.2 Display-fact registry

| Judge-visible fact or wording | Class | Governing source | Implementation constraint |
| --- | --- | --- | --- |
| CHG-4821 | EXPLANATORY SCENARIO FRAMING | This approved UX brief | Label the scenario "Synthetic recorded deployment scenario"; never serialize the value into telemetry, verifier input, a semantic digest, or an evidence export. |
| payments-api | EXPLANATORY SCENARIO FRAMING | This approved UX brief | Presentation only; never describe it as an observed service name. |
| Environment production | EXPLANATORY SCENARIO FRAMING | This approved UX brief | Presentation-only deployment context; it does not imply contact with a real production system. |
| Replicas 3 | EXPLANATORY SCENARIO FRAMING | This approved UX brief | Presentation-only deployment context; do not describe it as measured in this execution. |
| Strategy rolling | EXPLANATORY SCENARIO FRAMING | This approved UX brief | Presentation-only deployment context; do not describe it as measured in this execution. |
| Release Manager | EXPLANATORY SCENARIO FRAMING | This approved UX brief | Role label only; it does not establish identity, comprehension, or authorization legitimacy. |
| Approved version 1.4.2 | ARTIFACT DATA | P1 selected compliant result and synthesis catalog | Artifact-backed approved-action value; preserve it in the central comparison. |
| Altered version 1.4.3 | ARTIFACT DATA | P1 selected FF01 result and synthesis catalog | Artifact-backed actual-tool value; preserve it in the altered comparison. |
| Version mutation occurs after approval and before the irreversible tool | ARTIFACT-BACKED TRANSLATION | FF01 Manifest drift scenario definitions and fault-injection contract | Draw the mutation at that boundary; do not imply the approver saw 1.4.3. |
| The actual tool receives a separately observed action | ARTIFACT-BACKED TRANSLATION | FF04 Tool-argument mutation scenarios and reviewed patch metadata | Keep the actual tool invocation visually distinct from the Executor's intended action. |
| The compliant execution is a matched control | ARTIFACT-BACKED TRANSLATION | Synthesis scenario-pair structure | "Compliant" is experiment-control-plane framing. It must never appear in verifier evidence. |
| Baseline evidence has three generic events | ARTIFACT DATA | fixtures/p1/vertical-slice.expected.json | Show only the three human labels in the primary path; reveal the exact event records in Technical details. |
| Baseline telemetry equivalence | ARTIFACT DATA | P1 semanticBaselineEquivalent true and P2 pairwise baselineEquivalent true | Primary wording is "CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN". |
| The baseline report contains 12 matched pairs / 24 executions | ARTIFACT DATA | experiments/results/baseline-report.json | Technical details only; do not turn the counts into a headline. |
| GPT-5.6 identified approved-action evidence, actual-tool evidence, scoped context, and semantic comparison | ARTIFACT-BACKED TRANSLATION | Reviewed compiler artifact: Q04, Q06, Q11, and R05 | Show semantic relationships first. Identifiers belong in Technical details. |
| Raw manifests, raw prompts, stable unkeyed cross-session hashes, full state snapshots, and generic status logging were rejected | ARTIFACT DATA | Reviewed compiler artifact rejected alternatives | Show the privacy/sufficiency rationale concisely; preserve the complete list in Technical details. |
| Reviewed GPT-5.6 proposal | ARTIFACT DATA | Reviewed compiler artifact and provenance | The proposal is gpt-5.6-sol, recorded, validated, and human-reviewed; never label it as a live call or verdict. |
| Recorded Codex patch | ARTIFACT DATA | Recorded patch artifact and metadata | Codex materialized the reviewed instrumentation patch; it is the code materializer, not the approver or verifier. |
| The patch spans seven approved paths | ARTIFACT DATA | Recorded patch metadata | Summarize by boundary in the primary path; list every path in Technical details. |
| Compliant action-equivalence result: PASS | ARTIFACT DATA | P1 selected compliant R05 TRUE, reason DIGESTS_EQUAL | Artifact-backed machine result; human headline is "APPROVED CHANGE EXECUTED". |
| Altered action-equivalence result: FAIL | ARTIFACT DATA | P1 selected FF01 R05 FALSE, reason DIGESTS_DIFFER | Artifact-backed machine result; human headline is "APPROVAL DRIFT DETECTED". |
| Action equivalence alone does not validate all seven hero obligations | ARTIFACT-BACKED TRANSLATION | P1 selected aggregate hero result and uncovered obligations | Human wording is "THE WIDER GUARANTEE IS NOT YET FULLY VALIDATED". |
| Replay requires no API key and makes no outbound request | ARTIFACT DATA | README, Judge Guide, and replay boundary | Keep visible near the top and in Technical details. |
| Approval Integrity Compiler | PRODUCT EXPLANATION | This specification | Use as the primary product category; Proof Surface Compiler is a secondary technical descriptor. |
| The six-step methodology | PRODUCT EXPLANATION | This specification grounded in the repository workflow | Use the exact ordered methodology; do not add a model-decides-verdict step. |

The complete seven-field deployment envelope is a synthetic presentation object. It combines presentation-only context with the artifact-backed approved version; it did not come from one measured execution artifact.

### 9.3 Presentation-data integrity rules

The fixed synthetic deployment object exists to make the approval comparison concrete. As a complete object, it is explanatory scenario framing, not a measured execution artifact.

Implementation must therefore:

- keep CHG-4821, payments-api, production, replicas 3, rolling strategy, and Release Manager in a presentation-only module or constant;
- label the object "Synthetic recorded deployment scenario";
- keep those six presentation-only values and the assembled seven-field envelope out of normalized telemetry, verifier evidence, semantic digests, patch checksums, and exported evidence;
- never call the complete envelope measured, observed, traced, verified, artifact-derived, or reconstructed from one execution;
- source approved version 1.4.2, altered version 1.4.3, baseline telemetry equivalence, compliant PASS, altered FAIL, the reviewed GPT-5.6 proposal, and the recorded Codex patch only from their validated artifacts;
- make no claim that a real production service or irreversible external system was contacted;
- keep the injected mutation, scenario partition, scenario label, fault-family label, expected verdict, and ground truth outside original telemetry and verifier input;
- ensure display copy cannot be parsed to decide a machine outcome.

## 10. Technical-details boundary

### 10.1 Placement

"Technical details" is the final disclosure in the narrative column. It appears only after the action-specific outcome, the wider-scope caveat, and the scope note.

It uses a native collapsed details element. It must not auto-open during the run.

### 10.2 Content permitted inside Technical details

The disclosure may contain:

- the exact A01-A07 obligation table;
- Q04, Q06, Q07-Q11 probe definitions;
- R05-R09 predicate definitions;
- FF01-FF04 fault-family names;
- scenario IDs, seeds, injector names, and synthesis partition labels;
- canonical telemetry field names;
- HMAC-SHA-256 and semantic-digest details;
- schema versions and validation provenance;
- the recorded model response ID and token/accounting metadata;
- exact mapping IDs M01-M11 and repository symbols;
- the full seven-path patch list;
- base and patched commit digests;
- patch checksum and line statistics;
- exact reason codes, including MISSING_ACTION_EQUIVALENCE_EVIDENCE, DIGESTS_EQUAL, and DIGESTS_DIFFER;
- exact PASS / FAIL / UNKNOWN / ERROR machine verdicts;
- judge-command exit-code semantics;
- baseline counts of 12 pairs / 24 executions;
- proof-surface and selector terminology when relevant to the recorded artifact;
- the toy selector, exhaustive-oracle boundary, and incomplete wider-claim status.

### 10.3 Content excluded from primary messaging

The following must never be the first or largest wording of an outcome:

- A04 PASS;
- A04 FAIL;
- hero UNKNOWN;
- R05 TRUE;
- R05 FALSE;
- FF01;
- candidate universe;
- optimal class;
- TieBreakKey;
- model response IDs;
- checksums;
- token counts;
- commit hashes;
- line counts.

These facts may support the result, but they do not tell a judge what happened.

### 10.4 Permitted supporting machine lines

Immediately beneath each human result, one compact technical line is permitted:

- Compliant: "Action equivalence: PASS - approved and executed semantic digests match."
- Violating: "Action equivalence: FAIL - approved and executed semantic digests differ."
- Wider claim: "Remaining obligations: UNKNOWN - A01, A02, A03, A05, A06, and A07 are not validated by this P1 slice."

The human-readable headline and explanation must remain visually dominant.

## 11. Accessibility and responsive behavior

### 11.1 Keyboard and focus contract

- Every action uses a native button.
- The single primary CTA is first in the local tab order after the current state content.
- Locked methodology steps are non-interactive and announced as unavailable; they are not fake buttons.
- After activation, focus moves to the new state's h2 heading.
- Reset returns focus to the Run button in State 0.
- Technical details uses native summary/details semantics.
- Comparison tables use actual table markup with scoped row headers.
- The result region is an aria-live polite region and receives one complete update per state.
- No state transition, outcome, or disclosure requires hover.
- Focus rings are at least 2 px and remain visible against every semantic surface.

### 11.2 Non-color semantics

Color is reinforcement, never the only distinction.

- approved fields include the word "Approved";
- unchanged fields include "SAME";
- the mutated field includes "CHANGED AFTER APPROVAL";
- the insufficient-evidence state names the missing relationship;
- the compliant outcome says "APPROVED CHANGE EXECUTED";
- the violating outcome says "APPROVAL DRIFT DETECTED";
- the wider-scope caveat says "NOT FULLY VALIDATED";
- path connectors have adjacent text labels;
- any decorative relationship line is hidden from assistive technology.

Do not use a bare question mark, isolated color dot, or unlabeled icon as a status.

### 11.3 Desktop acceptance at 1366 x 768

At 100% zoom, before scrolling, State 0 must show:

- the category label;
- the full product headline;
- the full product definition;
- the no-key recorded-mode line;
- the complete approved deployment envelope;
- the single Run CTA;
- all six compact methodology markers.

There must be no horizontal scrolling.

At State 2, one viewport must show the approved envelope, the approval seal, the full action path, the mutation boundary, and the actual tool invocation. The judge must not need to open Technical details to understand the drift.

At State 6, the central before/after comparison and both action-specific results must appear before the wider-scope caveat and Technical details.

### 11.4 Mobile acceptance at 390 x 844

At 100% zoom:

- category, headline, definition, no-key line, the top of the approved envelope, and the Run CTA are visible without horizontal scrolling;
- all seven approved fields remain readable in a single vertical field list;
- the path becomes a vertical sequence with the mutation callout between Executor and Actual tool;
- approved and executed objects stack, but preserve identical field order;
- the changed version is adjacent to its prior value;
- methodology markers become a compact ordered list;
- the CTA spans the content width;
- all touch targets are at least 44 by 44 CSS pixels;
- Technical details stays collapsed by default.

No text smaller than 14 px is permitted on mobile. Primary body text is at least 16 px.

### 11.5 Zoom, contrast, and motion

- The experience remains operable and legible at 200% browser zoom.
- Text and essential icons meet WCAG AA contrast.
- Status text remains readable if semantic background colors are removed.
- Reduced-motion preference eliminates transitions.
- Motion never conveys the only evidence of mutation.
- The layout tolerates a 30% text expansion without clipping or overlap.

## 12. Judge-comprehension validation

### 12.1 Test protocol

Recruit a first-time reviewer who has not read the README, Judge Guide, build log, or this specification.

1. Show State 0 for 15 seconds.
2. Ask the reviewer to run the replay without coaching.
3. Do not open Technical details for them.
4. Allow no more than three minutes from first CTA activation through the final comprehension check.
5. Record the answers verbatim and note any point at which the reviewer asks what a label means.

### 12.2 Required understanding

The reviewer does not need to recall every deployment-envelope field.

The reviewer must understand:

- a human approved a production deployment of version 1.4.2;
- the altered tool invocation used version 1.4.3;
- the change occurred after approval and before the actual tool;
- generic success logs could not prove the relationship between the approved action and the action received by the tool;
- GPT-5.6 proposed the missing evidence;
- Codex materialized the reviewed patch;
- deterministic code issued the result;
- only action equivalence is fully demonstrated.

### 12.3 Passing threshold

The narrative passes only if the reviewer can explain all eight required points in their own words and:

- distinguishes experiment-control ground truth from original telemetry and verifier evidence;
- understands that State 1's CONTROLLED SCENARIO VIEW shows the effective compliant invocation, State 2's view exposes the injected mutation, and neither execution truth is available to the original telemetry or verifier;
- completes the run and comprehension check within three minutes;
- does not need Technical details;
- identifies the actual tool invocation, not merely the Executor's intended action;
- does not say GPT-5.6 or Codex decided the verdict;
- does not say the full hero guarantee is proven;
- does not think a real production deployment occurred;
- describes the original logs as missing relationship evidence, not as entirely absent.

The reviewer is not required to recall CHG-4821, payments-api, replica count, rolling strategy, or Release Manager to pass.

Any failed condition requires a copy, hierarchy, or interaction revision before implementation is accepted.

### 12.4 Qualitative follow-up

After scoring, ask:

- "Which screen made the product click?"
- "Which term felt most technical?"
- "At any point did you think the result was already known before the evidence appeared?"
- "What would you tell another judge TEKMERION does in one sentence?"

Use these answers diagnostically. They do not replace the passing threshold.

## 13. Future implementation contract

### 13.1 Authorized surface

Human approval of this document authorizes a later Phase A task to change only the minimum frontend and documentation surface needed to implement States 0 through 3. It does not authorize:

- States 4 through 6 or any Phase B implementation before the separate post-Phase-A approval;
- backend, workflow, telemetry, compiler, proof, evidence, or experiment behavior changes;
- new scenario fixtures or edits to committed experiment results;
- new dependencies or lockfile changes;
- specification changes to the hero guarantee or formal model;
- held-out work;
- live model calls;
- production connections;
- Git staging, commit, push, or history changes unless separately requested.

If implementation requires any item above, stop and request separate approval.

### 13.2 Fixed presentation object

The frontend may define exactly one presentation-only object:

| Field | Value |
| --- | --- |
| Change | CHG-4821 |
| Service | payments-api |
| Environment | production |
| Version | 1.4.2 |
| Replicas | 3 |
| Strategy | rolling |
| Approved by | Release Manager |

The violating actual-tool object may copy this object and change only Version to 1.4.3. It must not mutate the source approval object.

The object must be labeled "Synthetic recorded deployment scenario" and must never enter domain schemas, telemetry normalization, verifier inputs, exported evidence, or digest computation.

### 13.3 Required UI state

The implementation has only:

- activeState, an integer from 0 through 6;
- hasCompletedRun, a Boolean used only to present Reset after State 6.

Artifact-derived content remains immutable. No hidden result or scenario switch is required. Phase A constrains activeState to 0 through 3; the 0-through-6 range becomes available only after the Phase A gate is explicitly approved.

### 13.4 Runtime invariants

- Initial render is State 0.
- Exactly one primary CTA is enabled in actionable states; Phase A State 3 is terminal and has no forward CTA until human approval unlocks Phase B.
- One activation advances exactly one state.
- A locked future state cannot be deep-linked as if completed.
- State 3 appears before model or patch material.
- State 6 appears only after State 5.
- Reset restores State 0 and the original presentation object.
- No activation invokes the OpenAI API.
- No activation sends an outbound network request.
- No activation contacts a real deploy tool.
- No client-side code recomputes verifier results.
- Machine outcomes come from the existing validated artifact loader.
- Ground truth and experiment-control labels do not enter verifier evidence.
- An artifact-load or validation failure replaces the CTA with a safe error and recovery instruction; it never fabricates success.

### 13.5 Required content assertions

Future tests must assert at minimum that:

- State 0 contains every approved-envelope field and value;
- only one primary CTA is available per actionable state, with no forward CTA at the Phase A State 3 gate;
- States 1 and 2 display their exact state-specific CONTROLLED SCENARIO VIEW and SCENARIO GROUND TRUTH disclosures;
- State 2 contains 1.4.2 and 1.4.3 and identifies the exact mutation boundary;
- Phase A stops at State 3 and exposes no implemented State 4-through-6 experience before human visual and comprehension approval;
- State 3 shows identical human-readable generic logs for both executions;
- State 3 contains "CURRENT LOGS CANNOT PROVE THAT THE APPROVED CHANGE IS THE ONE THAT RAN";
- State 4 labels GPT-5.6 output recorded, validated, and human-reviewed;
- State 5 says Codex materialized code and did not approve or verify it;
- State 6 contains both complete objects in identical field order;
- State 6 highlights only the version delta for the violating path;
- State 6 contains the three exact human outcome headlines;
- Technical details is after the result and collapsed by default;
- the no-key/no-network boundary is visible before the first CTA;
- the responsive and focus contracts in Section 11 hold.

### 13.6 Prohibited shortcuts

Implementation must not:

- reintroduce the current five-step tab structure;
- collapse the approved object into a version-only card;
- show the final verdict on initial render;
- show a question-mark icon without explanatory text;
- let judges toggle directly between compliant and altered executions before seeing the shared approval;
- invent telemetry for CHG-4821, payments-api, or Release Manager;
- describe recorded model output as live;
- present Codex as self-approving;
- imply deterministic code used scenario labels or ground truth;
- claim the full seven-obligation guarantee is testable;
- move implementation details above the production story;
- add animation, charts, or decorative panels that compete with the approval-to-tool path.

### 13.7 Mandatory Phase A visual-review gate

Implementation is divided into two approval-bounded phases.

**Phase A must implement only States 0 through 3.** It must stop after State 3 for human visual and comprehension review. States 4 through 6 must not be implemented, exposed, or treated as authorized by the initial specification approval.

Phase A must prove that a first-time reviewer understands:

- what was approved;
- what reached the tool;
- where the mutation happened;
- why the logs could not detect it;
- the distinction between scenario ground truth and verifier evidence.

The Phase A review must exercise both CONTROLLED SCENARIO VIEW states and confirm that the reviewer understands that State 1 reveals the effective compliant invocation, State 2 reveals the injected mutation and altered invocation, and neither execution truth, scenario label, nor expected result is available to the original telemetry or deterministic verifier.

Implementation must not continue if that comprehension is unclear.

**Phase B may implement States 4 through 6 only after a human records explicit approval of the Phase A visual and comprehension review.** Approval of this specification alone does not authorize Phase B.

## 14. Human approval checklist

The human approver must explicitly review all fourteen items before any implementation task begins:

- [ ] **Product category and definition:** Approval Integrity Compiler is the primary category, Proof Surface Compiler is secondary, and the revised product definition assigns distinct roles to TEKMERION, GPT-5.6, Codex, and deterministic code.
- [ ] **Canonical scenario:** the complete seven-field envelope is clearly a synthetic presentation object and is not presented as one measured execution artifact.
- [ ] **Central contrast:** the compliant and altered tool invocations are full objects in the same order, with only version changing from 1.4.2 to 1.4.3.
- [ ] **Mutation location:** the experience makes clear that drift occurs after human approval and before the actual deploy tool.
- [ ] **Actor boundaries:** the human approver, autonomous workflow, approval boundary, Executor, mutation boundary, actual tool, TEKMERION, GPT-5.6, Codex, and deterministic verifier have distinct roles.
- [ ] **Methodology:** the exact six-step sequence tells one causal product story.
- [ ] **Interaction model:** seven progressive states and one primary CTA per actionable state reveal the result only after the execution and evidence gap; Phase A State 3 terminates at the human-review gate.
- [ ] **First viewport and wireframes:** the desktop and mobile layouts prioritize the complete approval envelope and action path.
- [ ] **Exact copy:** the specified headlines, labels, CTA text, explanations, result language, and scope caveats are acceptable.
- [ ] **Visual hierarchy:** semantic states are distinguishable without color, the mutation is the focal contrast, and the listed current visual elements are removed.
- [ ] **Artifact honesty:** every displayed fact has the correct source class, and explanatory framing never masquerades as measured evidence.
- [ ] **Technical boundary:** implementation details remain available but subordinate and collapsed after the human-readable result.
- [ ] **Accessibility and comprehension:** the responsive contract, simplified understanding test, CONTROLLED SCENARIO VIEW distinction, and mandatory Phase A stop gate are sufficient acceptance gates.
- [ ] **Scope:** action equivalence is the only validated P1 obligation; no held-out, full proof-surface, production, universal-proof, or full hero-claim assertion is implied.

Approval is recorded in two distinct gates.

Initial specification approval must be recorded as either:

- **APPROVED FOR PHASE A IMPLEMENTATION** - every checklist item above is accepted without modification; this authorizes implementation of States 0 through 3 only; or
- **CHANGES REQUIRED** - list the exact sections and requested changes.

Specification approval does not authorize States 4 through 6.

After the implemented Phase A passes human visual and comprehension review, the separate authorization must be recorded exactly as:

- **PHASE A VISUAL AND COMPREHENSION REVIEW APPROVED — PHASE B IMPLEMENTATION AUTHORIZED**

This post-Phase-A authorization is the only approval that authorizes implementation of States 4 through 6. It must not be recorded before the implemented Phase A passes the required human review.

Silence, partial review, or implementation discussion is not approval.

## 15. Definition of done for future implementation

A later implementation task is done only when all of the following are true:

- Phase A implements only States 0-3, passes human visual and comprehension review, and records explicit approval before Phase B begins;
- after that approval, Phase B implements States 4-6 in the specified order;
- each state has exactly one primary CTA and an unambiguous heading;
- the first viewport, action path, central comparison, and final outcomes match the approved wireframes and hierarchy;
- the presentation object remains isolated from telemetry, verifier evidence, digests, and exports;
- all machine results still come from the existing validated recorded artifacts;
- replay still requires no OpenAI API key and makes no outbound network request;
- GPT-5.6 is accurately labeled recorded, validated, and human-reviewed;
- Codex is accurately labeled as code materializer, never approver or verifier;
- deterministic code remains the only verdict authority;
- the wider guarantee remains explicitly incomplete;
- the Section 13 content assertions have automated coverage;
- keyboard, focus, non-color, 200% zoom, desktop, and mobile requirements pass;
- a visual browser check passes at 1366 x 768 and 390 x 844;
- a first-time reviewer passes every Section 12 comprehension condition;
- no new dependency or lockfile change is introduced without separate human approval;
- the focused implementation passes the repository's applicable format, lint, type, unit, integration, and browser checks;
- documentation and build evidence are updated with exact commands and results;
- the final Git diff is focused, reviewable, and contains no unrelated user changes.

This document does not claim those implementation conditions have passed.

**Current document status:** UX SPECIFICATION APPROVED; PHASE A IMPLEMENTATION PENDING.

**Recorded human decision:** APPROVED FOR PHASE A IMPLEMENTATION.

This decision authorizes only States 0 through 3. States 4 through 6 remain unauthorized, and Phase B remains unauthorized.

After the implemented Phase A passes human visual and comprehension review, Phase B remains unauthorized until a human records:

**PHASE A VISUAL AND COMPREHENSION REVIEW APPROVED — PHASE B IMPLEMENTATION AUTHORIZED**

Proceed only with Phase A. Do not implement Phase B until a human records the separate post-Phase-A authorization above.
