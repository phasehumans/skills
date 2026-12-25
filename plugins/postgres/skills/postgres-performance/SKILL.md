---
name: postgres-performance
description: Finds out why a Postgres query is slow and fixes it with proof. Use when a query, a page or a job is slow because of the database, when choosing an index, or when the database is under load.
argument-hint: '[query or slow page]'
---

# Slow Postgres queries

Measure, change one thing, measure again.

Work on a copy or on staging when you can. The plugin's connection only reads. **`EXPLAIN ANALYZE` really runs the query**: for an insert, an update or a delete, put it between `BEGIN;` and `ROLLBACK;`, and not on production.

## 1. Find the right query

The slowest one is not always the one that costs the most. With `pg_stat_statements`:

```sql
select calls, round(total_exec_time) as total_ms, round(mean_exec_time::numeric, 2) as mean_ms, rows, query
from pg_stat_statements order by total_exec_time desc limit 20;
```

A fast query with a huge number of calls is often one query for each row of a list (N+1). Fix that in the code, not with an index.

If queries wait and do not run, look for locks: `select pid, state, wait_event_type, wait_event, query from pg_stat_activity where state <> 'idle';`

## 2. Read the plan

```sql
explain (analyze, buffers) <the query with real values>;
```

Read from the inside to the outside. Look for:

- **estimated and real rows far apart** (ten times or more): the planner is wrong about the data. Try `analyze <table>` first
- **a sequential scan that throws most rows away**: an index can help. For a small table, or when most rows are needed, the scan is right
- **a nested loop that runs very many times**
- **a sort or a hash that goes to disk** (`external merge`)
- **many buffers read**: it touches more data than the answer needs

Use values that real users have. The customer with a million rows gets another plan than the test customer.

## 3. Fix, cheapest first

1. Ask for less: only the columns and rows you need, a limit, pages by key and not by a large `offset`.
2. Let an index work: `where created_at >= '2026-01-01'`, not `where date(created_at) = ...`. A function around the column hides it from the index.
3. Add an index. Columns that are compared with `=` come first, then the range or the sort. If the query always has the same filter, use a partial index.
4. Write the query in another way, or keep a computed value.

Each index makes writes slower. Look first if a similar one exists that you can extend, and if there are unused ones in `pg_stat_user_indexes`.

On a live table: `create index concurrently`, outside a transaction. If it fails, it leaves an invalid index behind that you must drop.

## Done when

- [ ] the plan before and after, with the same values, shows the difference
- [ ] the result is the same as before
- [ ] you said what it costs: writes, disk, a migration
