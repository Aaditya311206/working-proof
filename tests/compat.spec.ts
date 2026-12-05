import { expect, test } from '@playwright/test'
import { profile } from '../src/content/profile'
import { projects } from '../src/content/projects'
import { projectPath } from '../src/routes'

test('the home, each case and the email work in this browser', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  expect((await page.goto('/'))?.status()).toBe(200)
  await expect(page).toHaveTitle(profile.name)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.name)
  await expect(page.getByRole('link', { name: profile.name + ' home' })).toBeVisible()
  await expect(page.getByRole('contentinfo').getByText(profile.name, { exact: true })).toBeVisible()
  for (const project of projects) {
    expect((await page.goto(projectPath(project.slug)))?.status()).toBe(200)
    await expect(page).toHaveTitle(project.title + ' | ' + profile.name)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title)
    if (project.study.kind !== 'static') await expect(page.getByRole('radio').first()).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.goto('/#contact')
  await expect(page.getByRole('link', { name: profile.email })).toBeVisible()
  expect(errors).toEqual([])
})
