// Adapter for the offline review package and integration tests only.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync } from 'node:fs'
import { sample } from '../src/content.ts'

export function localDatabase(path = ':memory:') {
  const db = new DatabaseSync(path)
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='portfolio'").get()) {
    db.exec('BEGIN')
    for (const file of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort())
      db.exec(readFileSync('migrations/' + file, 'utf8'))
    for (const stage of ['published', 'draft']) {
      db.prepare('INSERT INTO portfolio(stage,document) VALUES(?,?)').run(stage, JSON.stringify(sample))
      const pdf = readFileSync('public/sample-resume.pdf')
      db.prepare("INSERT INTO assets VALUES (?, 'resume', 'application/pdf', 0, ?, ?)").run(stage, pdf.length, pdf)
    }
    db.exec('COMMIT')
  }
  return {
    prepare(sql) {
      const stmt = db.prepare(sql)
      let params = []
      return {
        bind(...values) { params = values; return this },
        first: () => stmt.get(...params),
        all: () => ({ results: stmt.all(...params) }),
        run: () => stmt.run(...params),
      }
    },
    batch(statements) {
      db.exec('BEGIN')
      try {
        statements.forEach(stmt => stmt.run())
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
  }
}
