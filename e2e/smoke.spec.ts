import { expect, test } from "@playwright/test";

// Signing in needs a real Google account, so the smoke run checks the signed-out gate.
test("로그인하지 않으면 어느 주소로 열어도 로그인 화면만 보인다", async ({ page }) => {
  for (const path of ["/", "/trash"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("내 마음대로 메모장");
    await expect(page.getByRole("button", { name: "Google로 계속하기" })).toBeVisible();
    await expect(page.getByLabel("지금 남기고 싶은 한 줄")).toHaveCount(0);
  }
});
