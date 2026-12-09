import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatePanel } from "./StatePanel";

const meta: Meta<typeof StatePanel> = {
  title: "Components/StatePanel",
  component: StatePanel,
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof StatePanel>;

export const Loading: Story = {
  args: { variant: "loading", message: "Загружаем каталог…" },
};

export const ErrorState: Story = {
  args: { variant: "error", message: "Не удалось загрузить каталог." },
};

export const Empty: Story = {
  args: { variant: "empty" },
  render: () => (
    <StatePanel variant="empty">
      <span className="empty-mark">⌕</span>
      <h3>Ничего не нашлось</h3>
      <p>Попробуйте изменить запрос или ослабить фильтры.</p>
    </StatePanel>
  ),
};
