# Editorial updates

The public catalogue is a curriculum, not a collection of essays. Each question should test one interview skill. Use natural French, a direct answer, an optional deeper explanation of a concrete trade-off, and verify against relevant primary documentation (keep the references in editorial notes, not in every learner-facing answer). Prefer a short example with an expected result to generic best-practice lists. State the product/runtime version when a claim depends on it. Do not publish invented sources, project history, benchmarks, or universal performance claims.

**English later:** preserve language-independent question and category IDs and user history. `language` currently identifies the code syntax, not a content locale. Add translated prose separately when translation is implemented; don't duplicate cards or translate unreviewed content.

## Current release candidate: 30 December 2026 — catalogue v4

182 questions in the same 12 categories and 31 sections. The release preserves every v3 ID and its category/section membership, corrects 19 existing questions (including all 11 findings of the second audit), introduces JavaScript event loop and runtime typing before Angular components and adds tokenization, embeddings and schema-constrained output before advanced AI topics, and adds 30 practical interview exercises.

- Java: JUnit boundary cases, duplicate detection, complexity and JIT warmup.
- Git: cherry-pick and reproducible bisect.
- PostgreSQL: zero-count LEFT JOIN exercise, plan-reading exercise, compatible schema expansion and backup/restoration.
- HTTP and security: browser diagnostics, lost responses and idempotency, SSRF defense, threat modeling/ownership.
- Spring and Angular: bounded HTTP clients, authorization integration tests, runtime TypeScript validation, event loop, derived signals, accessible forms.
- Architecture and distributed design: pragmatic refactoring, module ownership, upload and notification cases with explicit workload/architecture/failure modes.
- DevOps, AI, behavioral: CI diagnosis, rollout recovery, LLM foundations and realistic interview simulations.

The guarded migration `supabase/migrations/20261230005537_refactor_catalog_v4_practical_questions.sql` updates only 28 existing rows (19 content corrections and nine reordered Angular/AI cards) and inserts 30 IDs. It verifies all prior catalogue fingerprints, keeps a private content-only rollback snapshot and asserts both exact changed rows and untouched rows. The seed-derived sitemap has 195 URLs. Full English prose is still deferred; English prompt metadata is present.

