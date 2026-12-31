/** Second animated workflow per topic (erosion: third): the
 * lifecycle / step-by-step workflow kids follow with the dot,
 * narration-synced by cues from the taught lesson sentences.
 * Only concepts the topic lesson already teaches. Rendering in
 * SoilDiagram.tsx on the shared kit component. */
import type { SoilDiagramData } from "./diagrams.ts";

export const SOIL_WORKFLOW_DIAGRAMS: Record<string, SoilDiagramData> = {
  "soil:formation-horizons": { id: "formation-lifecycle", title: "Soil grows up: the long lifecycle", motionCaption: "Follow the dot: rock breaks down, layers stack up, and time does the slow work.", steps: [
    { picture: "🪨", from: "Parent material", to: "Weathering breaks it", label: "rain, roots, time", explanation: "Climate, living things and time break parent material — the rock or sediment soil starts from.", cues: ["five helpers", "parent material", "climate", "time itself"] },
    { picture: "🍂", from: "Weathering breaks it", to: "Dark top grows", label: "leaves and roots", explanation: "Roots feed in the dark topsoil while fallen leaves add decayed plant material.", cues: ["dark topsoil", "most roots feed", "decayed plant"] },
    { picture: "🌈", from: "Dark top grows", to: "Bands stack up", label: "O A E B C R", explanation: "Horizons stack top to bottom as water washes bits down and they gather below.", cues: ["horizons stack", "top to bottom", "washed-down"] },
    { picture: "⏳", from: "Bands stack up", to: "Mature soil profile", label: "long, long time", explanation: "Reading the whole profile tells the story: how deep, which bands, where material gathered.", cues: ["reading a profile", "whole story", "hilltop", "hollow"] },
  ]},
  "soil:texture-feel": { id: "texture-triangle-workflow", title: "Feel it, ribbon it, name it", motionCaption: "Follow the dot from a wet pinch to the name on the triangle.", steps: [
    { picture: "💧", from: "Moist pinch", to: "Roll a ball", label: "wet and squeeze", explanation: "Moisten the soil and roll a ball: no ball at all means mostly sand.", cues: ["moisten", "roll a ball", "no ball"] },
    { picture: "👍", from: "Roll a ball", to: "Squeeze a ribbon", label: "thumb and finger", explanation: "Squeeze a ribbon between thumb and finger — longer and stickier means more clay.", cues: ["ribbon", "thumb and finger", "longer"] },
    { picture: "🧮", from: "Squeeze a ribbon", to: "Parts add to 100", label: "sand, silt, clay", explanation: "The three parts always add to 100 percent, so the third part is what remains.", cues: ["add to 100", "three parts", "percent"] },
    { picture: "🔺", from: "Parts add to 100", to: "Plot on the triangle", label: "where parts meet", explanation: "The texture triangle names the class where the three percentages meet.", cues: ["texture triangle", "triangle names", "percentages meet"] },
    { picture: "🏷️", from: "Plot on the triangle", to: "Name the class", label: "loam and friends", explanation: "Balanced mixes are loam; clay-rich lean clay loam and sand-rich lean sandy loam.", cues: ["loam", "clay loam", "sandy loam", "lab measures"] },
  ]},
  "soil:structure-color-drainage": { id: "drainage-water-flow", title: "Rain in, down, or stuck?", motionCaption: "Follow the raindrop: through crumb pores it drains, on squashed soil it pools.", steps: [
    { picture: "🌧️", from: "Rain falls", to: "Crumbs and pores", label: "pores drink it in", explanation: "Soft round crumbs let roots and water move easily through the pores between them.", cues: ["round crumbs", "granular", "move easily"] },
    { picture: "⬇️", from: "Crumbs and pores", to: "Water drains down", label: "permeability", explanation: "Permeability is how fast water moves through — sandy layers let it rush, clay lets it creep.", cues: ["permeability", "moves through", "drainage class"] },
    { picture: "👣", from: "Water drains down", to: "Squashed pores pool", label: "compaction crushes", explanation: "Compaction crushes the pores between crumbs, so water and roots move poorly and water pools.", cues: ["compaction", "crushes the pores", "move poorly"] },
    { picture: "🎨", from: "Squashed pores pool", to: "Grey, rusty mottles", label: "wet, then air returns", explanation: "Grey means long wet spells short of air; rusty mottles mean the water level rises and falls.", cues: ["grey", "mottles", "rises and falls", "munsell"] },
  ]},
  "soil:ph-nutrients-fertility": { id: "ph-nutrient-uptake", title: "pH unlocks plant food", motionCaption: "Follow the dot: test, lime, and roots can finally take in food.", steps: [
    { picture: "🧪", from: "Test the pH", to: "Acid locks food", label: "below 7 is acid", explanation: "Below 7 is acid, and strong acidity locks up nutrients so roots struggle to take them in.", cues: ["below 7", "acidity", "lock up", "ten times"] },
    { picture: "🤍", from: "Acid locks food", to: "Spread lime", label: "crushed rock", explanation: "Lime is crushed rock spread on acid soil to lift pH toward neutral.", cues: ["lime", "crushed rock", "lifts ph"] },
    { picture: "⚖️", from: "Spread lime", to: "Near neutral", label: "food unlocks", explanation: "Near neutral, roots can take in nutrients again, and dark organic matter holds food and water.", cues: ["neutral", "organic matter", "holds water"] },
    { picture: "🌱", from: "Near neutral", to: "Roots take in food", label: "plants feed", explanation: "Living roots feed soil life, hold soil in place, and take in the food they need.", cues: ["living roots", "feed soil life", "healthy soil"] },
    { picture: "🌻", from: "Roots take in food", to: "Healthy growth", label: "test, then feed", explanation: "Fixing hungry soil starts with a test, then lime and organic matter as the test directs.", cues: ["starts with a test", "as the test directs", "fertility"] },
  ]},
  "soil:erosion-conservation": { id: "erosion-cycle", title: "Loosen, carry, settle — cover breaks it", motionCaption: "Follow one soil bit downhill, then see how cover and roots stop the trip.", steps: [
    { picture: "🌧️", from: "Rain or wind hits", to: "Bare soil loosens", label: "no armour on top", explanation: "Erosion is soil carried away by water or wind, starting where the surface is bare.", cues: ["carried away", "sheet erosion", "bare"] },
    { picture: "🌊", from: "Bare soil loosens", to: "Runoff carries it", label: "fast water, more soil", explanation: "Faster runoff carries far more soil, cutting rills and then gullies.", cues: ["faster runoff", "rills", "gullies"] },
    { picture: "🏞️", from: "Runoff carries it", to: "Soil settles out", label: "slow water drops it", explanation: "A grass buffer slows muddy runoff and traps sediment before it reaches the water.", cues: ["buffer", "traps sediment", "slows muddy"] },
    { picture: "🌿", from: "Soil settles out", to: "Cover holds soil", label: "cover breaks the cycle", explanation: "Cover and residue armour the surface, and contour rows and terraces hold water on the slope.", cues: ["cover and residue", "armour", "contour", "terraces"] },
  ]},
  "soil:land-capability-use": { id: "capability-workflow", title: "Check the land, class it, use it well", motionCaption: "Follow the dot from walking the site to the best safe use.", steps: [
    { picture: "🚶", from: "Walk the site", to: "Check slope, depth", label: "steep? shallow?", explanation: "Steep, shallow or stony soil limits what land can do — subclass s warns of shallow or stony.", cues: ["steep", "shallow", "stony", "subclass"] },
    { picture: "💧", from: "Check slope, depth", to: "Check wetness", label: "water limits: w", explanation: "Subclass w means water in or on the soil limits the land, like a wet low clay.", cues: ["wetness", "letter w", "wet low"] },
    { picture: "⚠️", from: "Check wetness", to: "Worst limit rules", label: "limiting factor", explanation: "The limiting factor is the worst problem, and it sets how the land can be used.", cues: ["limiting factor", "worst problem"] },
    { picture: "🔢", from: "Worst limit rules", to: "Class 1 to 8", label: "1 fewest limits", explanation: "Capability classes run 1 to 8: class 1 fewest limits, class 8 most limits.", cues: ["classes run", "class 1", "class 8"] },
    { picture: "🌳", from: "Class 1 to 8", to: "Best safe use", label: "match use to land", explanation: "Crops on the best class, pasture and trees on severe limits, wildlife on class 8.", cues: ["pasture", "prime farmland", "suitability", "best class"] },
  ]},
  "soil:survey-maps-site": { id: "survey-workflow", title: "Map it, check it, record it, decide", motionCaption: "Follow the dot from coloured map patches to a decision you can defend.", steps: [
    { picture: "🗺️", from: "Draw the area", to: "Find map units", label: "coloured patches", explanation: "A soil survey is maps plus data; one map unit is an area dominated by named soils.", cues: ["soil survey", "map unit", "web soil survey"] },
    { picture: "⭐", from: "Find map units", to: "Read the ratings", label: "fit for the plan?", explanation: "Ratings warn before building — very limited means plan a special design or a new site.", cues: ["ratings", "very limited", "somewhat limited"] },
    { picture: "📍", from: "Read the ratings", to: "Visit the exact spot", label: "maps are county-scale", explanation: "Maps are county-scale, so at one exact spot a field check wins over the map.", cues: ["county-scale", "exact spot", "field check"] },
    { picture: "🔩", from: "Visit the exact spot", to: "Record auger checks", label: "texture, colour, wetness", explanation: "An auger checks texture, colour, wetness and depth to limits on site.", cues: ["auger", "depth to limits", "on site"] },
    { picture: "✅", from: "Record auger checks", to: "Decide and defend", label: "survey + field check", explanation: "A strong site decision reads the survey, verifies in the field, then defends the plan with both.", cues: ["defends the plan", "verifies in the field", "soil-health plan"] },
  ]},
};
