import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const mainUrl = "http://localhost:8080/examplePage.html";
const wcagTests = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('catpage with automatic scans', () => { 
  test('test the whole page', async ({ page }) => {
    await page.goto(mainUrl); 

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(wcagTests)
      .analyze(); 

    expect(accessibilityScanResults.violations).toEqual([]); 
  });

  test('test one section', async ({ page }) => {
    await page.goto(mainUrl); 
    await page.locator('#invalidForm').waitFor();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(wcagTests)
      .include("#invalidForm")
      .analyze(); 

    expect(accessibilityScanResults.violations).toEqual([]); 
  });
});

test.describe("catpage with manu snapshot test", () => {
  test("you can tell what to expect like this", async ({ page }) => {
    await page.goto(mainUrl); 
    await page.locator('#validForm').waitFor();

    await expect(page.locator('#validForm')).toMatchAriaSnapshot(`
      - form "Valid form":
        - heading "Valid form" [level=2]
        - text: ""
        - textbox "Field 1"
        - text: ""
        - spinbutton "Field 2"
        - button "Submit form"
    `)
  });

  test("have it for the whole page ", async ({ page }) => {
    await page.goto(mainUrl); 
    await page.locator('body').waitFor();

    await expect(page.locator("body")).toMatchAriaSnapshot(`
      - banner:
        - navigation:
          - text: Playwright accessibility test
          - link "How to run automated tests with axe?":
            - /url: https://playwright.dev/docs/accessibility-testing
          - link "How to test with accessibility tree snpashot?":
            - /url: https://playwright.dev/docs/aria-snapshots
      - main:
        - heading "Welcome to testing accessibility with playwright" [level=1]
        - form "Valid form":
          - heading "Valid form" [level=2]
          - text: ""
          - textbox "Field 1"
          - text: ""
          - spinbutton "Field 2"
          - button "Submit form"
        - heading "Invalid form" [level=2]
        - text: Field without proper labeling
        - textbox
        - text: Field 4
        - spinbutton "Field 4"
        - button "Submit form"
        - heading "Invalid title, I should be h3 not h4" [level=4]
        - text: This images, representing a cousin of Porto, does not have an alt at all
        - img
        - text: The following image has an alt text
        - img "a kitty looking like Lili"
        - text: The following image is considered decorative and so should have an empty text, this is the picture of a cat looking like Zuca
      - contentinfo: Example page
    `);
  });

  test("have it for a sepcific area", async ({ page }) => {
    await page.goto(mainUrl); 
    await page.locator('#validForm').waitFor();

    await expect(page.locator("#validForm")).toMatchAriaSnapshot(`
      - form "Valid form":
        - heading "Valid form" [level=2]
        - text: ""
        - textbox "Field 1"
        - text: ""
        - spinbutton "Field 2"
        - button "Submit form"
    `);
  });
});