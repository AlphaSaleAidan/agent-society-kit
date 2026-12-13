import { writeFile } from 'node:fs/promises'
import { brand } from '../src/brand.js'

await writeFile(new URL('../public/brand.json', import.meta.url), JSON.stringify(brand, null, 2) + '\n')
