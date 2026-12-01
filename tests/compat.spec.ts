import { expect, test } from '@playwright/test'
import { profile } from '../src/content/profile'
import { projects } from '../src/content/projects'
import { projectPath } from '../src/routes'

test('the home, each case and the email work in this browser', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.name)
  for (const project of projects) {
    await page.goto(projectPath(project.slug))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title)
    if (project.study.kind !== 'static') await expect(page.getByRole('radio').first()).toBeVisible()
  }
  await page.goto('/#contact')
  await expect(page.getByRole('link', { name: profile.email })).toBeVisible()
})
