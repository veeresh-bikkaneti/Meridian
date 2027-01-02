/** Station-local teaching text, keyed by lesson id. */
export interface StoryParagraph { step: number; heading: string; body: string }
export interface RangeStory {
  lessonId: string; topicId: string; hook: string; story: string;
  demonstration: string; recap: string; paragraphs: StoryParagraph[];
}
export const RANGE_STORIES: readonly RangeStory[] = [
  {
    "lessonId": "range-lesson-rangeland-basics",
    "topicId": "range:rangeland-basics",
    "hook": "Pip steps into tall grass that rustles in the sun. Reed tips a round hat and asks what kind of land goes on past the hill.",
    "story": "Reed says a rangeland is land where the native plants are mostly grasses, grass-like plants, forbs, or shrubs, managed as a natural ecosystem. A grassland is the kind covered mostly by grasses. A shrubland is the kind covered mostly by shrubs.",
    "demonstration": "They look at two slopes. One is a sea of grass. The other is dotted with woody shrubs. Reed says both can be rangeland. A wheat field that is plowed and planted every year is a different kind of land.",
    "recap": "Pip repeats the three words: rangeland, grassland, shrubland. The prairie is not a parking lot and not a pot on a shelf. It is a living link.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "A warm morning on the prairie",
        "body": "Pip steps into tall grass that rustles in the sun. Reed tips a round hat and asks what kind of land goes on past the hill."
      },
      {
        "step": 1,
        "heading": "What the word means",
        "body": "Reed says a rangeland is land where the native plants are mostly grasses, grass-like plants, forbs, or shrubs, managed as a natural ecosystem. A grassland is the kind covered mostly by grasses. A shrubland is the kind covered mostly by shrubs."
      },
      {
        "step": 2,
        "heading": "See it in the field",
        "body": "They look at two slopes. One is a sea of grass. The other is dotted with woody shrubs. Reed says both can be rangeland. A wheat field that is plowed and planted every year is a different kind of land."
      },
      {
        "step": 3,
        "heading": "Four parts hold hands",
        "body": "Rain and heat, the soil underfoot, the plants, and the animals all change together. If the year is dry or the soil is thin, different plants get the chance to grow, and the animals feel that change."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Pip repeats the three words: rangeland, grassland, shrubland. The prairie is not a parking lot and not a pot on a shelf. It is a living link."
      }
    ]
  },
  {
    "lessonId": "range-lesson-plant-identification",
    "topicId": "range:plant-identification",
    "hook": "Pip holds up two plants. One leaf is long and narrow. The other is wide. Reed kneels so they can look without picking the whole prairie.",
    "story": "A grass is in the grass family and usually shows a long narrow leaf. A forb is a broad-leaved herb that is not a grass, a sedge, or a rush. A shrub is woody, with several stems, and stays shorter than a tree.",
    "demonstration": "Reed points to a tall blue-green grass whose seed head often splits into three parts. That shape is big bluestem, and mature plants commonly reach six to eight feet. Nearby, a bunchgrass about three feet tall is little bluestem.",
    "recap": "Grass, forb, shrub. Then the two bluestems by height and seed head. Pip can tell them apart on the next hill.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "Pip picks a leaf",
        "body": "Pip holds up two plants. One leaf is long and narrow. The other is wide. Reed kneels so they can look without picking the whole prairie."
      },
      {
        "step": 1,
        "heading": "Three groups",
        "body": "A grass is in the grass family and usually shows a long narrow leaf. A forb is a broad-leaved herb that is not a grass, a sedge, or a rush. A shrub is woody, with several stems, and stays shorter than a tree."
      },
      {
        "step": 2,
        "heading": "Two native grasses",
        "body": "Reed points to a tall blue-green grass whose seed head often splits into three parts. That shape is big bluestem, and mature plants commonly reach six to eight feet. Nearby, a bunchgrass about three feet tall is little bluestem."
      },
      {
        "step": 3,
        "heading": "Look, then name",
        "body": "Pip sorts five plants: narrow leaf, broad leaf, woody stems, three-part head, waist-high bunch. The name comes after the shape. The picture never needs a written label."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Grass, forb, shrub. Then the two bluestems by height and seed head. Pip can tell them apart on the next hill."
      }
    ]
  },
  {
    "lessonId": "range-lesson-ecological-sites",
    "topicId": "range:ecological-sites",
    "hook": "Pip and Reed stand where a green hill meets a paler one. The clouds dropped the same rain on both.",
    "story": "Reed says an ecological site is a kind of land with its own physical character. It can grow a different plant community from the land next door, and it can answer management differently.",
    "demonstration": "Plant cover is how much ground the plants hide. A site's water function includes catching, storing, and safely letting water go. The surest protection is the right amount and kind of vegetation. There is no single soak-in number for every prairie.",
    "recap": "Site, cover, rain, health. Pip does not borrow one pasture's number for a different hill.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "Two hills, one rain",
        "body": "Pip and Reed stand where a green hill meets a paler one. The clouds dropped the same rain on both."
      },
      {
        "step": 1,
        "heading": "Ecological site",
        "body": "Reed says an ecological site is a kind of land with its own physical character. It can grow a different plant community from the land next door, and it can answer management differently."
      },
      {
        "step": 2,
        "heading": "Cover and rain",
        "body": "Plant cover is how much ground the plants hide. A site's water function includes catching, storing, and safely letting water go. The surest protection is the right amount and kind of vegetation. There is no single soak-in number for every prairie."
      },
      {
        "step": 3,
        "heading": "Health",
        "body": "Rangeland health asks whether the soil, the vegetation, the water, and the processes of that place are still holding together. Bare washing ground is a clue to look closer, not a score written in the sky."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Site, cover, rain, health. Pip does not borrow one pasture's number for a different hill."
      }
    ]
  },
  {
    "lessonId": "range-lesson-grazing-and-recovery",
    "topicId": "range:grazing-and-recovery",
    "hook": "Pip watches cattle graze one green patch. Reed says grazing is simply the animals eating the plants.",
    "story": "The gate opens. The herd walks to the next paddock. The first patch is quiet.",
    "demonstration": "Rest means that patch is left ungrazed for a set time. Rotational grazing, the lesson's name for rotational stocking, moves animals among two or more paddocks so each one is grazed and then rested.",
    "recap": "Graze, move, rest, regrow. The neighbor who never moves the herd is the contrast. Rain and season still get a vote.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "The herd takes a bite",
        "body": "Pip watches cattle graze one green patch. Reed says grazing is simply the animals eating the plants."
      },
      {
        "step": 1,
        "heading": "Then they move",
        "body": "The gate opens. The herd walks to the next paddock. The first patch is quiet."
      },
      {
        "step": 2,
        "heading": "Rest",
        "body": "Rest means that patch is left ungrazed for a set time. Rotational grazing, the lesson's name for rotational stocking, moves animals among two or more paddocks so each one is grazed and then rested."
      },
      {
        "step": 3,
        "heading": "Leaves and roots",
        "body": "While the patch rests, leaves can regrow and roots can recover. A dry season or the wrong time of year can slow that. Recovery is not the same on every date."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Graze, move, rest, regrow. The neighbor who never moves the herd is the contrast. Rain and season still get a vote."
      }
    ]
  },
  {
    "lessonId": "range-lesson-stocking-and-measurement",
    "topicId": "range:stocking-and-measurement",
    "hook": "Pip and Reed measure a practice pasture: 100 acres at 1,200 pounds of dry forage an acre. Total forage is 120,000 pounds.",
    "story": "They do not plan to use every pound. A stated harvest fraction of 40 percent leaves a share for the land. Usable forage is 48,000 pounds. The fraction is for this example, not a rule for every site.",
    "demonstration": "One animal unit is about a 1,000 pound cow, with or without a calf up to six months. One published intake is about 26 pounds of oven-dry forage a day, and an animal unit month is 30 of those days, about 780 pounds. This problem instead states 800 pounds per animal unit month, so 48,000 divided by 800 is 60 animal unit months available.",
    "recap": "Measure, keep a share, convert with the stated number, compare demand, then adjust. A dry year can change the offer.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "Measure the grass",
        "body": "Pip and Reed measure a practice pasture: 100 acres at 1,200 pounds of dry forage an acre. Total forage is 120,000 pounds."
      },
      {
        "step": 1,
        "heading": "Keep a share",
        "body": "They do not plan to use every pound. A stated harvest fraction of 40 percent leaves a share for the land. Usable forage is 48,000 pounds. The fraction is for this example, not a rule for every site."
      },
      {
        "step": 2,
        "heading": "Animal units and AUM",
        "body": "One animal unit is about a 1,000 pound cow, with or without a calf up to six months. One published intake is about 26 pounds of oven-dry forage a day, and an animal unit month is 30 of those days, about 780 pounds. This problem instead states 800 pounds per animal unit month, so 48,000 divided by 800 is 60 animal unit months available."
      },
      {
        "step": 3,
        "heading": "Demand, stocking, capacity",
        "body": "Ten such animals for 3 months need 30 animal unit months. Stocking rate is the grazing you actually apply. Carrying capacity is what the land can sustain. Utilization is forage removed divided by forage produced. If 400 pounds of 1,000 are removed, utilization is 40 percent."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Measure, keep a share, convert with the stated number, compare demand, then adjust. A dry year can change the offer."
      }
    ]
  },
  {
    "lessonId": "range-lesson-invasives-and-succession",
    "topicId": "range:invasives-and-succession",
    "hook": "Pip and Reed start in a prairie where the native plants touch. Little soil shows.",
    "story": "A scrape opens bare ground. Disturbance, in this lesson, is the event that opens the cover.",
    "demonstration": "An introduced plant, one that was not part of the original flora, can land in that bare spot and spread. Nearby, the intact prairie has less open soil, so the same plant has a harder start. Succession is this kind of change over time. Not every site follows one sequence.",
    "recap": "Native cover, bare ground, introduced plant, two branches, then care. Pip does not say every prairie must fail.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "A native prairie",
        "body": "Pip and Reed start in a prairie where the native plants touch. Little soil shows."
      },
      {
        "step": 1,
        "heading": "A disturbance",
        "body": "A scrape opens bare ground. Disturbance, in this lesson, is the event that opens the cover."
      },
      {
        "step": 2,
        "heading": "A new plant",
        "body": "An introduced plant, one that was not part of the original flora, can land in that bare spot and spread. Nearby, the intact prairie has less open soil, so the same plant has a harder start. Succession is this kind of change over time. Not every site follows one sequence."
      },
      {
        "step": 3,
        "heading": "Help the natives",
        "body": "If someone notices the new plant early, restoration can help the native plants take the space back. Waiting until the natives are gone is a different, sadder choice."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Native cover, bare ground, introduced plant, two branches, then care. Pip does not say every prairie must fail."
      }
    ]
  },
  {
    "lessonId": "range-lesson-adaptive-stewardship",
    "topicId": "range:adaptive-stewardship",
    "hook": "Pip sketches the same stream bank in June and again later. Monitoring is that second look, so a trend is visible.",
    "story": "Reed calls the land along the water riparian. A healthy one has enough of the right plants to catch, store, and safely release water, and to hold the bank. Those plants also help sustain animal life. That is the wildlife cover in this lesson.",
    "demonstration": "If the year turns dry, forage can drop. A drought plan changes animal numbers or the time they stay, so demand does not sit above what the land can sustain. Carrying capacity is not a single forever number.",
    "recap": "Watch, adjust, leave cover. Pip's plan can change when the rain changes.",
    "paragraphs": [
      {
        "step": 0,
        "heading": "Look again",
        "body": "Pip sketches the same stream bank in June and again later. Monitoring is that second look, so a trend is visible."
      },
      {
        "step": 1,
        "heading": "The green strip",
        "body": "Reed calls the land along the water riparian. A healthy one has enough of the right plants to catch, store, and safely release water, and to hold the bank. Those plants also help sustain animal life. That is the wildlife cover in this lesson."
      },
      {
        "step": 2,
        "heading": "A dry year",
        "body": "If the year turns dry, forage can drop. A drought plan changes animal numbers or the time they stay, so demand does not sit above what the land can sustain. Carrying capacity is not a single forever number."
      },
      {
        "step": 3,
        "heading": "One plan",
        "body": "The capstone plan uses the earlier ideas on purpose: rest a paddock, compare animal unit months with the forage you measured, protect the stream plants, and look again."
      },
      {
        "step": 4,
        "heading": "Hold onto it",
        "body": "Watch, adjust, leave cover. Pip's plan can change when the rain changes."
      }
    ]
  }
];

export function storyFor(lessonId: string): RangeStory | null {
  return RANGE_STORIES.find((story) => story.lessonId === lessonId) ?? null;
}