Additional primary references reviewed for this release: [JUnit User Guide](https://docs.junit.org/current/user-guide/), [Java HotSpot performance](https://docs.oracle.com/en/java/javase/24/vm/java-hotspot-virtual-machine-performance-enhancements.html), [ExecutorService](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html), [Git cherry-pick](https://git-scm.com/docs/git-cherry-pick) and [bisect](https://git-scm.com/docs/git-bisect), [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html), [ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html), [backup/restore](https://www.postgresql.org/docs/current/backup.html), [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html), [OWASP SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) and [threat modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html), [Jakarta @Positive](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta.validation/constraints/positive), [Spring Boot 2.7 documentation](https://docs.spring.io/spring-boot/docs/2.7.0/reference/htmlsingle/), [Spring Security JWT](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html), [Spring REST clients](https://docs.spring.io/spring-boot/reference/io/rest-client.html), [Angular HTTP](https://angular.dev/guide/http/making-requests), [Signal Forms](https://angular.dev/guide/forms/signals/overview), [Angular accessibility](https://angular.dev/best-practices/a11y), [TypeScript narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing), [HTML event loop](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops), [Redis rate limiting](https://redis.io/docs/latest/develop/use-cases/rate-limiter/), [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/), [Kubernetes deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [GitHub Actions troubleshooting](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows), [LLM concepts](https://developers.openai.com/api/docs/concepts), [embeddings](https://developers.openai.com/api/docs/guides/embeddings) and [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs).

## Previous release: 30 December 2026 — catalogue v3

The live and seed catalogues contain 12 categories, 31 sections and 152 questions. The 112 existing IDs remain valid; 40 new learning objectives have fresh IDs. Every question contains a concise answer, a concrete example and a distinct follow-up/deep dive. The ordered foundations are Java, Git, relational modeling/SQL, HTTP and security, then Spring and Angular. Architecture, distributed design, operations and specializations follow; behavioral practice can start at any time.

The corresponding migration is `supabase/migrations/20261230003041_refactor_catalog_v3_learning_roadmap.sql`. It checks the prior catalogue digests, updates rows in place, inserts only additional IDs, never writes learner tables, and snapshots the previous catalogue into a private RLS-enabled schema. The old 295-question revision and dated patches below are historical, not instructions to reapply.

Version-sensitive claims were checked against [Java tutorials](https://dev.java/learn/), [Spring Boot](https://docs.spring.io/spring-boot/reference/), [Angular](https://angular.dev/guide/components), [PostgreSQL](https://www.postgresql.org/docs/current/), [HTTP RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), [OAuth BCP RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html), [OWASP](https://top10.owasp.org/2025/0x00_2025-Introduction/), [Redis Pub/Sub](https://redis.io/docs/latest/develop/pubsub/), [Kubernetes](https://kubernetes.io/docs/concepts/workloads/pods/probes/), [Docker](https://docs.docker.com/build/building/best-practices/), [Git](https://git-scm.com/docs), [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/) and [DORA](https://dora.dev/guides/dora-metrics/).

French is the content language. English prompts remain metadata for the future; full translations of answers and deep dives remain a separate editorial release. Code fragments illustrate contracts and selected techniques; not every fragment is a standalone application. The catalogue tests and full application check passed, but not every example was independently executed with its framework dependencies.

## Historical rollout

The reviewed TS seeds are for empty development databases, not a script to apply to existing production. Each dated SQL file below is an explicit public-content update, with expected prior-content digests, an atomic lock/transaction and a stale-edit check. Never use it as an unconditional upsert, truncate or delete. Question IDs, category/section IDs and user records remain unchanged. Inspect the diff, verify fresh seed, rerun the local app checks and review every planned content edit before applying; re-snapshot if an editor changed the content.

- `2026-12-27-french-pilot.sql`: 30 Java and 13 Angular questions, 15 Java snippets executed (Java 21) and eight Angular snippets type-checked (Angular 22).
- `2026-12-27-french-backend.sql`: 20 Spring, 8 database, 13 SQL and 11 security questions. SQL examples use the fixture below and were executed with PostgreSQL 19 (PGlite 0.6.4). Java fragments compiled with Java 21, Spring Framework 7.0.1, Spring Data JPA 4.0.0, Spring Security 7.0.0 and Jakarta Persistence/Validation APIs from the Spring Boot 4.0.0 BOM. DI, a Spring transaction proxy's commit/rollback and JDBC parameter binding were exercised against a synthetic H2 database. Configuration and security fragments illustrate settings/contracts; they are not complete deployable applications.

- `2026-12-27-french-design.sql`: 12 API REST, 11 OOP, 9 patterns, 7 architecture, 13 microservices and 12 system design questions. Sixteen OOP/pattern Java fragments compiled and executed on Java 21. HTTP examples are illustrative protocol messages (no external requests); JSON examples were parsed and the OpenAPI 3.1 document validated, and the short-link database example was executed on local PostgreSQL 19 (PGlite). CORS, rate limiting, CAP, persistence and polymorphism are now separate explanation/application questions with distinct learning objectives, instead of being merged destructively. All 64 IDs and their coordinates are stable. Six section titles clarify topic scopes.

- `2026-12-27-french-platform.sql`: 22 Git, 12 Linux, 10 DevOps, 12 Cloud, 7 performance and 11 methodology questions. Questions separate Git mechanics from collaboration and recovery, infrastructure planning from provider selection, and system design from production troubleshooting. Five section labels clarify the scope. Ten Git/Bash snippets ran in disposable directories and repositories, and the HTML illustration was parsed to verify image dimensions, alternative text and loading attributes. Provider and deployment examples are illustrative: no cloud resources are created. All 74 IDs retain their coordinates. The guarded SQL and empty-catalog seed were exercised against a disposable PGlite database; an altered question rejects the patch and synthetic learner notes remain intact.

- `2026-12-27-french-people-ai.sql`: 30 HR, 12 behavioral and 20 AI questions. Preparation guidance, candidate questions and actual interview prompts remain distinct in their existing sections; personal anecdotes are replaced by honest response frameworks and clearly labeled hypothetical examples. The AI questions focus on verification, controlled evaluation, data privacy, permissions, RAG, structured outputs and agents. Four Python examples were run without external services, including rejection of malformed/unauthorized output and a negative test. Nine section labels clarify scope. The full catalogue, including category order, now matches the reviewed fresh seed exactly; the 295 stable question IDs and coordinates remain intact. The guarded patch preserves synthetic saved notes, supports reruns and rejects stale question edits.

All 295 French questions now have distinct prompts and at least one primary reference; the full catalogue regression test verifies these constraints. The 30 HR items still include preparation guides as originally designed (no feature removal or changes to daily practice). English translation and any future guide/flashcard classification are separate, explicit migrations. Never translate a candidate's hypothetical example into a fabricated personal achievement.

## SQL example fixture

Run in a scratch database, not production. Individual DDL examples assume a fresh scratch schema; the order/pagination examples use the same rows:

```sql
CREATE TABLE customers (id integer PRIMARY KEY, name text);
CREATE TABLE orders (
  id integer PRIMARY KEY, customer_id integer REFERENCES customers,
  status text, total integer, created_at timestamp NOT NULL
);
INSERT INTO customers VALUES (1,'A'),(2,'B'),(3,'C');
INSERT INTO orders VALUES
  (1,1,'PAID',10,'2026-01-01 09:00:00'),
  (2,1,'PAID',20,'2026-01-01 09:00:00'),
  (3,1,'OPEN',100,'2026-01-02 09:00:00'),
  (4,3,'PAID',25,'2026-01-02 10:00:00'),
  (5,NULL,'PAID',5,'2026-01-03 11:00:00');
```

`node --import tsx --test scripts/migrate-data.test.ts` checks the catalogue and editorial contract. `npm run check` checks the application. The actual copyable SQL snippets can be exercised against the fixture, including expected counts, NULL semantics, window ordering, procedure call and cursor pagination.
