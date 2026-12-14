import type { Meta, StoryObj } from "@storybook/react";

import { PickFlagScreen } from "./pick-flag-screen.tsx";

/**
 * The Phase-2 mockup of record (issue #680): the real screen over a
 * small fixture set, so the card anatomy can be reviewed without
 * dealing the full 97-flag cycle. Persistence is off in the story.
 */
const meta = {
  title: "Flags/Pick the flag",
  component: PickFlagScreen,
} satisfies Meta<typeof PickFlagScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Countries: Story = {
  args: {
    persist: false,
    entries: [
      { flagKey: "fr", land: "France", kind: "country" },
      { flagKey: "de", land: "Germany", kind: "country" },
      { flagKey: "it", land: "Italy", kind: "country" },
      { flagKey: "jp", land: "Japan", kind: "country" },
      { flagKey: "ca", land: "Canada", kind: "country" },
      { flagKey: "br", land: "Brazil", kind: "country" },
    ],
  },
};

export const States: Story = {
  args: {
    persist: false,
    entries: [
      { flagKey: "us-tx", land: "Texas", kind: "state" },
      { flagKey: "us-az", land: "Arizona", kind: "state" },
      { flagKey: "us-co", land: "Colorado", kind: "state" },
      { flagKey: "us-hi", land: "Hawaii", kind: "state" },
      { flagKey: "us-ak", land: "Alaska", kind: "state" },
      { flagKey: "us-nm", land: "New Mexico", kind: "state" },
    ],
  },
};
