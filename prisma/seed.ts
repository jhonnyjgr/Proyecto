import { PrismaClient } from '@prisma/client'
import { DEFAULT_PAGES } from '../src/lib/default-pages'

const prisma = new PrismaClient()

async function main() {
  console.log(`🌱 Seeding database with ${DEFAULT_PAGES.length} default pages...`)

  // First, check if pages already exist
  const existingCount = await prisma.page.count()

  if (existingCount > 0) {
    console.log(`📊 Database already has ${existingCount} pages. Skipping seed (use --force to overwrite).`)

    // Check if --force flag is passed
    const forceFlag = process.argv.includes('--force')
    if (!forceFlag) {
      console.log('💡 To reset and re-seed, run: bun run db:seed:force')
      return
    }

    console.log('🔄 Force flag detected. Deleting existing pages...')
    await prisma.page.deleteMany()
    console.log('✅ All existing pages deleted.')
  }

  // Insert all default pages
  let created = 0
  for (const page of DEFAULT_PAGES) {
    await prisma.page.create({ data: page })
    created++
  }

  console.log(`✅ Successfully seeded ${created} default pages!`)
  console.log(`📋 Categories: ${[...new Set(DEFAULT_PAGES.map(p => p.category).filter(Boolean))].join(', ')}`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
