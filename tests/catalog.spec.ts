import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { archiveProjects, selectedProjects } from '../src/content/projects'

test('the proof index, archive and case routes follow the catalog', async ({page})=>{
  await page.goto('/')
  const selector=page.getByRole('group',{name:'Choose a project proof'})
  await expect(selector.getByRole('radio')).toHaveCount(selectedProjects.length)
  await selector.getByRole('radio',{name:'ContextOS'}).check()
  await page.getByRole('link',{name:'Explore study, ContextOS',exact:true}).click()
  await expect(page).toHaveURL(/#contextos$/)
  const context=page.locator('#contextos')
  await context.getByRole('button',{name:'Concurrent edit'}).click()
  await expect(context.locator('samp')).toContainText('Zero. One. Blue Two.')
  await context.getByRole('button',{name:'Replica read'}).click()
  await expect(context.locator('svg[role=img]')).toHaveAccessibleName(/Replica storage to CLI clients/)
  await expect(context.getByRole('link',{name:'Source code'})).toHaveCount(0)
  const seek=page.getByRole('slider',{name:/Seek study cue/})
  await seek.focus()
  await page.keyboard.press('ArrowRight')
  await expect(seek).toHaveAttribute('aria-valuetext',/annotation/)
  const archive=page.locator('#archive')
  await archive.getByRole('button',{name:'Machine Learning'}).click()
  await expect(archive.locator('.archive-list > li')).toHaveCount(archiveProjects.filter(p=>p.categories.includes('Machine Learning')).length)
  await archive.getByRole('button',{name:'All',exact:true}).click()
  await expect(archive.locator('.archive-list > li')).toHaveCount(archiveProjects.length)
  for(const project of archiveProjects){
    await page.goto('/work/'+project.slug+'/')
    await expect(page.getByRole('heading',{level:1})).toHaveText(project.title)
    const source = page.getByRole('link', { name: 'Source code', exact: true })
    if (project.sourceUrl) await expect(source).toHaveAttribute('href', project.sourceUrl)
    else await expect(source).toHaveCount(0)
  }
})

test('the local systems case and archive templates pass automated accessibility checks',async({page})=>{
  for(const slug of ['contextos',...archiveProjects.map(p=>p.slug)]){
    await page.goto('/work/'+slug+'/')
    if(slug==='contextos') {
      await page.getByRole('button',{name:'Undo',exact:true}).click()
      await expect(page.locator('samp')).toContainText('Zero. One. Two.')
    }
    for(const theme of ['light','dark']){
      await page.evaluate(v=>document.documentElement.dataset.theme=v,theme)
      expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([])
    }
  }
})



test('each proof selection leads the showcases and stays in sync with the project index', async ({ page, isMobile }) => {
  await page.goto('/')
  const selector = page.getByRole('group', { name: 'Choose a project proof' })
  const index = page.getByRole('navigation', { name: 'Project index' })
  const showcases = page.locator('.work-spread > article')
  const slugs = selectedProjects.map(project => project.slug)

  for (const project of selectedProjects) {
    await selector.getByRole('radio', { name: project.title, exact: true }).check()
    await expect(showcases.first()).toHaveAttribute('id', project.slug)
    await expect(index.getByRole('link', { name: project.title, exact: true })).toHaveAttribute('aria-current', 'location')
    await expect(index.locator('[aria-current]')).toHaveCount(1)

    const explore = page.getByRole('link', { name: 'Explore study, ' + project.title, exact: true })
    await expect(explore).toHaveAttribute('href', '#' + project.slug)
    if (isMobile) await explore.tap()
    else await explore.press('Enter')
    await expect.poll(() => new URL(page.url()).hash).toBe('#' + project.slug)
    await expect(showcases.first()).toBeFocused()
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
    await expect.poll(() => showcases.first().evaluate(element => {
      const top = element.getBoundingClientRect().top
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - 18
      return top >= offset && top <= offset + 24
    })).toBe(true)
    expect(await showcases.evaluateAll(elements => elements.map(element => element.id))).toEqual(
      [project.slug, ...slugs.filter(slug => slug !== project.slug)]
    )
  }

  const lead = slugs.at(-1)
  const other = selectedProjects[0]
  await index.getByRole('link', { name: other.title, exact: true }).press('Enter')
  await expect(selector.getByRole('radio', { name: other.title, exact: true })).toBeChecked()
  await expect(index.getByRole('link', { name: other.title, exact: true })).toHaveAttribute('aria-current', 'location')
  await expect(showcases.first()).toHaveAttribute('id', lead!)
  await page.goBack()
  await expect(selector.getByRole('radio', { name: selectedProjects.at(-1)!.title, exact: true })).toBeChecked()

  await page.goto('/#' + other.slug)
  await expect(selector.getByRole('radio', { name: other.title, exact: true })).toBeChecked()
  await expect(index.getByRole('link', { name: other.title, exact: true })).toHaveAttribute('aria-current', 'location')
})

test('project anchors scroll smoothly when motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#projects')
  const project = selectedProjects[1]
  await page.getByRole('group', { name: 'Choose a project proof' }).getByRole('radio', { name: project.title, exact: true }).check()
  await page.getByRole('link', { name: 'Explore study, ' + project.title, exact: true }).press('Enter')
  // With motion allowed, Lenis drives the glide and sets the hash when it lands.
  await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  await expect(page).toHaveURL(new RegExp('#' + project.slug + '$'))
  await expect.poll(() => page.getByRole('article', { name: project.title, exact: true }).evaluate(element => {
    const top = element.getBoundingClientRect().top
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - 18
    return top >= offset && top <= offset + 24
  })).toBe(true)
})
