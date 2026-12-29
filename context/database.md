# Database

<!-- OPTIONAL. Keep once the project has a database; delete otherwise and remove
     it from context/README.md. Not loaded on startup: specs that change data
     point at it. The schema file is the source of truth for columns. This file
     holds what the schema can't say. -->

## Setup

<!-- Engine and version, ORM or query builder, host, and the commands to create,
     migrate and inspect it. -->

## Tables

<!-- One row per table.
| Table | Holds | Owner module | Rules the schema can't show |
| --- | --- | --- | --- |
-->

## Conventions

- Tables and columns are snake_case, tables plural
- Times are stored with a time zone, in UTC
- Money is an integer of the smallest unit plus a currency code, never a float
- Rules that must always hold are constraints (unique, foreign key, check), not only code
- Every foreign key and every filter used by a list has an index

## Migrations

- Every schema change is a migration file, committed with the code that needs it
- A migration that has run outside your machine is never edited: write the next one
- Old and new code run side by side during a deploy. Add first, move the data, remove in a later release
- Read the generated SQL before committing it. Look for drops, rewrites of large tables and locks

## Test Data

<!-- How to get a local database, what the seed creates, and how tests get a
     clean one. Tests never use a database that holds real data. -->
