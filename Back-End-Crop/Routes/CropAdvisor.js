const express = require('express')  // ← line 1
const router  = express.Router()    // ← line 2


const cropDatabase = [
  {
    name:        'Wheat',
    icon:        '🌾',
    season:      'Rabi',
    phRange:     [6.0, 7.5],
    regions:     ['Faisalabad', 'Lahore', 'Multan', 'Gujranwala'],
    water:       'Low',
    duration:    '120-150 days',
    yield:       '3-4 tons/acre',
    fertilizer:  'N:120 P:60 K:60 kg/ha',
    score:       97,
    tip:         'Best sown in November. Ensure proper irrigation at crown root stage.',
    care: [
      'Irrigate at crown root initiation — 3 weeks after sowing',
      'Apply nitrogen in 3 splits — sowing, tillering, jointing',
      'Control weeds early especially broad leaf weeds',
      'Watch for rust disease in February-March',
    ],
    bestMonths:   'November – December',
    harvestMonth: 'April – May',
  },
  {
    name:        'Cotton',
    icon:        '🌿',
    season:      'Kharif',
    phRange:     [6.0, 8.0],
    regions:     ['Faisalabad', 'Multan', 'Bahawalpur', 'Sahiwal'],
    water:       'Medium',
    duration:    '150-180 days',
    yield:       '1.5-2 tons/acre',
    fertilizer:  'N:150 P:80 K:80 kg/ha',
    score:       91,
    tip:         'Sow in April-May. Needs warm temperature above 25°C.',
    care: [
      'Sow when soil temperature is above 20°C',
      'Apply phosphorus and potassium at sowing time',
      'Irrigate every 10-15 days during boll formation',
      'Monitor for whitefly and bollworm regularly',
    ],
    bestMonths:   'April – May',
    harvestMonth: 'October – November',
  },
  {
    name:        'Maize',
    icon:        '🌽',
    season:      'Kharif',
    phRange:     [5.5, 7.0],
    regions:     ['Faisalabad', 'Lahore', 'Multan', 'Gujranwala'],
    water:       'Medium',
    duration:    '90-120 days',
    yield:       '2-4 tons/acre',
    fertilizer:  'N:180 P:80 K:80 kg/ha',
    score:       89,
    tip:         'Sow in April or July. Good for silage and grain both.',
    care: [
      'Apply full dose of phosphorus and potassium at sowing',
      'Split nitrogen — 1/3 at sowing, 2/3 at knee-high stage',
      'Irrigate at silking and grain filling stages',
      'Control fall armyworm early in season',
    ],
    bestMonths:   'April or July',
    harvestMonth: 'July or October',
  },
  {
    name:        'Sugarcane',
    icon:        '🎋',
    season:      'Year-round',
    phRange:     [6.0, 7.5],
    regions:     ['Faisalabad', 'Gujranwala', 'Lahore'],
    water:       'High',
    duration:    '12-14 months',
    yield:       '40-50 tons/acre',
    fertilizer:  'N:200 P:100 K:100 kg/ha',
    score:       85,
    tip:         'Plant in February-March. Needs heavy irrigation in summer.',
    care: [
      'Plant setts at 90 cm row spacing',
      'Apply full P and K at planting time',
      'Earth up at 3-4 months to prevent lodging',
      'Irrigate every 7-10 days in summer months',
    ],
    bestMonths:   'February – March',
    harvestMonth: 'December – February',
  },
  {
    name:        'Paddy',
    icon:        '🌾',
    season:      'Kharif',
    phRange:     [5.0, 6.5],
    regions:     ['Gujranwala', 'Sheikhupura', 'Hafizabad', 'Lahore'],
    water:       'High',
    duration:    '100-130 days',
    yield:       '2-3 tons/acre',
    fertilizer:  'N:100 P:50 K:50 kg/ha',
    score:       88,
    tip:         'Transplant in June-July. Needs flooded field conditions.',
    care: [
      'Maintain 5-7 cm standing water during vegetative stage',
      'Apply zinc sulfate if deficiency symptoms appear',
      'Drain field 2 weeks before harvest',
      'Control stem borer with recommended insecticides',
    ],
    bestMonths:   'June – July',
    harvestMonth: 'October – November',
  },
  {
    name:        'Barley',
    icon:        '🌿',
    season:      'Rabi',
    phRange:     [6.0, 7.5],
    regions:     ['Faisalabad', 'Multan', 'Lahore', 'Sahiwal'],
    water:       'Low',
    duration:    '90-120 days',
    yield:       '2-3 tons/acre',
    fertilizer:  'N:80 P:40 K:40 kg/ha',
    score:       82,
    tip:         'Sow in October-November. More drought tolerant than wheat.',
    care: [
      'Sow at shallow depth of 3-4 cm',
      'Apply nitrogen in 2 splits — sowing and tillering',
      'Requires less water than wheat — 2-3 irrigations',
      'Harvest when grain moisture is below 14%',
    ],
    bestMonths:   'October – November',
    harvestMonth: 'March – April',
  },
  {
    name:        'Millets',
    icon:        '🌾',
    season:      'Kharif',
    phRange:     [5.5, 7.5],
    regions:     ['Multan', 'Bahawalpur', 'Sahiwal', 'Faisalabad'],
    water:       'Low',
    duration:    '60-90 days',
    yield:       '1-2 tons/acre',
    fertilizer:  'N:60 P:30 K:30 kg/ha',
    score:       79,
    tip:         'Very drought tolerant. Best for low rainfall areas.',
    care: [
      'Sow in June-July when rains begin',
      'Thin seedlings to 15 cm spacing',
      'Minimal irrigation needed — rain fed mostly',
      'Harvest when 80% of grains are mature',
    ],
    bestMonths:   'June – July',
    harvestMonth: 'September – October',
  },
  {
    name:        'Pulses',
    icon:        '🫘',
    season:      'Rabi',
    phRange:     [6.0, 7.5],
    regions:     ['Faisalabad', 'Lahore', 'Gujranwala', 'Multan'],
    water:       'Low',
    duration:    '90-120 days',
    yield:       '0.8-1.5 tons/acre',
    fertilizer:  'N:20 P:50 K:30 kg/ha',
    score:       80,
    tip:         'Fix atmospheric nitrogen — great for soil health rotation.',
    care: [
      'Inoculate seed with rhizobium before sowing',
      'Apply phosphorus at sowing for nodule development',
      'Irrigate at flowering and pod filling stages',
      'Harvest when 70% of pods turn brown',
    ],
    bestMonths:   'October – November',
    harvestMonth: 'February – March',
  },
  {
    name:        'Ground Nuts',
    icon:        '🥜',
    season:      'Kharif',
    phRange:     [5.5, 7.0],
    regions:     ['Faisalabad', 'Multan', 'Sahiwal', 'Bahawalpur'],
    water:       'Medium',
    duration:    '90-130 days',
    yield:       '1-2 tons/acre',
    fertilizer:  'N:20 P:60 K:40 kg/ha',
    score:       83,
    tip:         'Needs well-drained sandy loam soil for pod development.',
    care: [
      'Sow in April-May when soil warms above 18°C',
      'Apply gypsum at flowering for calcium supply',
      'Avoid waterlogging — causes pod rot',
      'Harvest when leaves turn yellow and pods mature',
    ],
    bestMonths:   'April – May',
    harvestMonth: 'August – September',
  },
  {
    name:        'Oil seeds',
    icon:        '🌻',
    season:      'Rabi',
    phRange:     [6.0, 7.5],
    regions:     ['Faisalabad', 'Multan', 'Sahiwal', 'Lahore'],
    water:       'Low',
    duration:    '90-110 days',
    yield:       '1-1.5 tons/acre',
    fertilizer:  'N:120 P:60 K:40 kg/ha',
    score:       78,
    tip:         'Drought tolerant. Good for water scarce areas of Punjab.',
    care: [
      'Sow in October-November for Rabi season',
      'Apply boron fertilizer to prevent empty seeds',
      'Irrigate at flowering and seed filling stages',
      'Harvest when 75% of pods turn brown',
    ],
    bestMonths:   'October – November',
    harvestMonth: 'February – March',
  },
  {
    name:        'Tobacco',
    icon:        '🍃',
    season:      'Rabi',
    phRange:     [5.5, 7.5],
    regions:     ['Multan', 'Faisalabad', 'Lahore'],
    water:       'Medium',
    duration:    '90-120 days',
    yield:       '1-2 tons/acre',
    fertilizer:  'N:90 P:45 K:90 kg/ha',
    score:       75,
    tip:         'High potassium requirement for quality leaf production.',
    care: [
      'Transplant seedlings at 6-8 leaf stage',
      'Top the plant at flowering to improve leaf quality',
      'Irrigate regularly but avoid waterlogging',
      'Harvest leaves from bottom upward as they mature',
    ],
    bestMonths:   'November – December',
    harvestMonth: 'March – April',
  },
]
// GET all crops with filters
router.get('/', async (req, res) => {
  try {
    const { region, season, water } = req.query

    let filtered = cropDatabase

    if (region && region !== 'All Regions') {
      filtered = filtered.filter(c => c.regions.includes(region))
    }
    if (season && season !== 'All Seasons') {
      filtered = filtered.filter(c => c.season === season)
    }
    if (water && water !== 'Any Water Need') {
      filtered = filtered.filter(c => c.water === water)
    }

    res.json({
      success: true,
      count:   filtered.length,
      crops:   filtered,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET single crop by name
router.get('/:name', async (req, res) => {
  try {
    const crop = cropDatabase.find(
      c => c.name.toLowerCase() === req.params.name.toLowerCase()
    )
    if (!crop) return res.status(404).json({ error: 'Crop not found' })
    res.json({ success: true, crop })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router