// Generate only SQL. Running this script never connects to a database.
import { mkdirSync, writeFileSync } from 'node:fs'
import { sample } from '../src/content.ts'

const draft = JSON.stringify(sample).replaceAll("'", "''")
mkdirSync('.wrangler', { recursive: true })
writeFileSync('.wrangler/initial-draft.sql',
  "INSERT INTO portfolio(stage,document) SELECT 'draft','" + draft +
  "' WHERE NOT EXISTS (SELECT 1 FROM portfolio);\n")
