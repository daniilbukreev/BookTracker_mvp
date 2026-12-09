import type { Meta, StoryObj } from "@storybook/react-vite";
import { fixtureBooks } from "../test/fixtures";
import { BookCover } from "./BookCover";

const meta: Meta<typeof BookCover> = {
  title: "Components/BookCover",
  component: BookCover,
};
export default meta;

type Story = StoryObj<typeof BookCover>;

export const Blue: Story = {
  args: { book: fixtureBooks[0] },
};

export const Green: Story = {
  args: { book: fixtureBooks[1] },
};

export const Compact: Story = {
  args: { book: fixtureBooks[0], compact: true },
};
