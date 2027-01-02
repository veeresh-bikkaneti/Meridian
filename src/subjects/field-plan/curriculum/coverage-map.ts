/** Coverage sidecar: field-plan cannot carry topicId on the frozen
 * record until the integrator adds it to the shared schema, so the
 * coverage fields live here, keyed by record id, and the station
 * validator checks them strictly. */
import type { SourceCitation } from "../../kit/lesson-schema.ts";
export interface CoverageEntry {
  id: string; topicId: string; tier: string; lessonId: string;
  taughtConcepts: string[]; source: SourceCitation;
  educatorVerdict: string; released: boolean; contentHash: string;
}
export const FIELD_PLAN_COVERAGE: CoverageEntry[] = [
  {
    "id": "field-plan:state-problem:name-the-problem",
    "topicId": "field-plan:state-problem",
    "tier": "beginner",
    "lessonId": "field-plan:state-problem:lesson",
    "taughtConcepts": [
      "who-affected"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "e473c6212fcf205636eb2a7525b1317810d2481171a127c69033c1a9147d1476"
  },
  {
    "id": "field-plan:state-problem:puddle-slope",
    "topicId": "field-plan:state-problem",
    "tier": "explorer",
    "lessonId": "field-plan:state-problem:lesson",
    "taughtConcepts": [
      "cause-effect",
      "where-when"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "1dff8de0fdcd5f912c1bc4e5a45fdd949722c03bc3881cec425466048f959b97"
  },
  {
    "id": "field-plan:state-problem:scope-choice",
    "topicId": "field-plan:state-problem",
    "tier": "field-ready",
    "lessonId": "field-plan:state-problem:lesson",
    "taughtConcepts": [
      "scope",
      "who-affected"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "ea38e64b27688140ce96d28b50c9a57032d690b5e4a33d3bcacabe2249b44309"
  },
  {
    "id": "field-plan:state-problem:defend-mud",
    "topicId": "field-plan:state-problem",
    "tier": "master",
    "lessonId": "field-plan:state-problem:lesson",
    "taughtConcepts": [
      "clear-statement",
      "cause-effect"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "24e5f45cfbb036b0d77017c05fa10d4c6db35eb41a6401f203e35ed9dbae932a"
  },
  {
    "id": "field-plan:data:count-first",
    "topicId": "field-plan:gather-evidence",
    "tier": "beginner",
    "lessonId": "field-plan:gather-evidence:lesson",
    "taughtConcepts": [
      "count-first"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "66a0f779dc31fffc491cc347b0e96f7eea0ebd2f6175ed86226144b7e9e87472"
  },
  {
    "id": "field-plan:present:use-data",
    "topicId": "field-plan:gather-evidence",
    "tier": "explorer",
    "lessonId": "field-plan:gather-evidence:lesson",
    "taughtConcepts": [
      "use-data"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "226a886abaa9a2a3b06eb51607593783fa7561ce2069c0a0a727327a0a8a45dc"
  },
  {
    "id": "field-plan:gather-evidence:photo-vs-measures",
    "topicId": "field-plan:gather-evidence",
    "tier": "field-ready",
    "lessonId": "field-plan:gather-evidence:lesson",
    "taughtConcepts": [
      "measurement",
      "repeat-check",
      "evidence-fit"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "5273cce77b95e0b1985945c68247bea121d95a1a3db9e19854a6d86f79d6d442"
  },
  {
    "id": "field-plan:gather-evidence:odd-reading",
    "topicId": "field-plan:gather-evidence",
    "tier": "master",
    "lessonId": "field-plan:gather-evidence:lesson",
    "taughtConcepts": [
      "repeat-check",
      "source-quality",
      "evidence-fit"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "e9d31cf9891b7feb7b254cb5493cc85bb210026a6f0e7e01907d1689ef758701"
  },
  {
    "id": "field-plan:plan:alternatives",
    "topicId": "field-plan:compare-alternatives",
    "tier": "beginner",
    "lessonId": "field-plan:compare-alternatives:lesson",
    "taughtConcepts": [
      "compare-options"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "7b565049ff38a0bfe9d79988ef53872a35cabad7f1e22b69461194baf9814626"
  },
  {
    "id": "field-plan:compare-alternatives:bins-hedge",
    "topicId": "field-plan:compare-alternatives",
    "tier": "explorer",
    "lessonId": "field-plan:compare-alternatives:lesson",
    "taughtConcepts": [
      "benefits",
      "drawbacks"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "47a33a391f9ca0dfa939ec45964d51dfb00f1054937601e22ba47a794f3ac536"
  },
  {
    "id": "field-plan:compare-alternatives:criteria-pick",
    "topicId": "field-plan:compare-alternatives",
    "tier": "field-ready",
    "lessonId": "field-plan:compare-alternatives:lesson",
    "taughtConcepts": [
      "fit-criteria",
      "tradeoff"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "43fca094beb38ebb943ace4fcac722c84ee36e1ec0a54f3f06481600e5219b8a"
  },
  {
    "id": "field-plan:compare-alternatives:cheaper-challenge",
    "topicId": "field-plan:compare-alternatives",
    "tier": "master",
    "lessonId": "field-plan:compare-alternatives:lesson",
    "taughtConcepts": [
      "fit-criteria",
      "tradeoff",
      "options-list"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "b1ca7fc319d01d0f9ed8ac900b59d6831b51b88fb9b1db2be19b1210f68dcd66"
  },
  {
    "id": "field-plan:budget-timeline:add-costs",
    "topicId": "field-plan:budget-timeline",
    "tier": "beginner",
    "lessonId": "field-plan:budget-timeline:lesson",
    "taughtConcepts": [
      "cost-list",
      "total-budget"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "4a887120e6d05ddb69cea3257b433c5b236aa68736f12f119e230d797c52e261"
  },
  {
    "id": "field-plan:plan:who-pays",
    "topicId": "field-plan:budget-timeline",
    "tier": "explorer",
    "lessonId": "field-plan:budget-timeline:lesson",
    "taughtConcepts": [
      "who-pays"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "9eaf691a24188c608a86506cc912012099476b3d5577b327560444d45452d49d"
  },
  {
    "id": "field-plan:budget-timeline:buffer-safety",
    "topicId": "field-plan:budget-timeline",
    "tier": "field-ready",
    "lessonId": "field-plan:budget-timeline:lesson",
    "taughtConcepts": [
      "buffer",
      "feasibility"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "b0d191265b7eba85b4821d223bd8269b63ddf0661798f20ef2a10b83feeb10a9"
  },
  {
    "id": "field-plan:budget-timeline:budget-cut",
    "topicId": "field-plan:budget-timeline",
    "tier": "master",
    "lessonId": "field-plan:budget-timeline:lesson",
    "taughtConcepts": [
      "total-budget",
      "timeline-steps",
      "buffer",
      "feasibility"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "baf05898ca73bc928917761b3bf46ab9b1295d1fa441f8f87d0f5a29b4de3f80"
  },
  {
    "id": "field-plan:steps:order",
    "topicId": "field-plan:team-talk",
    "tier": "beginner",
    "lessonId": "field-plan:team-talk:lesson",
    "taughtConcepts": [
      "talk-order"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "900adc53652e375c2df43a532411523bc9805b8d1d28d629250da96c638567a6"
  },
  {
    "id": "field-plan:present:everyone-speaks",
    "topicId": "field-plan:team-talk",
    "tier": "explorer",
    "lessonId": "field-plan:team-talk:lesson",
    "taughtConcepts": [
      "everyone-speaks"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "1493844df0e85a149d7f1b5f7ad78f118ec3d33817c481ddeeee6dd79092f9c9"
  },
  {
    "id": "field-plan:team-talk:shared-vs-solo",
    "topicId": "field-plan:team-talk",
    "tier": "field-ready",
    "lessonId": "field-plan:team-talk:lesson",
    "taughtConcepts": [
      "roles",
      "speaking-turns",
      "handoffs"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "55e6ece50c6376ab9bf5d04598d53de4e384c44d9751e613e9cd2e511ec6ecaa"
  },
  {
    "id": "field-plan:team-talk:absent-member",
    "topicId": "field-plan:team-talk",
    "tier": "master",
    "lessonId": "field-plan:team-talk:lesson",
    "taughtConcepts": [
      "roles",
      "shared-plan",
      "signposting"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "4c1f73532f20ab8dca373c34ef10127cafb5c0521b1f130d4f80d020d3332651"
  },
  {
    "id": "field-plan:present-clearly:plain-words",
    "topicId": "field-plan:present-clearly",
    "tier": "beginner",
    "lessonId": "field-plan:present-clearly:lesson",
    "taughtConcepts": [
      "plain-words"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "6b95dea6cc568b08a3c4deb1511acdf8a2c8dec186067501f7c2dfc909de2d44"
  },
  {
    "id": "field-plan:present-clearly:chart-and-sentence",
    "topicId": "field-plan:present-clearly",
    "tier": "explorer",
    "lessonId": "field-plan:present-clearly:lesson",
    "taughtConcepts": [
      "visual-aid",
      "plain-words"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "483110b2b5ea7564bc908c104ba4b63aa3d1cdbfd784b82531024d488dea073a"
  },
  {
    "id": "field-plan:present-clearly:retell-test",
    "topicId": "field-plan:present-clearly",
    "tier": "field-ready",
    "lessonId": "field-plan:present-clearly:lesson",
    "taughtConcepts": [
      "pace-volume",
      "plain-words",
      "closing-ask"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "1557824c3747fbeb1d3974fbbe2e2faf1d5230fd640a994fbc42fcf74147cd1d"
  },
  {
    "id": "field-plan:present-clearly:simple-chart",
    "topicId": "field-plan:present-clearly",
    "tier": "master",
    "lessonId": "field-plan:present-clearly:lesson",
    "taughtConcepts": [
      "visual-aid",
      "opening-hook"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "be6c6c99b70540ee7807f4b331c6f5d52089d7493474bd7004f7a2e4af35582c"
  },
  {
    "id": "field-plan:judge:questions",
    "topicId": "field-plan:judges-limits",
    "tier": "beginner",
    "lessonId": "field-plan:judges-limits:lesson",
    "taughtConcepts": [
      "judge-questions"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "1e23f38f5c03aafc198b34528f855be71092c2b614703019d448e464fa4fe0aa"
  },
  {
    "id": "field-plan:judge:limits",
    "topicId": "field-plan:judges-limits",
    "tier": "explorer",
    "lessonId": "field-plan:judges-limits:lesson",
    "taughtConcepts": [
      "admit-limits"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "88196f59f35371f3cdd609c3300e53643b9f29cb36fffc489ee78a76d775e7b9"
  },
  {
    "id": "field-plan:judges-limits:guess-vs-admit",
    "topicId": "field-plan:judges-limits",
    "tier": "field-ready",
    "lessonId": "field-plan:judges-limits:lesson",
    "taughtConcepts": [
      "admit-limit",
      "next-step"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "f2ab2387fdadf0a4b5c4f1735e6b34a337bfcc591429cb5cb741705b697d5ad9"
  },
  {
    "id": "field-plan:judges-limits:hard-constraint",
    "topicId": "field-plan:judges-limits",
    "tier": "master",
    "lessonId": "field-plan:judges-limits:lesson",
    "taughtConcepts": [
      "listen-question",
      "answer-directly",
      "admit-limit",
      "stay-calm"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED",
    "released": false,
    "contentHash": "f5391ee8e3e6730309a2f953f0d0d012b07d8064aa180bb0784ad8dd6d31fe45"
  }
];
