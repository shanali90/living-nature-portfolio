import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const viewports=[{width:1440,height:900},{width:768,height:1024},{width:390,height:844}];
const editingTerms=/\b(edit(?:ing|or)?|film|cuts?|showreel|documentary|cinematic|vimeo|letterboxd|storytelling|reel|footage|grading|narrative|recent works|selected cuts|editorial|booking|thoughtful cuts|breathing|sound-led|color & film)\b/i;
for(const viewport of viewports){
 test(`AI project content has no overflow or editing copy at ${viewport.width}px`,async({page})=>{
  await page.setViewportSize(viewport);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await page.goto('http://127.0.0.1:5173/');await page.locator('#projects').scrollIntoViewIfNeeded();
  const result=await page.evaluate(()=>({text:document.body.innerText,overflow:document.documentElement.scrollWidth>innerWidth,cards:[...document.querySelectorAll('.project-card')].map(c=>Boolean(c.querySelector('img,.project-placeholder-icon')))}));
  expect(result.overflow).toBe(false);expect(result.cards.every(Boolean)).toBe(true);expect(result.text).not.toMatch(editingTerms);expect(errors).toEqual([]);
 });
}
test('built HTML and all project modal copy have no editing terms',async({page})=>{
 const html=await readFile('dist/index.html','utf8');expect(html).not.toMatch(editingTerms);
 await page.goto('http://127.0.0.1:5173/');
 for(const card of await page.locator('.project-card').all()){
  await card.scrollIntoViewIfNeeded();await card.click();const modal=page.locator('.project-modal');await expect(modal).toBeVisible();await expect(modal).not.toContainText(editingTerms);await page.keyboard.press('Escape');await expect(modal).toHaveCount(0);
 }
});
test('project modal opens by click, closes by Escape, and restores focus',async({page})=>{
 await page.goto('http://127.0.0.1:5173/');const card=page.getByRole('button',{name:'Open project: Mark Liv Jarvis'});await card.scrollIntoViewIfNeeded();await card.click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page).toHaveURL(/#project-mark-liv-jarvis$/);await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page).not.toHaveURL(/#project-/);await expect(card).toBeFocused();
});
test('project hash opens its modal on load',async({page})=>{await page.goto('http://127.0.0.1:5173/#project-resumeiq');await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('.project-modal h2')).toHaveText('ResumeIQ')});
