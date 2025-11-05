import { PrismaClient } from "@prisma/client"


const prisma = new PrismaClient()

const heroesData = [
  {
    heroId: 55,
    heroName: "Angela",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_c7e0183956b2c2fd6d3fa0b18fe46917.png",
    role: JSON.stringify(["Support"]),
    lane: JSON.stringify(["Roam"]),
    speciality: JSON.stringify(["Guard", "Support"]),
    tier: "SS",
    previousTier: "SS",
    score: 1098.79,
  },
  {
    heroId: 30,
    heroName: "Yi Sun-shin",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_961378be3f498d42c25b3defd1635ad1.png",
    role: JSON.stringify(["Assassin", "Marksman"]),
    lane: JSON.stringify(["Jungle"]),
    speciality: JSON.stringify(["Finisher", "Chase"]),
    tier: "SS",
    previousTier: "SS",
    score: 1011.89,
  },
  {
    heroId: 123,
    heroName: "Cici",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_60e3e11da30f404c77fff9e22d3bdc72.png",
    role: JSON.stringify(["Fighter"]),
    lane: JSON.stringify(["Exp Lane"]),
    speciality: JSON.stringify(["Damage", "Regen"]),
    tier: "SS",
    previousTier: "SS",
    score: 866.751,
  },
  {
    heroId: 4,
    heroName: "Alice",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage_2_1_18/100_18300163a5a912a84adb52b8d59b4618.png",
    role: JSON.stringify(["Tank", "Mage"]),
    lane: JSON.stringify(["Exp Lane", "Jungle"]),
    speciality: JSON.stringify(["Charge", "Regen"]),
    tier: "SS",
    previousTier: "SS",
    score: 817.613,
  },
  {
    heroId: 107,
    heroName: "Natan",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_da02742f59013365923b216420bc4082.png",
    role: JSON.stringify(["Marksman"]),
    lane: JSON.stringify(["Gold Lane"]),
    speciality: JSON.stringify(["Burst", "Magic Damage"]),
    tier: "SS",
    previousTier: "SS",
    score: 771.101,
  },
  {
    heroId: 44,
    heroName: "Aamon",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_b3a7602fe7ffd1e54bf8ea79ceadfa72.png",
    role: JSON.stringify(["Assassin"]),
    lane: JSON.stringify(["Jungle"]),
    speciality: JSON.stringify(["Burst", "Chase"]),
    tier: "SS",
    previousTier: "S",
    score: 765.234,
  },
  {
    heroId: 1,
    heroName: "Grock",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage_1_9_902/100_f8b8c8964d3202b7b762947ac96f1ed3.png",
    role: JSON.stringify(["Tank"]),
    lane: JSON.stringify(["Gold Lane"]),
    speciality: JSON.stringify(["Charge", "Crowd Control"]),
    tier: "S",
    previousTier: "S",
    score: 950.12,
  },
  {
    heroId: 2,
    heroName: "Gloo",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage_1_9_642/100_c472fe0233e5ef84a3ac9ba4a229d09f.png",
    role: JSON.stringify(["Tank", "Mage"]),
    lane: JSON.stringify(["Jungle"]),
    speciality: JSON.stringify(["Crowd Control", "Damage"]),
    tier: "S",
    previousTier: "S",
    score: 920.45,
  },
  {
    heroId: 3,
    heroName: "Hayabusa",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_9cc074562291a02644a0ddae28eeaa42.png",
    role: JSON.stringify(["Assassin"]),
    lane: JSON.stringify(["Jungle"]),
    speciality: JSON.stringify(["Burst", "Chase"]),
    tier: "S",
    previousTier: "A",
    score: 899.87,
  },
  {
    heroId: 5,
    heroName: "Lancelot",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_dc4b821e49b904715172136017798da3.png",
    role: JSON.stringify(["Fighter", "Assassin"]),
    lane: JSON.stringify(["Exp Lane", "Jungle"]),
    speciality: JSON.stringify(["Burst", "Chase"]),
    tier: "S",
    previousTier: "S",
    score: 878.34,
  },
  {
    heroId: 6,
    heroName: "Arlott",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_f666faa5ec6be5353f10dcd1d8997a42.png",
    role: JSON.stringify(["Fighter"]),
    lane: JSON.stringify(["Gold Lane"]),
    speciality: JSON.stringify(["Damage", "Charge"]),
    tier: "S",
    previousTier: "S",
    score: 856.21,
  },
  {
    heroId: 7,
    heroName: "Bane",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_7e4e74bb161da0f477cc0d1819fa39e6.png",
    role: JSON.stringify(["Tank", "Fighter"]),
    lane: JSON.stringify(["Jungle"]),
    speciality: JSON.stringify(["Crowd Control", "Regen"]),
    tier: "A",
    previousTier: "A",
    score: 765.43,
  },
  {
    heroId: 8,
    heroName: "Alucard",
    imgSrc:
      "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_9d6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b.png",
    role: JSON.stringify(["Fighter"]),
    lane: JSON.stringify(["Exp Lane"]),
    speciality: JSON.stringify(["Damage", "Regen"]),
    tier: "A",
    previousTier: "A",
    score: 734.56,
  },
]

async function main() {
  console.log('Start seeding...')

  // Clear existing data
  await prisma.hero.deleteMany()

  // Insert hero data
  for (const hero of heroesData) {
    await prisma.hero.create({
      data: hero,
    })
  }

  console.log('Seeding finished.')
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
