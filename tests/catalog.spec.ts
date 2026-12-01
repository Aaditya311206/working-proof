import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { archiveProjects, selectedProjects } from '../src/content/projects'

test('the proof index, archive and case routes follow the catalog', async ({page})=>{
  await page.goto('/')
  const selector=page.getByLabel('Choose a project proof')
  await expect(selector.locator('option')).toHaveCount(selectedProjects.length)
  const lettering=page.getByRole('slider',{name:'Compare drawn and inked lettering'})
  await lettering.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(lettering).toHaveValue('75')
  await selector.selectOption({label:'ContextOS'})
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

