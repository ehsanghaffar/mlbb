import { PrismaClient } from '../generated/prisma/client'
import fs from "fs"

const prisma = new PrismaClient()

async function main() {
  console.log("Start seeding...")

  const rawData = fs.readFileSync("./hero-tier.json", "utf-8")
  const jsonData = JSON.parse(rawData)

  const heroesData = jsonData.data.map((hero: any) => ({
    heroId: hero.hero_id,
    heroName: hero.hero_name,
    imgSrc: hero.img_src,
    role: JSON.stringify(hero.role),
    lane: JSON.stringify(hero.lane),
    speciality: JSON.stringify(hero.speciality),
    tier: hero.tier,
    previousTier: hero.previous_tier,
    score: hero.score,
  }))

  await prisma.hero.deleteMany()
  await prisma.hero.createMany({ data: heroesData })

  console.log(`Seeded ${heroesData.length} heroes.`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
