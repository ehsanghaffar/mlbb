import { NextResponse } from "next/server"

export async function GET() {
  const heroTierData = {
    success: true,
    message: "Hero tiers retrieved successfully",
    data: [
      {
        hero_id: 55,
        hero_name: "Angela",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_c7e0183956b2c2fd6d3fa0b18fe46917.png",
        role: ["Support"],
        lane: ["Roam"],
        speciality: ["Guard", "Support"],
        tier: "SS",
        previous_tier: "SS",
        score: 1098.79,
      },
      {
        hero_id: 30,
        hero_name: "Yi Sun-shin",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_961378be3f498d42c25b3defd1635ad1.png",
        role: ["Assassin", "Marksman"],
        lane: ["Jungle"],
        speciality: ["Finisher", "Chase"],
        tier: "SS",
        previous_tier: "SS",
        score: 1011.89,
      },
      {
        hero_id: 123,
        hero_name: "Cici",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_60e3e11da30f404c77fff9e22d3bdc72.png",
        role: ["Fighter"],
        lane: ["Exp Lane"],
        speciality: ["Damage", "Regen"],
        tier: "SS",
        previous_tier: "SS",
        score: 866.751,
      },
      {
        hero_id: 4,
        hero_name: "Alice",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage_2_1_18/100_18300163a5a912a84adb52b8d59b4618.png",
        role: ["Tank", "Mage"],
        lane: ["Exp Lane", "Jungle"],
        speciality: ["Charge", "Regen"],
        tier: "SS",
        previous_tier: "SS",
        score: 817.613,
      },
      {
        hero_id: 107,
        hero_name: "Natan",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_da02742f59013365923b216420bc4082.png",
        role: ["Marksman"],
        lane: ["Gold Lane"],
        speciality: ["Burst", "Magic Damage"],
        tier: "SS",
        previous_tier: "SS",
        score: 771.101,
      },
      {
        hero_id: 44,
        hero_name: "Aamon",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_b3a7602fe7ffd1e54bf8ea79ceadfa72.png",
        role: ["Assassin"],
        lane: ["Jungle"],
        speciality: ["Burst", "Chase"],
        tier: "SS",
        previous_tier: "S",
        score: 765.234,
      },
      {
        hero_id: 1,
        hero_name: "Grock",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage_1_9_902/100_f8b8c8964d3202b7b762947ac96f1ed3.png",
        role: ["Tank"],
        lane: ["Gold Lane"],
        speciality: ["Charge", "Crowd Control"],
        tier: "S",
        previous_tier: "S",
        score: 950.12,
      },
      {
        hero_id: 2,
        hero_name: "Gloo",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage_1_9_642/100_c472fe0233e5ef84a3ac9ba4a229d09f.png",
        role: ["Tank", "Mage"],
        lane: ["Jungle"],
        speciality: ["Crowd Control", "Damage"],
        tier: "S",
        previous_tier: "S",
        score: 920.45,
      },
      {
        hero_id: 3,
        hero_name: "Hayabusa",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_9cc074562291a02644a0ddae28eeaa42.png",
        role: ["Assassin"],
        lane: ["Jungle"],
        speciality: ["Burst", "Chase"],
        tier: "S",
        previous_tier: "A",
        score: 899.87,
      },
      {
        hero_id: 5,
        hero_name: "Lancelot",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_dc4b821e49b904715172136017798da3.png",
        role: ["Fighter", "Assassin"],
        lane: ["Exp Lane", "Jungle"],
        speciality: ["Burst", "Chase"],
        tier: "S",
        previous_tier: "S",
        score: 878.34,
      },
      {
        hero_id: 6,
        hero_name: "Arlott",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_f666faa5ec6be5353f10dcd1d8997a42.png",
        role: ["Fighter"],
        lane: ["Gold Lane"],
        speciality: ["Damage", "Charge"],
        tier: "S",
        previous_tier: "S",
        score: 856.21,
      },
      {
        hero_id: 7,
        hero_name: "Bane",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_7e4e74bb161da0f477cc0d1819fa39e6.png",
        role: ["Tank", "Fighter"],
        lane: ["Jungle"],
        speciality: ["Crowd Control", "Regen"],
        tier: "A",
        previous_tier: "A",
        score: 765.43,
      },
      {
        hero_id: 8,
        hero_name: "Alucard",
        img_src:
          "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_9d6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b.png",
        role: ["Fighter"],
        lane: ["Exp Lane"],
        speciality: ["Damage", "Regen"],
        tier: "A",
        previous_tier: "A",
        score: 734.56,
      },
    ],
  }

  return NextResponse.json(heroTierData)
}
