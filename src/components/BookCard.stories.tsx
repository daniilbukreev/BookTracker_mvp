import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import type { LibraryEntry } from "../features/books/types";
import { fixtureBooks } from "../test/fixtures";
import { BookCard } from "./BookCard";

const meta: Meta<typeof BookCard> = {
  title: "Components/BookCard",
  component: BookCard,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ width: 320 }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof BookCard>;

export const InCatalog: Story = {
  args: { book: fixtureBooks[0] },
};

const entry: LibraryEntry = {
  id: "entry-1",
  bookId: "garden-words",
  status: "reading",
  rating: null,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

export const InLibrary: Story = {
  args: { book: fixtureBooks[1], entry },
};
