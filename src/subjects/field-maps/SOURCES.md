# Field Maps sources

Public-domain facts and conversion factors behind the records. Confidence is high when the page states the fact, and high for arithmetic that only applies a stated definition (for example 3 inches on a 1:24,000 map). No educator has signed these rows. Each record's provenance stays `UNVERIFIED` because the schema's other form is a verifiedOn date, and no such date exists. The URLs below are the checkable list.

This subject is practice with maps, a compass, and measurement. It does not claim to prepare anyone for a contest. A public program is described at <https://www.envirothon.org/>. None of that site's text is used here.

## Contours and the 1:24,000 quad

Lines of equal elevation; heavier index contours labeled with elevation; closely spaced lines are a steep slope; widely spaced lines are more level ground; the contour interval is the elevation difference between adjacent lines; scale 1:24,000 means 1 inch on the map represents 24,000 inches, or 2,000 feet, on the ground.

- <https://www.usgs.gov/ngp-standards-and-specifications/us-topo-cartographic-specifications-map-symbol-guide>
- Confidence: high

An index contour is every fifth line, drawn thick and labeled. An intermediate contour is the thinner line at the contour interval.

- <https://www.usgs.gov/ngp-standards-and-specifications/us-topo-cartographic-specifications-elevation>
- Confidence: high

A map scale is a ratio of one unit on the map to the same unit on the ground. On a compass marked in degrees, north is 0 or 360, east is 90, south is 180, and west is 270.

- <https://www.usgs.gov/educational-resources/finding-your-way-map-and-compass>
- <https://pubs.usgs.gov/fs/2001/0035/report.pdf>
- Confidence: high

The fact-sheet page says much of that PDF is not expected to be updated. The degree circle is repeated on the current educational page. The inch-to-feet rule for 1:24,000 is taken from the current symbol guide above.

A bearing due east is 90 degrees, not the opposite heading.

- <https://www.usgs.gov/educational-resources/method-1>
- Confidence: high

Percent of slope is the elevation change divided by the horizontal distance, times 100. The horizontal distance does not include the extra length of walking the slope itself.

- <https://www.usgs.gov/educational-resources/determine-percent-slope-and-angle-slope>
- Confidence: high

## Compass, chains, paces, and valley Vs

U.S. Forest Service, Technology and Development publication 00511802.

- <https://www.fs.usda.gov/t-d/pubs/pdf/00511802.pdf>
- Confidence: high

Facts taken from that handbook, restated here and not copied as questions:

- A back-azimuth is 180 degrees from the azimuth: add 180 when the azimuth is under 180, otherwise subtract 180. That is the same result as `(azimuth + 180) mod 360`.
- One surveyor's chain is 66 feet. There are 80 chains in one mile.
- Pace length is personal. It is found by counting paces over a course whose length is already known.
- Where contour lines meet a stream, they turn upstream, cross, and turn back, forming a V that points upstream.

The directions that sit halfway between the cardinals (northeast halfway from north to east, and the other three the same way) are stated in a National Park Service compass lesson.

- <https://www.nps.gov/buff/learn/education/classrooms/upload/Compass_Course_508.pdf>
- Confidence: high

That halfway rule is used only in the derivation of the four-directions item.

## NIST factors

Length and temperature (exact figures in bold on the NIST page):

- <https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9>
- Confidence: high
- 1 foot = 0.3048 meter exactly
- 1 mile = 1.609344 kilometers exactly
- degrees Celsius = (degrees Fahrenheit − 32) / 1.8

Chain, foot-inch, mile in feet, and acre (Handbook 44, Appendix C):

- <https://www.nist.gov/document/2026-nist-handbook-44-appendix-c>
- Confidence: high
- 1 inch = 2.54 centimeters exactly, and 1 foot = 12 inches exactly
- 1 chain (Gunter's or surveyor's) = 66 feet
- 1 mile = 5,280 feet exactly
- 1 acre = 4,046.8564224 square meters exactly = 0.40468564224 hectare exactly

Rounding is half away from zero, and only when an item shows a result. One acre to four decimal places is 0.4047 hectare. Two miles to four decimal places is 3.2187 kilometers. The conversion functions themselves do not round.

## Not asserted

Closed contour loops as hilltops were not stated on the USGS symbol pages checked for this pass, so no item says that. The elevation spec does describe depression ticks pointing toward lower ground; that fact is unused so far.
