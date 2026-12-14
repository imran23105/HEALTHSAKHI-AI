import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Challenge from "../models/Challenge.js";
import HealthArticle from "../models/HealthArticle.js";
import HealthCondition from "../models/HealthCondition.js";

const now = new Date();

export const SEEDED_CONDITIONS = [
  {
    title: "PCOS / PCOD",
    slug: "pcos-pcod",
    category: "Hormonal & Metabolic",
    description:
      "Polycystic Ovary Syndrome (PCOS) / PCOD is a common hormonal and metabolic condition affecting ovulation, androgen balance, and insulin sensitivity.",
    overview:
      "Polycystic Ovary Syndrome (PCOS) involves irregular menstrual cycles, elevated androgen activity, and/or characteristic ovarian morphology on ultrasound. Symptoms and severity vary widely between individuals, and long-term management focuses on symptom relief, metabolic health, and individualized clinical guidance rather than a one-size-fits-all cure.",
    symptoms: [
      "Irregular, infrequent, or prolonged menstrual cycles",
      "Excess facial or body hair (hirsutism) or persistent adult acne",
      "Thinning scalp hair or darkened skin patches (acanthosis nigricans)",
      "Unexplained weight fluctuations or difficulty managing blood sugar",
    ],
    riskFactors: [
      "Family history of PCOS or type 2 diabetes",
      "Insulin resistance and metabolic predisposition",
      "Chronic high stress and disrupted sleep patterns influencing hormonal regulation",
    ],
    diagnosticInfo: [
      "Clinical history reviewing menstrual frequency and symptom onset",
      "Blood tests checking reproductive hormones, thyroid function, prolactin, and fasting glucose/HbA1c to rule out similar conditions",
      "Pelvic ultrasound when clinically indicated (note: ovarian cysts alone do not confirm PCOS without clinical criteria)",
    ],
    lifestyleGuidance: [
      "Track menstrual cycle intervals and symptom patterns across 3–6 months for doctor visits",
      "Focus on gradual, sustainable routine improvements rather than rapid crash dieting",
      "Avoid unverified herbal 'hormone reset' supplements that make guaranteed cure claims",
    ],
    nutrition: [
      "Combine whole grains or millets (jowar, bajra, brown rice) with lentils, legumes, eggs, paneer, or tofu to moderate post-meal glucose spikes",
      "Include fiber-rich non-starchy vegetables at main meals",
      "Spread balanced meals evenly rather than skipping meals for long stretches",
    ],
    exercise: [
      "Aim for regular brisk walking combined with twice-weekly bodyweight or resistance strength sessions",
      "Include post-meal 10–15 minute walks to support insulin sensitivity",
    ],
    sleepAndStress: [
      "Maintain consistent sleep and wake times (7–9 hours for most adults)",
      "Use brief breathing exercises, yoga, or outdoor daylight breaks to help regulate daily stress",
    ],
    treatmentOverview: [
      "A gynecologist or endocrinologist may recommend targeted hormonal regulation, insulin-sensitizing medication, or dermatological therapies depending on individual goals (symptom control or fertility planning).",
      "Lifestyle measures support metabolic health alongside medical care; no single supplement or diet cures PCOS.",
    ],
    whenToSeekAttention: [
      "Menstrual periods absent for 3+ months or unusually heavy, prolonged bleeding",
      "Severe pelvic pain, rapid onset of androgenic symptoms, or difficulty conceiving",
    ],
    references: [
      {
        title: "World Health Organization — Polycystic Ovary Syndrome Fact Sheet",
        source: "WHO",
        url: "https://www.who.int/news-room/fact-sheets/detail/polycystic-ovary-syndrome",
      },
      {
        title: "NHS — Polycystic Ovary Syndrome Overview",
        source: "NHS",
        url: "https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed educational summary",
  },
  {
    title: "Acne and Skin Health",
    slug: "acne-and-skin-health",
    category: "Dermatological Wellness",
    description:
      "Acne vulgaris is a common inflammatory condition of the hair follicles and oil glands, influenced by sebum, follicular turnover, bacteria, hormones, and skin barrier care.",
    overview:
      "Acne occurs when hair follicles become clogged with sebum and dead skin cells, leading to blackheads, whiteheads, papules, or deeper nodules. Gentle cleansing, non-comedogenic formulations, sun protection, and evidence-based topical or medical treatments help manage breakouts while protecting the skin barrier.",
    symptoms: [
      "Open comedones (blackheads) and closed comedones (whiteheads)",
      "Red, tender papules or pustules on the face, chest, shoulders, or back",
      "Deeper painful nodules or post-inflammatory dark marks after blemishes heal",
    ],
    riskFactors: [
      "Adolescent or adult hormonal fluctuations (including PCOS)",
      "Family history of moderate-to-severe acne",
      "Heavy occlusive cosmetics, harsh scrubbing, or picking at lesions",
    ],
    diagnosticInfo: [
      "Visual dermatological evaluation assessing lesion type (comedonal, inflammatory, or nodulocystic) and scarring risk",
      "Hormonal blood testing only when signs suggest an underlying endocrine driver",
    ],
    lifestyleGuidance: [
      "Wash gently twice daily with a mild cleanser; avoid abrasive scrubs or alcohol-heavy toners",
      "Avoid squeezing or picking pimples, which increases inflammation and scarring risk",
      "Use broad-spectrum non-comedogenic sunscreen daily, especially when using retinoids or exfoliating acids",
    ],
    nutrition: [
      "Prioritize balanced whole-food meals with vegetables, legumes, nuts, and adequate hydration",
      "Observe whether high-glycemic sugary snacks correlate with personal flare-ups without adopting extreme restrictive diets",
    ],
    exercise: [
      "Regular physical activity supports stress regulation and circulation",
      "Gently rinse sweat and cleanse skin soon after workouts to minimize pore occlusion",
    ],
    sleepAndStress: [
      "Manage chronic stress and prioritize steady sleep, as stress hormones can aggravate inflammatory flares",
    ],
    treatmentOverview: [
      "Evidence-based topical options discussed with pharmacists or dermatologists include benzoyl peroxide, salicylic acid, azelaic acid, and topical retinoids.",
      "Moderate-to-severe or scarring acne benefits from early dermatologist care (prescription topicals or oral therapies).",
    ],
    whenToSeekAttention: [
      "Painful deep nodules or cysts, early scarring, or significant emotional distress",
      "Acne that does not improve after 8–12 weeks of gentle over-the-counter care",
    ],
    references: [
      {
        title: "NICE Guideline NG198 — Acne Vulgaris: Management",
        source: "NICE",
        url: "https://www.nice.org.uk/guidance/ng198",
      },
      {
        title: "NHS — Acne Overview & Care",
        source: "NHS",
        url: "https://www.nhs.uk/conditions/acne/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed educational summary",
  },
  {
    title: "Type 2 Diabetes",
    slug: "type-2-diabetes",
    category: "Metabolic Health",
    description:
      "Type 2 diabetes is a chronic metabolic condition where the body becomes resistant to insulin or does not produce enough insulin to keep blood glucose within typical ranges.",
    overview:
      "Over time, persistently elevated blood glucose can affect blood vessels, nerves, kidneys, and vision. Early screening, balanced nutrition, regular physical activity, sleep hygiene, and prescribed medical therapy work together to support long-term glycemic stability and reduce complication risks.",
    symptoms: [
      "Increased thirst and frequent urination (especially at night)",
      "Persistent fatigue, blurred vision, or slow-healing minor cuts",
      "Many people experience few or no noticeable symptoms in early stages",
    ],
    riskFactors: [
      "Family history of type 2 diabetes or history of gestational diabetes",
      "Sedentary daily routine, central adiposity, or advancing age",
      "Coexisting hypertension, dyslipidemia, or PCOS",
    ],
    diagnosticInfo: [
      "HbA1c blood test reflecting average blood glucose over 2–3 months",
      "Fasting plasma glucose and/or oral glucose tolerance test interpreted by a clinician",
      "Periodic kidney, lipid, retinal, and foot screening once diagnosed",
    ],
    lifestyleGuidance: [
      "Never stop or alter prescribed diabetes medications without consulting your physician",
      "Learn to read nutrition labels for serving sizes, total carbohydrates, and added sugars",
      "Keep regular follow-up appointments for HbA1c and blood pressure monitoring",
    ],
    nutrition: [
      "Build balanced plates: half non-starchy vegetables, one-quarter protein (dal, chana, paneer, eggs, fish), one-quarter whole grains or millets",
      "Favor whole fruits in sensible portions over fruit juices and sugar-sweetened drinks",
      "Avoid extreme fasting or unproven herbal 'diabetes cure' remedies that risk hypoglycemia",
    ],
    exercise: [
      "Combine 150 minutes/week of moderate aerobic movement (such as brisk walking) with 2 days of muscle-strengthening activity, tailored to mobility",
      "Short 10-minute walks after meals help blunt post-meal glucose rises",
    ],
    sleepAndStress: [
      "Aim for consistent, restorative sleep—short sleep and chronic stress hormones elevate blood glucose",
    ],
    treatmentOverview: [
      "Management combines structured nutrition, physical activity, and individualized medications (such as metformin or newer evidence-based agents) prescribed by a clinician.",
    ],
    whenToSeekAttention: [
      "Very high blood sugar readings with nausea, vomiting, confusion, or rapid breathing",
      "Signs of low blood sugar (shakiness, sweating, dizziness) if taking glucose-lowering medication",
      "New foot sores, numbness, or sudden vision changes",
    ],
    references: [
      {
        title: "World Health Organization — Diabetes Fact Sheet",
        source: "WHO",
        url: "https://www.who.int/news-room/fact-sheets/detail/diabetes",
      },
      {
        title: "ICMR Guidelines for Management of Type 2 Diabetes",
        source: "ICMR",
        url: "https://main.icmr.nic.in/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed educational summary",
  },
  {
    title: "Thyroid Disorders",
    slug: "thyroid-disorders",
    category: "Endocrine Health",
    description:
      "Thyroid disorders—including hypothyroidism (underactive thyroid) and hyperthyroidism (overactive thyroid)—affect metabolism, energy, heart rate, and temperature regulation.",
    overview:
      "The thyroid gland produces hormones (T4 and T3) regulated by pituitary TSH. Both underactive and overactive thyroid states are common and typically manageable with accurate blood testing and clinician-guided treatment.",
    symptoms: [
      "Hypothyroidism: fatigue, cold intolerance, dry skin, constipation, or unexplained weight gain",
      "Hyperthyroidism: palpitations, heat intolerance, anxiety, tremor, or unintended weight loss",
      "Noticeable neck swelling (goiter) or menstrual irregularities",
    ],
    riskFactors: [
      "Autoimmune thyroid conditions (Hashimoto's thyroiditis or Graves' disease)",
      "Family history of thyroid or autoimmune disorders",
      "Inadequate or excessive iodine intake, pregnancy/postpartum changes",
    ],
    diagnosticInfo: [
      "Serum TSH (thyroid-stimulating hormone) and free T4 blood tests",
      "Thyroid antibody tests or ultrasound when clinically indicated",
    ],
    lifestyleGuidance: [
      "Take prescribed thyroid hormone medication consistently (typically on an empty stomach with plain water as directed by your doctor)",
      "Separate calcium, iron supplements, or high-fiber meals from levothyroxine timing per pharmacist advice",
      "Avoid unverified iodine megadoses or 'thyroid booster' supplements",
    ],
    nutrition: [
      "Use normal iodized salt in moderation as part of balanced meals",
      "Include varied protein, whole grains, fruits, and vegetables; severe restrictive exclusions are rarely needed unless a diagnosed food intolerance exists",
    ],
    exercise: [
      "Gentle walking, stretching, and progressive strength work support energy and bone/muscle health once hormone levels are stabilized",
    ],
    sleepAndStress: [
      "Prioritize steady sleep routines and calming wind-down habits, especially if experiencing palpitations or fatigue",
    ],
    treatmentOverview: [
      "Hypothyroidism is commonly managed with individualized levothyroxine replacement monitored by periodic TSH tests.",
      "Hyperthyroidism options include antithyroid medications, radioiodine, or specialist endocrinology care.",
    ],
    whenToSeekAttention: [
      "Rapid or irregular heartbeat, chest pain, severe shortness of breath, or sudden neck swelling",
      "Pregnancy planning with known thyroid disease (requires prompt dose review)",
    ],
    references: [
      {
        title: "NICE Guideline NG145 — Thyroid Disease: Assessment and Management",
        source: "NICE",
        url: "https://www.nice.org.uk/guidance/ng145",
      },
      {
        title: "NHS — Underactive & Overactive Thyroid Overview",
        source: "NHS",
        url: "https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed educational summary",
  },
  {
    title: "Hypertension",
    slug: "hypertension",
    category: "Cardiovascular",
    description:
      "Hypertension (high blood pressure) is a sustained elevation in arterial blood pressure that often causes no symptoms while increasing long-term cardiovascular and kidney strain.",
    overview:
      "Because elevated blood pressure rarely produces noticeable warning signs early on, regular accurate measurement is essential. Sodium awareness, potassium-rich whole foods, consistent aerobic activity, stress management, and prescribed antihypertensive therapy all play complementary roles.",
    symptoms: [
      "Usually asymptomatic ('silent' condition)",
      "Severe spikes may occasionally accompany headache, dizziness, blurred vision, or nosebleeds",
    ],
    riskFactors: [
      "High dietary sodium intake and low intake of potassium-rich fruits and vegetables",
      "Family history of hypertension, advancing age, chronic kidney disease",
      "Physical inactivity, tobacco use, excess alcohol, or untreated sleep apnea",
    ],
    diagnosticInfo: [
      "Repeated properly sized cuff blood pressure readings on separate days (clinic and/or home BP log)",
      "Baseline clinician evaluation including kidney function, electrolytes, blood glucose, and lipid panel",
    ],
    lifestyleGuidance: [
      "Sit quietly for 5 minutes with back supported and arm at heart level when checking home blood pressure",
      "Continue prescribed blood pressure medications consistently even when you feel well",
      "Reduce packaged, pickled, and ultra-processed salty foods gradually",
    ],
    nutrition: [
      "Follow DASH-style balanced eating: abundant vegetables, fruits, pulses, whole grains, and unsalted nuts",
      "Use herbs, lemon, garlic, and spices instead of extra table salt",
    ],
    exercise: [
      "Regular moderate aerobic movement (brisk walking, cycling, swimming) most days of the week supports vascular health",
      "Avoid sudden maximal breath-holding heavy lifts if blood pressure is uncontrolled; consult your doctor first",
    ],
    sleepAndStress: [
      "Address snoring or suspected sleep apnea, and build daily stress-decompression breaks",
    ],
    treatmentOverview: [
      "Clinicians combine lifestyle modifications with individualized antihypertensive medications when indicated to protect heart, brain, and kidney health.",
    ],
    whenToSeekAttention: [
      "Readings >= 180/120 mmHg, chest pain, shortness of breath, sudden weakness, numbness, or speech difficulty (seek emergency care immediately)",
    ],
    references: [
      {
        title: "World Health Organization — Hypertension Fact Sheet",
        source: "WHO",
        url: "https://www.who.int/news-room/fact-sheets/detail/hypertension",
      },
      {
        title: "NICE Guideline NG136 — Hypertension in Adults",
        source: "NICE",
        url: "https://www.nice.org.uk/guidance/ng136",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed educational summary",
  },
  {
    title: "Iron Deficiency Anaemia",
    slug: "iron-deficiency-anaemia",
    category: "Hematologic & Nutritional",
    description:
      "Iron deficiency anaemia occurs when insufficient iron stores reduce hemoglobin production, limiting oxygen delivery throughout the body.",
    overview:
      "Iron deficiency is among the most common nutritional deficiencies globally, especially in menstruating women, pregnant individuals, growing adolescents, and people with reduced dietary iron intake or absorption. Identifying the underlying cause with a healthcare provider is just as important as replenishing iron.",
    symptoms: [
      "Persistent fatigue, weakness, and reduced exercise stamina",
      "Pale skin or inner lower eyelids, dizziness, or cold hands and feet",
      "Shortness of breath on mild exertion, brittle nails, or headaches",
    ],
    riskFactors: [
      "Heavy menstrual bleeding or pregnancy",
      "Low dietary iron intake or poor absorption (e.g., celiac disease)",
      "Occult gastrointestinal blood loss (important to evaluate in older adults)",
    ],
    diagnosticInfo: [
      "Complete blood count (CBC) checking hemoglobin and red cell indices (MCV)",
      "Serum ferritin and iron studies confirming depleted iron stores before starting high-dose supplements",
    ],
    lifestyleGuidance: [
      "Do not self-prescribe high-dose iron supplements without blood test confirmation, as excess iron can be harmful",
      "Take prescribed oral iron as directed; separate from tea, coffee, or calcium-rich supplements by 1–2 hours",
    ],
    nutrition: [
      "Include iron-containing foods: lentils, chickpeas, rajma, spinach/amaranth, sesame seeds, fortified cereals, eggs, fish, or lean meats",
      "Pair plant-based (non-heme) iron sources with vitamin C-rich foods (amla, lemon, guava, bell peppers, tomatoes) to enhance absorption",
      "Avoid drinking strong tea or coffee immediately alongside iron-rich meals",
    ],
    exercise: [
      "Keep movement gentle (light walking and stretching) while significantly fatigued; gradually rebuild intensity as hemoglobin recovers",
    ],
    sleepAndStress: [
      "Allow adequate rest while energy levels recover and maintain consistent hydration",
    ],
    treatmentOverview: [
      "Clinicians address both the root cause (such as menstrual blood loss or GI evaluation) and iron repletion via oral supplements or IV iron when needed.",
    ],
    whenToSeekAttention: [
      "Chest pain, fainting, rapid heartbeat at rest, or severe shortness of breath",
      "Black/tarry stools or persistent unexplained fatigue",
    ],
    references: [
      {
        title: "World Health Organization — Anaemia Fact Sheet",
        source: "WHO",
        url: "https://www.who.int/news-room/fact-sheets/detail/anaemia",
      },
      {
        title: "MoHFW Anaemia Mukt Bharat — Public Health Guidance",
        source: "MoHFW",
        url: "https://anemiamuktbharat.info/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed educational summary",
  },
];

export const SEEDED_ARTICLES = [
  {
    title: "Balanced Indian Meals: Vegetarian Everyday Options",
    slug: "balanced-indian-vegetarian-meals",
    category: "Nutrition Guide",
    tags: ["indian", "vegetarian", "affordable", "balanced"],
    summary:
      "How to build satisfying Indian vegetarian thalis and tiffins using dals, whole grains, millets, curd, and seasonal vegetables.",
    content:
      "Traditional Indian vegetarian meals naturally support balanced eating when proportioned thoughtfully. Fill half the plate with cooked or raw seasonal vegetables (bhindi, lauki, palak, cabbage, carrot-cucumber salad), a quarter with protein-rich dal, rajma, chole, paneer, or curd/buttermilk, and a quarter with whole-wheat roti, brown/parboiled rice, or millets (ragi, jowar, bajra). Moderation in cooking oil and added sugar keeps meals light and heart-friendly.",
    mealHighlights: [
      "Breakfast: Vegetable poha or upma with roasted peanuts + plain curd",
      "Lunch: 2 multigrain/jowar rotis + moong/toor dal + seasonal sabzi + kachumber salad",
      "Dinner: Moong dal khichdi with mixed vegetables and buttermilk",
    ],
    allergyConsiderations: [
      "Dairy allergy or lactose intolerance: swap curd/paneer with fortified soy curd or tofu.",
      "Peanut allergy: omit peanuts from poha/chutneys and use roasted chana or pumpkin seeds.",
    ],
    readTime: "5 min",
    references: [
      {
        title: "ICMR-NIN Dietary Guidelines for Indians",
        source: "ICMR-NIN",
        url: "https://www.nin.res.in/",
      },
      {
        title: "WHO Healthy Diet Fact Sheet",
        source: "WHO",
        url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed nutrition guide",
  },
  {
    title: "Balanced Non-Vegetarian Meals & Home Cooking Tips",
    slug: "balanced-non-vegetarian-meals",
    category: "Nutrition Guide",
    tags: ["indian", "non-vegetarian", "balanced"],
    summary:
      "Practical ways to include eggs, fish, and lean poultry alongside fiber-rich vegetables and whole grains without excess saturated fat.",
    content:
      "Eggs, fish, and skinless poultry offer complete dietary protein, vitamin B12, and bioavailable iron. Preparing them as lightly spiced curries, grilled fillets, or boiled/scrambled eggs paired with vegetables and whole grains provides steady satiety without relying on deep-fried fast foods.",
    mealHighlights: [
      "Breakfast: 2 boiled eggs or vegetable omelette + 1–2 whole-wheat toast/roti",
      "Lunch: Home-style fish curry or grilled chicken + red/brown rice + stir-fried greens",
      "Dinner: Egg bhurji with peas and bell peppers + phulka",
    ],
    allergyConsiderations: [
      "Egg or fish/shellfish allergies: avoid cross-contaminated cookware and substitute with legumes, tofu, or seeds.",
    ],
    readTime: "4 min",
    references: [
      {
        title: "WHO Healthy Diet Guidance",
        source: "WHO",
        url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed nutrition guide",
  },
  {
    title: "Vegan & Plant-Forward Meal Planning",
    slug: "vegan-plant-forward-meals",
    category: "Nutrition Guide",
    tags: ["indian", "vegan", "affordable", "balanced"],
    summary:
      "Meeting protein, iron, calcium, and vitamin B12 awareness on a plant-based or vegan eating pattern.",
    content:
      "Well-planned vegan meals combine legumes (masoor, chana, rajma, soy chunks, tofu), whole grains, nuts, and seeds to cover daily protein needs. Include calcium-rich foods like ragi, sesame seeds, leafy greens, and fortified plant milks, and discuss vitamin B12 monitoring or supplementation with a clinician since B12 is scarce in unfortified plant foods.",
    mealHighlights: [
      "Breakfast: Besan (chickpea flour) chilla stuffed with spinach and grated carrot",
      "Lunch: Chana masala or soya chunk curry + millet roti + cabbage poriyal",
      "Snack: Roasted makhana or fruit with a small handful of almonds/walnuts",
    ],
    allergyConsiderations: [
      "Soy allergy: substitute tofu/soya chunks with lentils, chickpeas, or black-eyed peas.",
      "Tree nut allergy: use sunflower, flax, or pumpkin seeds instead of nuts.",
    ],
    readTime: "5 min",
    references: [
      {
        title: "NHS — The Vegan Diet Guide",
        source: "NHS",
        url: "https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed nutrition guide",
  },
  {
    title: "Affordable Balanced Eating & Allergy-Aware Substitutions",
    slug: "affordable-balanced-eating-allergy-guide",
    category: "Nutrition Guide",
    tags: ["indian", "affordable", "allergies", "balanced"],
    summary:
      "Nutritious everyday pantry staples that stay budget-friendly while accommodating common food allergies.",
    content:
      "Nutritious eating does not require expensive imported 'superfoods'. Everyday staples—seasonal local vegetables, dried lentils, chickpeas, oats, daliya (broken wheat), eggs, bananas, guava, and peanuts—deliver high micronutrient and fiber value at low cost. Always inspect ingredient labels for hidden allergens such as wheat, milk solids, soy lecithin, or nut traces.",
    mealHighlights: [
      "Budget Staples: Moong/masoor dal, chana, daliya, poha, seasonal greens, guava/banana",
      "Balanced Plate Rule: Half vegetables, quarter protein, quarter whole grains—no extreme crash restriction",
    ],
    allergyConsiderations: [
      "Gluten sensitivity / Celiac: choose rice, jowar, bajra, ragi, or certified gluten-free oats over wheat/daliya.",
      "Always verify packaged snack labels for 'may contain' allergen warnings.",
    ],
    readTime: "5 min",
    references: [
      {
        title: "ICMR-NIN My Plate for the Day",
        source: "ICMR-NIN",
        url: "https://www.nin.res.in/",
      },
    ],
    published: true,
    publishedAt: now,
    reviewStatus: "approved",
    reviewNote: "Medically reviewed nutrition guide",
  },
  {
    title: "Draft Educational Note: Mindful Hydration & Electrolytes",
    slug: "draft-mindful-hydration-electrolytes",
    category: "Nutrition Guide",
    tags: ["hydration", "balanced"],
    summary:
      "Unreviewed educational draft explaining plain water vs. oral rehydration needs during hot weather.",
    content:
      "For everyday indoor activity, plain drinking water and water-rich foods like cucumber, buttermilk, and citrus fruits meet most hydration needs. Reserve commercial sugary sports drinks for prolonged vigorous exertion or clinician-advised fluid loss.",
    mealHighlights: ["Plain water, unsweetened nimbu pani, thin buttermilk (chaas)"],
    allergyConsiderations: ["Substitute buttermilk with plain lemon-mint water if dairy-sensitive."],
    readTime: "3 min",
    references: [],
    published: true,
    publishedAt: now,
    reviewStatus: "draft",
    reviewNote: "Unreviewed educational draft",
  },
];

export const SEEDED_CHALLENGES = [
  {
    title: "Daily Walking Challenge",
    description:
      "Take a brisk 20-minute walk outdoors or indoors each day to support cardiovascular and metabolic health.",
    duration: 7,
    difficulty: "beginner",
    category: "Walking",
    published: true,
  },
  {
    title: "Healthy Breakfast Challenge",
    description:
      "Start the day with a balanced breakfast combining protein, fiber, and whole grains rather than skipping or relying on sugary snacks.",
    duration: 7,
    difficulty: "beginner",
    category: "Nutrition",
    published: true,
  },
  {
    title: "Consistent Sleep Routine",
    description:
      "Wind down and get into bed within a consistent 30-minute window each night to support restorative rest.",
    duration: 7,
    difficulty: "moderate",
    category: "Sleep",
    published: true,
  },
  {
    title: "5-Minute Daily Mindfulness",
    description:
      "Practice 5 minutes of slow breathing, quiet reflection, or guided relaxation to help decompress daily stress.",
    duration: 7,
    difficulty: "beginner",
    category: "Mindfulness",
    published: true,
  },
  {
    title: "Regular Physical Activity",
    description:
      "Complete at least 25 minutes of intentional movement—walking, bodyweight strength, cycling, or mobility stretching.",
    duration: 14,
    difficulty: "moderate",
    category: "Physical Activity",
    published: true,
  },
  {
    title: "Screen-Time Awareness",
    description:
      "Pause non-essential phone and social scrolling 45 minutes before sleep and take periodic eye breaks during work.",
    duration: 7,
    difficulty: "moderate",
    category: "Screen-Time",
    published: true,
  },
  {
    title: "Hydration Awareness",
    description:
      "Keep plain water accessible throughout the day and pair hydration with regular meals and movement breaks.",
    duration: 7,
    difficulty: "beginner",
    category: "Hydration",
    published: true,
  },
];

export const seedHealthContent = async () => {
  for (const cond of SEEDED_CONDITIONS) {
    await HealthCondition.findOneAndUpdate(
      { slug: cond.slug },
      { $set: cond },
      { upsert: true, new: true, runValidators: true }
    );
  }

  for (const article of SEEDED_ARTICLES) {
    await HealthArticle.findOneAndUpdate(
      { slug: article.slug },
      { $set: article },
      { upsert: true, new: true, runValidators: true }
    );
  }

  for (const challenge of SEEDED_CHALLENGES) {
    await Challenge.findOneAndUpdate(
      { title: challenge.title },
      { $set: challenge },
      { upsert: true, new: true, runValidators: true }
    );
  }

  console.log(
    `Seeded ${SEEDED_CONDITIONS.length} conditions, ${SEEDED_ARTICLES.length} articles, and ${SEEDED_CHALLENGES.length} challenges.`
  );
};

// Allow running directly via `node seeders/healthContentSeeder.js`
if (process.argv[1] && process.argv[1].endsWith("healthContentSeeder.js")) {
  connectDB()
    .then(() => seedHealthContent())
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seeder error:", err);
      process.exit(1);
    });
}
