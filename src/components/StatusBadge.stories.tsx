import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBadge } from "./StatusBadge";

const meta: Meta<typeof StatusBadge> = {
  title: "Components/StatusBadge",
  component: StatusBadge,
};
export default meta;

type Story = StoryObj<typeof StatusBadge>;

export const Want: Story = {
  args: { status: "want" },
};

export const Reading: Story = {
  args: { status: "reading" },
};

export const Done: Story = {
  args: { status: "done" },
};
