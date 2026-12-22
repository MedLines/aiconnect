// An Arabic or Hebrew answer whose sentences open with a Latin name, such as a book's title, reads right to left: the
// name stands at the right, where the sentence begins, in a heading, a paragraph and a list item alike, and the
// numbers of a list under such a heading keep to the right.

import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { playGateway, signedIn, SITE_KEY } from './playedGateway.ts';

const ANSWERS = {
  ar: {
    answer: 'وجدت لك روايتين.\n\n## Piranesi هي الأنسب لك\n\nPiranesi رواية قصيرة.\n\n1. Gilead متوفرة أيضًا.',
  },
  he: {
    answer: 'מצאתי שני ספרים.\n\n## Piranesi הוא המתאים לך\n\nPiranesi הוא ספר קצר.\n\n1. Gilead זמין גם הוא.',
  },
};

// How far the first letter of the text stands from its last one: above 0 where the text begins at the right.
const beginsAtRight = (text: Locator) => text.evaluate((element) => {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const node = walker.nextNode()!;
  const at = (index: number) => {
    const range = document.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    return range.getBoundingClientRect().left;
  };
  return at(0) - at(node.textContent!.length - 1);
});

for (const [lang, { answer }] of Object.entries(ANSWERS)) {
  test(`${lang}: a sentence that opens with a Latin name begins at the right`, async ({ page, context }) => {
    await playGateway(context, { active: true, answer });
    await signedIn(page);
    await page.goto(`/?module=inline&lang=${lang}&siteKey=${SITE_KEY}`);
    await page.locator('.aic-field-input').fill('?');
    await page.keyboard.press('Enter');
    const shown = page.locator('.aic-answer');
    await expect(shown.locator('li')).toHaveCount(1);
    for (const text of await shown.locator('p, bdi').all()) {
      expect(await beginsAtRight(text), await text.textContent() ?? '').toBeGreaterThan(0);
    }
    await expect(shown.locator('ol')).toHaveCSS('direction', 'rtl');
  });
}
