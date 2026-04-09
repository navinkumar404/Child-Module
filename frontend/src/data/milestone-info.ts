export interface MilestoneBlock {
  title: string;
  className: string;
  content: string;
}

export interface MilestoneInfo {
  label: string;
  icon: string;
  sub: string;
  blocks: MilestoneBlock[];
  source: string;
}

export const MILESTONE_INFO: Record<string, MilestoneInfo> = {
  "0": {
    label: "Birth",
    icon: "🍼",
    sub: "Day 0 — Immediate newborn care",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "BCG · OPV-0 · HepB-1 — within first 24 hours (IAP 2024)" },
      { title: "Newborn assessment", className: "tg-screen", content: "APGAR at 1 & 5 min · Weight, length, head circumference · Vitamin K prophylaxis · Eye prophylaxis (erythromycin)" },
      { title: "Immediate care", className: "tg-dev", content: "Cord clamping after 1–3 min · Dry & warm · Skin-to-skin contact · Initiate breastfeeding within 1 hour (WHO/IAP)" },
      { title: "Screening", className: "tg-screen", content: "Newborn metabolic screening: hypothyroidism, G6PD, CAH · Critical CHD pulse oximetry · Hearing screening (OAE/AABR)" },
    ],
    source: "IAP 2024 · WHO Essential Newborn Care · NNF India",
  },
  "42": {
    label: "6 Weeks",
    icon: "👶",
    sub: "First immunisation visit — Day 42",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "DTwP-1 · IPV-1 · Hib-1 · HepB-2 · Rotavirus-1 · PCV-1 (all at same visit — IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Weight · Length · Head circumference on WHO charts. Expected gain: 150–200 g/week since birth" },
      { title: "Development check", className: "tg-dev", content: "Social smile (4–6 wks) · Fixes and follows to midline · Responds to sound · Lifts head briefly when prone · Coos" },
      { title: "Counselling", className: "tg-nutr", content: "Exclusive breastfeeding only — no water, no other feeds · Feed on demand 8–12x/day · Family planning counselling for mother" },
    ],
    source: "IAP 2024 · WHO Child Growth Standards · IAP Developmental Screening",
  },
  "70": {
    label: "10 Weeks",
    icon: "👶",
    sub: "Second primary immunisation — Day 70",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "DTwP-2 · IPV-2 · Hib-2 · Rotavirus-2 · PCV-2 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Weight, length and head circumference · Expected gain ~600 g/month in first 3 months · Plot on WHO charts" },
      { title: "Development check", className: "tg-dev", content: "Vocalises (coos, gurgles) · Smiles spontaneously · Tracks objects 180 degrees · Holds head at 45 degrees prone · Recognises mothers voice" },
      { title: "Counselling", className: "tg-nutr", content: "Continue exclusive breastfeeding · Maternal nutrition and rest · Post-vaccination fever: paracetamol 10 mg/kg 4–6 hourly if needed" },
    ],
    source: "IAP 2024 · WHO · FOGSI India",
  },
  "98": {
    label: "14 Weeks",
    icon: "👶",
    sub: "Third primary immunisation — Day 98",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "DTwP-3 · IPV-3 · Hib-3 · Rotavirus-3 · PCV-3 (Completes primary series — IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Weight · Length · Head circumference · Total gain from birth should be ~1.4–1.8 kg by 3 months" },
      { title: "Development check", className: "tg-dev", content: "Holds head steady · Laughs aloud · Reaches for objects · Follows object in all directions · Hands unfisted at rest" },
      { title: "Counselling", className: "tg-nutr", content: "Exclusive breastfeeding until 6 months (WHO/IAP) · No juices, water or solids yet · Plan complementary feeding for 6-month visit" },
    ],
    source: "IAP 2024 · WHO · IAP Developmental Milestones",
  },
  "182": {
    label: "6 Months",
    icon: "🌟",
    sub: "Start of complementary feeding — Day 182",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "OPV-1 · HepB-3 · Influenza Yr1-D1 (primer dose 1 — start annual flu from 6 months — IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Expected weight: approx. 2x birth weight · Length: +15 cm from birth · Plot on WHO charts · Check for faltering growth" },
      { title: "Complementary feeding", className: "tg-nutr", content: "Start semi-solid food NOW alongside breastfeeding · Begin with rice, dal, ragi · 2–3 tsp increasing to 2–3 tbsp · Continue breastfeeding on demand (WHO/IAP)" },
      { title: "Development check", className: "tg-dev", content: "Sits with support · Transfers objects hand-to-hand · Babbles (ba, da) · Recognises strangers · Rolls front-to-back" },
    ],
    source: "IAP 2024 · WHO Infant Feeding Guidelines · IAP Nutrition Guidelines",
  },
  "212": {
    label: "7 Months",
    icon: "🌟",
    sub: "Influenza primer dose 2 — Day 212",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "Influenza Yr1-D2 (primer dose 2) — minimum 28 days after dose 1 · Completes 2-dose influenza primer series (IAP 2024)" },
      { title: "Feeding progress", className: "tg-nutr", content: "3 meals/day of thick puree or mash · Introduce variety: vegetables, fruits, eggs, fish · Continue breastfeeding · Avoid salt, sugar, honey" },
      { title: "Development check", className: "tg-dev", content: "Sits without support (7–8 months) · Picks up objects with palm · Stranger anxiety begins · Imitates sounds · Rolls both ways" },
      { title: "Safety", className: "tg-safety", content: "Falls prevention as child becomes more mobile · No baby walkers (IAP/WHO advise against) · Keep small objects away · Use rear-facing car seat always" },
    ],
    source: "IAP 2024 · WHO · IAP Injury Prevention Guidelines",
  },
  "274": {
    label: "9 Months",
    icon: "🧒",
    sub: "Growth and developmental milestone check — Day 274",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "OPV-2 · MMR-1 (MMR-1 at 9 months for measles protection — IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Mid-arm circumference (MUAC) assessment · Check for anaemia (pallor, haemoglobin if indicated) · Plot on WHO charts" },
      { title: "Development check", className: "tg-dev", content: "Crawling · Pulls to stand · Pincer grasp emerging · Says mama/dada non-specifically · Waves bye-bye · Object permanence emerging" },
      { title: "Counselling", className: "tg-nutr", content: "3–4 meals/day + 1–2 snacks · Finger foods encouraged · Continue breastfeeding · Avoid choking hazards (nuts, grapes)" },
    ],
    source: "IAP 2024 · WHO · IAP Developmental Screening",
  },
  "365": {
    label: "12 Months",
    icon: "🎂",
    sub: "1st Birthday — PCV Booster and HepA-1",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "PCV Booster · HepA-1 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Weight: approx. 3x birth weight · Length: +25 cm from birth · Head circumference stabilises · Plot on WHO charts" },
      { title: "Development check", className: "tg-dev", content: "Stands alone · First steps possible · 1–2 words (mama, dada) · Points to objects · Imitates actions · Drinks from cup" },
      { title: "Counselling", className: "tg-nutr", content: "Family foods — mashed/table foods · 3 meals + 2 snacks · Self-feeding encouraged · Continue breastfeeding as desired · Avoid honey until 1 year" },
    ],
    source: "IAP 2024 · WHO · IAP Developmental Milestones",
  },
  "456": {
    label: "15 Months",
    icon: "🚶",
    sub: "MMR-2 and Varicella — Day 456",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "MMR-2 · Varicella (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Weight: approx. 3.5x birth weight · Height: ~75 cm · Plot on WHO growth charts · Assess for nutritional status" },
      { title: "Development check", className: "tg-dev", content: "Walks independently · Says 3–5 words · Follows simple commands · Points to body parts · Scribbles · Feeds self with fingers" },
      { title: "Safety", className: "tg-safety", content: "Childproof home · Poison storage · Hot water temperature · Car seat rear-facing until 2 years · Supervise near water" },
    ],
    source: "IAP 2024 · WHO · IAP Injury Prevention",
  },
  "510": {
    label: "16–18 Months",
    icon: "💉",
    sub: "Booster visit — DTwP, IPV, Hib boosters",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "DTwP Booster 1 · IPV Booster · Hib Booster (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Weight, height, MUAC · Plot on WHO charts · Screen for undernutrition or overweight" },
      { title: "Development check", className: "tg-dev", content: "Runs · Kicks ball · 10+ words · 2-word phrases · Follows 2-step commands · Builds tower of 2–4 blocks · Pretend play" },
      { title: "Counselling", className: "tg-nutr", content: "3 meals + 2 snacks · Family diet · Limit juice to 120 ml/day · Whole milk 2–3 cups/day · Encourage variety of foods" },
    ],
    source: "IAP 2024 · WHO · IAP Developmental Screening",
  },
  "548": {
    label: "18 Months",
    icon: "🧒",
    sub: "HepA-2 dose — Day 548",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "HepA-2 (IAP 2024)" },
      { title: "Development check", className: "tg-dev", content: "Walks up stairs with help · 10–25 words · Points to show · Imitates chores · Throws ball overhand · Eats with spoon" },
      { title: "Screening", className: "tg-screen", content: "Lead screening if at risk · Autism screening (M-CHAT) · Vision screening · Dental check-up · Fluoride varnish" },
      { title: "Safety", className: "tg-safety", content: "Helmet use · Sun protection · Firearm safety · Pool fencing · Car seat forward-facing · Choking hazard awareness" },
    ],
    source: "IAP 2024 · AAP · WHO",
  },
  "730": {
    label: "2 Years",
    icon: "🎈",
    sub: "Typhoid vaccine — Day 730",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "Typhoid (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height: ~87 cm · Weight: ~12 kg · BMI assessment · Plot on WHO charts · Growth velocity check" },
      { title: "Development check", className: "tg-dev", content: "2–4 word sentences · Follows 2-step instructions · Kicks ball · Sorts shapes/colors · Parallel play · Copies lines" },
      { title: "Counselling", className: "tg-nutr", content: "Family meals · 3 meals + 2 snacks · Limit milk to 16–24 oz/day · Encourage self-feeding · Avoid force-feeding · Iron-rich foods" },
    ],
    source: "IAP 2024 · WHO · IAP Developmental Milestones",
  },
  "1825": {
    label: "5 Years",
    icon: "🏫",
    sub: "DTwP Booster 2 + Annual Influenza — School readiness",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "DTwP Booster 2 · Annual Influenza Year 7 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height: ~110 cm · Weight: ~18 kg · BMI · Plot on IAP/IUC growth charts · Screen for obesity or undernutrition" },
      { title: "Development check", className: "tg-dev", content: "Speaks clearly · Counts 10+ objects · Knows colours · Uses future tense · Prints some letters · Hops on one foot · Dresses independently" },
      { title: "Screening", className: "tg-screen", content: "Vision screening (Snellen) · Hearing screening · Dental check · Fluoride varnish · School readiness assessment" },
    ],
    source: "IAP 2024 · IAP-IUC Growth Charts · AAP",
  },
  "3285": {
    label: "9 Years",
    icon: "💜",
    sub: "HPV vaccination series begins — Day 3285",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "HPV-1 · HPV-2 (2 months later) · HPV-3 (6 months after dose 1) — IAP 2024" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height, weight, BMI · Plot on IAP-IUC growth charts · Puberty assessment (Tanner staging)" },
      { title: "Development check", className: "tg-dev", content: "Abstract thinking emerging · Peer relationships important · Identity development · Risk-taking behaviour may begin" },
      { title: "Counselling", className: "tg-safety", content: "HPV vaccine education · Puberty counselling · Screen time limits · Internet safety · Bullying awareness · Physical activity 60 min/day" },
    ],
    source: "IAP 2024 · WHO HPV Position Paper · IAP Adolescent Health",
  },
  "3650": {
    label: "10 Years",
    icon: "🔬",
    sub: "Tdap booster — Day 3650",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "Tdap · Annual Influenza Year 11 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height, weight, BMI · Puberty assessment · Growth velocity · IAP-IUC growth charts" },
      { title: "Screening", className: "tg-screen", content: "Scoliosis screening · Vision · Dental · Lipid panel if at risk · Depression screening · HPV vaccine catch-up if not started" },
      { title: "Counselling", className: "tg-safety", content: "Helmet use · Seatbelt · Water safety · Substance abuse prevention · Healthy sleep 9–12 hours/night" },
    ],
    source: "IAP 2024 · AAP · WHO",
  },
  "4380": {
    label: "12 Years",
    icon: "🧑",
    sub: "Annual health check — Day 4380",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "Annual Influenza Year 12 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height, weight, BMI · Puberty progression · Growth velocity · Nutritional assessment" },
      { title: "Screening", className: "tg-screen", content: "Depression screening · Substance use screening · Healthy lifestyle counselling · Menstrual health (if applicable)" },
      { title: "Counselling", className: "tg-safety", content: "Social media safety · Dating violence awareness · Seatbelt · Helmet · Sleep 8–10 hours · Physical activity" },
    ],
    source: "IAP 2024 · AAP · WHO Adolescent Health",
  },
  "5110": {
    label: "14 Years",
    icon: "🎓",
    sub: "HPV series completion check — Day 5110",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "HPV-3 (if not completed earlier) · Annual Influenza Year 14 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height, weight, BMI · Puberty completion · Final height prediction · Nutritional assessment" },
      { title: "Screening", className: "tg-screen", content: "Scoliosis · Vision · Dental · Lipid panel · Blood pressure · Depression · Substance use" },
      { title: "Counselling", className: "tg-safety", content: "Driving safety · Substance abuse · Sexual health · Mental health · Healthy relationships · Screen time management" },
    ],
    source: "IAP 2024 · IAP Adolescent Health · WHO",
  },
  "5840": {
    label: "16 Years",
    icon: "🏋️",
    sub: "Annual health assessment — Day 5840",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "Annual Influenza Year 16 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Height, weight, BMI · Growth completion · Nutritional assessment · Body image discussion" },
      { title: "Screening", className: "tg-screen", content: "Blood pressure · Lipid panel · Depression · Substance use · Sexual health · STI screening if indicated" },
      { title: "Counselling", className: "tg-safety", content: "Driving safety · Seatbelt · Helmet · Substance abuse · Mental health · Career planning · College prep stress" },
    ],
    source: "IAP 2024 · AAP · WHO",
  },
  "6205": {
    label: "17 Years",
    icon: "🌟",
    sub: "Pre-adult health check — Day 6205",
    blocks: [
      { title: "Vaccines due", className: "tg-vx", content: "Annual Influenza Year 17 (IAP 2024)" },
      { title: "Growth monitoring", className: "tg-growth", content: "Final height · Weight, BMI · Growth completion · Nutritional counselling for adulthood" },
      { title: "Screening", className: "tg-screen", content: "Blood pressure · Lipid panel · Depression · Substance use · Sexual health · Transition to adult healthcare" },
      { title: "Counselling", className: "tg-safety", content: "College health planning · Independent healthcare skills · Insurance navigation · Mental health resources" },
    ],
    source: "IAP 2024 · AAP · WHO",
  },
  "6570": {
    label: "18 Years",
    icon: "🎉",
    sub: "Programme complete — Full immunisation journey achieved!",
    blocks: [
      { title: "Programme complete", className: "tg-vx", content: "All IAP 2024 vaccines from Birth to 18 years completed. Congratulations on a fully immunised journey! 🎊" },
      { title: "Transition to adult care", className: "tg-dev", content: "Transition to adult healthcare providers · Maintain immunisation records · Know your medical history · Annual health check-ups" },
      { title: "Health promotion", className: "tg-nutr", content: "Healthy lifestyle · Regular exercise · Balanced diet · Mental health awareness · Preventive screenings · Know your family history" },
      { title: "Final assessment", className: "tg-screen", content: "Comprehensive health assessment · Blood pressure · Lipid panel · Mental health · Dental · Vision · All adult screening baselines" },
    ],
    source: "IAP 2024 · WHO · NNF India",
  },
};

export const MILESTONE_AGES = [0, 42, 70, 98, 182, 212, 274, 365, 456, 510, 548, 730, 1825, 3285, 3650, 4380, 5110, 5840, 6205, 6570];
