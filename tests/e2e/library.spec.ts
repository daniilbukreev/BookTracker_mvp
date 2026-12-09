import { expect, test } from "@playwright/test";

test.describe("ключевой пользовательский сценарий", () => {
  test("поиск → книга → добавление в библиотеку → управление записью", async ({
    page,
  }) => {
    await page.goto("/");

    // Каталог загружается из реального API
    await expect(page.getByText(/\d+ книг/)).toBeVisible();

    // Полнотекстовый поиск
    await page
      .getByPlaceholder("Название, автор или ISBN...")
      .fill("ночной поезд");
    await page.getByRole("button", { name: /Найти книги/ }).click();
    await expect(page.getByText("1 книга", { exact: true })).toBeVisible();

    // Страница книги
    await page
      .getByRole("link", { name: "Ночной поезд", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Ночной поезд" }),
    ).toBeVisible();

    // Добавление в библиотеку со статусом
    await page
      .getByLabel("Статус чтения")
      .selectOption({ label: "Читаю" });
    await page
      .getByRole("button", { name: /Добавить в библиотеку/ })
      .click();
    await expect(
      page.getByText("Книга добавлена в библиотеку."),
    ).toBeVisible();

    // Личная оценка
    await page
      .getByLabel("Ваша оценка")
      .selectOption({ label: "5 — отлично" });
    await page.getByRole("button", { name: /Сохранить изменения/ }).click();
    await expect(page.getByText("Изменения сохранены.")).toBeVisible();

    // Запись появилась в библиотеке
    await page.getByRole("link", { name: "Моя библиотека" }).first().click();
    await expect(
      page.getByRole("link", { name: "Ночной поезд", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("★ 5.0")).toBeVisible();

    // Быстрая смена статуса
    await page
      .getByLabel("Статус книги «Ночной поезд»")
      .selectOption({ label: "Прочитано" });
    await expect(page.getByText("Прочитано").first()).toBeVisible();

    // Удаление записи
    await page
      .getByRole("button", {
        name: "Удалить «Ночной поезд» из библиотеки",
      })
      .click();
    await expect(page.getByText("Ваша полка пока пуста")).toBeVisible();
  });

  test("клиентская валидация диапазона годов", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/\d+ книг/)).toBeVisible();

    await page.getByRole("button", { name: /Фильтры/ }).click();
    await page.getByLabel("Год от").fill("2025");
    await page.getByLabel("Год до").fill("2010");
    await page.getByRole("button", { name: "Применить" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: /не может быть больше/ }),
    ).toBeVisible();
  });
});
