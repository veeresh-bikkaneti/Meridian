# Forest Cruiser sources

Every constant and formula in this subject comes from a
public-domain United States government page, opened and read
before it was cited. No contest study material was used; every
question here is original. Confidence is high where the page
prints the exact figure or formula, medium where the page
supports the method and the last step is plain geometry.

| Constant or fact | Value used | Source | Confidence |
| :--- | :--- | :--- | :--- |
| Diameter measuring height | 4.5 ft (1.37 m) above the ground; the chapter prints it twice: basal area of a tree is measured 4.5 ft (1.37 m) above the ground, and diameter is conventionally measured at exactly 4.5 ft (1.37 m) above the ground surface (HOW TO MEASURE DBH, p. HT-28) | https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf | high |
| Diameter from a circumference tape | diameter = circumference / pi; worked example 46.5 in around is about 14.8 in across | https://www.fs.usda.gov/nrs/local-resources/downloads/i-tree-learning-lab-v042109.pdf | high |
| Basal area factor | 0.005454 square feet per squared inch of diameter; the handbook form is basal area = trees per acre x quadratic mean diameter squared x 0.005454 | https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf | high |
| Basal area factor, derivation | pi / (4 x 144) = 0.005454, the circle-area factor with square inches turned into square feet | https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf | high |
| Square feet in one acre | 43,560 | https://pubs.usgs.gov/ds/340/section.html | high |
| Trees per acre from square spacing | trees per acre = 43,560 / spacing squared, spacing in feet | https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf | high |
| Percent-slope height | read the percent scale to the top and to the base; height is baseline times the top reading over 100, with the base reading added back when it is negative (HOW TO MEASURE PLANT HEIGHT, equation HT-1, p. HT-26: height from the percent-slope readings to top and bottom over the horizontal distance) | https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf | high |
| Angle height | height above the eye is baseline times the tangent of the sighting angle, then eye height is added; the sighting method is the same clinometer method as the percent scale above (HOW TO MEASURE PLANT HEIGHT, p. HT-26), and the tangent step is the right-triangle definition | https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf | medium |
| International quarter-inch log rule | board feet per 4-foot section = 0.904762 x (0.22 D squared - 0.71 D), D the small-end diameter inside the outer layer, in inches | https://www.fs.usda.gov/ne/newtown_square/publications/resource_bulletins/pdfs/2004/ne_rb161.pdf | high |
| Log rule corroboration | the same formula printed as 0.905 x (0.22 x diameter squared - 0.71 x diameter), for quarter-inch kerf and 4-foot sections | https://www.fs.usda.gov/pnw/pubs/pnw_rn495.pdf | high |
| Log taper allowance | half an inch of taper allowed for each 4-foot length | https://www.fs.usda.gov/nrs/pubs/rb/rb_nrs93.pdf | high |
| Log rule worked example | a 14-inch log, 12 feet long, holds 97.7309 board feet by this rule | https://www.fs.usda.gov/ne/newtown_square/publications/research_papers/pdfs/scanned/OCR/ne_rp229.pdf | high |
| Plot expansion factor | stems per unit area for each sampled stem; a tenth-acre plot expands by 10 | https://www.fs.usda.gov/psw/publications/documents/gtr-174/gtr-174-cover.pdf | high |
| Plot expansion, field form | the factor converts plot data to a per-acre basis and is the inverse of the plot size in acres | https://fs.usda.gov/nrm/documents/fsveg/cse_user_guides/R6FG.pdf | high |

Notes for the educator review owed before the release flip:

- Only one log rule is taught (International quarter-inch),
  named in the item derivation, so its constants are never
  mixed with the Doyle or Scribner rules.
- The stored board-foot answers use the bulletin factor
  0.904762. For the 14-inch, 12-foot example that factor
  gives about 97.7 board feet. The corroborating page prints
  the rounded factor 0.905 and the worked value 97.7309.
  Both round to 98, which is the stored answer.
- The metric basal-area item uses the plain circle-area
  formula; no constant is needed once diameter is in metres.
- No standard code is claimed for any item; records carry
  "UNVERIFIED" until an educator assigns codes.
- This subject is practice material. It is not a replacement
  for any official study material, and its copy never claims
  to prepare a player for a contest.

## Beta expansion sources (2026-12-27)

Forest ecology, succession and prescribed-fire claims cite USDA
Forest Service pages opened and read for this beta: the Bitterroot
glossary (canopy and understory), Natural forest succession and
fire history (succession stages), and the prescribed-fire case
histories (surface-fuel reduction). Confidence per claim is in
verification-audit.json; the educator packet states the beta waiver.

| Biltmore stick sighting | Hold the stick at breast height a set distance from the eye, align its zero edge with one side of the trunk, then without moving your head read where the other side crosses the marks | https://extension.usu.edu/forestry/rural-forests/forest-management/measuring-stick | high |

## Picture and motion-picture provenance (2026-12-30)

- Every lesson picture is original art made for this subject:
  7 topic plates, 70 per-question plates (20 upgraded storybook
  3D, 50 flat originals queued for upgrade), drawn workflow
  diagrams and animated-SVG motion loops drawn in code.
- No third-party photographs, no hotlinking: files are served
  from our own origin, optimized WebP inside the plate budget,
  lazy-loaded, with alt text and a caption each.
- Scenes are answer-blind (no text or numbers in frame) and
  checked against the verified fact they illustrate; per-record
  evidence is in verification-audit.json.
- Fact-check skill note: no `@verify` skill exists in the seat
  skill catalog or this repo (checked 2026-12-30). Facts were
  checked manually against the primary sources above and the
  audit sidecar; if the owner supplies the skill, re-run it.
