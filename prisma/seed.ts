// // @ts-ignore - Using generated Prisma client
// import { PrismaClient } from '../generated/prisma/client/index.js';
// import heroes from "./data/heroes.json";

// const prisma = new PrismaClient();

// async function seedHeroes() {
//   for (const hero of heroes as any[]) {
//     await prisma.hero.upsert({
//       where: { id: hero.id },
//       update: {},
//       create: {
//         id: hero.id,
//         hero_name: hero.hero_name,
//         channel_id: hero.channel_id,
//         img_src: hero.img_src,
//         tier: hero.tier,
//         previous_tier: hero.previous_tier,
//         score: hero.score,
//         role: hero.role,
//         lane: hero.lane,
//         speciality: hero.speciality,
//       },
//     });
//   }
// }

// // async function seedStatistics() {
// //   for (const hero of heroes as any[]) {
// //     for (const stat of hero.statistics) {
// //       await prisma.statistic.create({
// //         data: {
// //           hero_id: hero.id,
// //           pick_rate: stat.pick_rate,
// //           win_rate: stat.win_rate,
// //           ban_rate: stat.ban_rate,
// //           rank_name: stat.rank_name,
// //           rank_id: stat.rank_id,
// //           timeframe_name: stat.timeframe_name,
// //           timeframe_id: stat.timeframe_id,
// //           created_at: new Date(stat.created_at),
// //         },
// //       });
// //     }
// //   }
// // }

// async function seedRelations() {
//   for (const hero of heroes as any[]) {
//     const allRelations = [...hero.counters, ...hero.weakAgainst, ...hero.synergies];
//     for (const rel of allRelations) {
//       await prisma.relation.create({
//         data: {
//           hero_id: hero.id,
//           related_hero_id: rel.id,
//           type: rel.type ? rel.type : 'synergies',
//           tier: rel.tier,
//           weighted_score: rel.weighted_score,
//           hero_name: rel.hero_name,
//           img_src: rel.img_src,
//           role: rel.role,
//           lane: rel.lane,
//           speciality: rel.speciality,
//         },
//       });
//     }
//   }
// }

// // async function seedSkills() {
// //   for (const hero of heroes as any[]) {
// //     for (const skill of hero.skills) {
// //       await prisma.skill.create({
// //         data: {
// //           hero_id: hero.id,
// //           skill_key: skill.skill_key,
// //           skill_name: skill.skill_name,
// //           skill_type: skill.skill_type,
// //           skill_description: skill.skill_description,
// //           skill_image_path: skill.skill_image_path,
// //           skill_scaling: skill.skill_scaling,
// //           skill_effects: skill.skill_effects,
// //         },
// //       });
// //     }
// //   }
// // }

// async function main() {
//   await seedHeroes();
//   // await seedStatistics();
//   await seedRelations();
//   // await seedSkills();
// }

// main()
//   .catch((e) => console.error(e))
//   .finally(async () => {
//     await prisma.$disconnect();
//   });