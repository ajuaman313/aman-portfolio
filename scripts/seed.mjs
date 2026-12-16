import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { sample } from '../src/content.ts'

const document = JSON.stringify(sample).replaceAll("'", "''")
const pdf = readFileSync('public/sample-resume.pdf').toString('hex')
mkdirSync('.wrangler', { recursive: true })
writeFileSync('.wrangler/sample.sql', ['draft', 'published'].map(stage => `
INSERT INTO portfolio(stage,document) VALUES('${stage}','${document}') ON CONFLICT(stage) DO NOTHING;
INSERT INTO assets(stage,slot,mime,part,size,data)
SELECT '${stage}','resume','application/pdf',0,${pdf.length / 2},X'${pdf}' WHERE EXISTS
(SELECT 1 FROM portfolio WHERE stage='${stage}' AND revision=0 AND document='${document}')
ON CONFLICT(stage,slot,part) DO NOTHING;
`).join(''))
