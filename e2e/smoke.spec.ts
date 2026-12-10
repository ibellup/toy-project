import { expect, test } from "@playwright/test";

test("홈 화면에서 한 줄을 기록하면 오늘 메모 목록에 나타난다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("내 마음대로 메모장");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("내 마음대로 메모장");

  await page.getByLabel("지금 남기고 싶은 한 줄").fill("헬스 스쿼트 5세트");
  await page.getByRole("button", { name: "기록하기" }).click();

  await expect(page.getByRole("list", { name: "메모 목록" })).toContainText("헬스 스쿼트 5세트");
});
