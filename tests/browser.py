"""After building, run with Playwright and Chromium. No network required."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for edition in ['index','guide']:
  for w in [1280,390]:
   page=browser.new_page(viewport=dict(width=w,height=647 if w==390 else 840),has_touch=w==390,is_mobile=w==390,reduced_motion='reduce',color_scheme='dark' if w==390 else 'light')
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
   page.set_default_timeout(4000)
   page.goto((root/'dist'/(edition+'.html')).as_uri())
   print(edition,w,errors)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert page.locator('tr[data-entry]').count()==page.locator(".inspect").count()+page.locator(".tech-table tbody tr").count()
   page.click('[data-scene=model]')
   assert page.locator('.physical').evaluate('n=>getComputedStyle(n).opacity')=='0'
   page.click('[data-scene=cafe]')
   assert page.locator('.big-picture .ui-icon svg').count()==9
   assert page.locator('.figure svg.pele:visible').count()==9
   assert page.locator('#systems [data-object=espresso]').count()==1
   if w==390:
    assert page.locator('.terms:not(.tech-table) tbody td:last-child').first.evaluate("(n)=>getComputedStyle(n,'::before').content")=='none'
    if edition=='guide':
     page.click('#philosophy .reference-details summary')
    page.tap('[data-inspect=philosophy-abstraction]')
    close=page.locator('.close-term')
    box=close.bounding_box()
    assert box['x']+box['width']>=w-20 and box['y']<25
    start=page.evaluate('scrollY')
    cdp=page.context.new_cdp_session(page)
    def swipe(x,y,dx,dy):
     for i in range(11):
      cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
       touchPoints=[dict(x=x+i*dx/10,y=y+i*dy/10)]))
     cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    swipe(180,535,0,-400)
    page.wait_for_function("document.querySelector('.concept-content').scrollTop>0 && document.querySelector('.jump-term').getBoundingClientRect().bottom<=innerHeight")
    assert page.evaluate('scrollY')==start and close.bounding_box()==box
    close.tap()
    assert not page.locator('.concept-panel').is_visible()
    assert page.locator('[data-diagram]').count()==9
    for button in page.locator('[data-diagram]').all():
     assert button.inner_text()=='' and button.get_attribute('aria-label')=='Expand diagram'
     button.tap()
     assert page.locator('#diagram-stage').evaluate('n=>n.scrollWidth<=n.clientWidth+1 && n.scrollHeight<=n.clientHeight+1')
     page.tap('#diagram-close')
    page.tap('#systems [data-diagram]')
    page.tap('#zoom-in')
    page.tap('#zoom-in')
    swipe(330,300,-220,0)
    page.wait_for_function("document.querySelector('#diagram-stage').scrollLeft>0")
    page.tap('#zoom-fit')
    assert page.locator('#diagram-stage').evaluate('n=>n.scrollWidth<=n.clientWidth+1')
    page.tap('#diagram-close')
   page.select_option('#coord-mode','choreography')
   assert 'Prepared' in page.locator('#coord-diagram .pele:visible').text_content()
   page.click('#coordination-figure [data-diagram]')
   assert page.locator('#diagram-stage svg.pele').is_visible()
   page.click('#diagram-close')
   page.click('#search-open')
   page.fill('#search-input','precondition')
   assert 'Precondition' in page.inner_text('#search-results')
   page.click('#search-close')
   page.locator('#shift-behavior [data-do=brew]').click()
   assert '1850' in page.inner_text('#shift-decisions .lab-stock')
   page.click('#shift-time [data-do=back]')
   assert '2000' in page.inner_text('#shift-time .lab-stock')
   page.click('#shift-time [data-do=next]')
   page.click('#shift-knowledge [data-do=sensor]')
   assert 'unknown' in page.inner_text('#shift-knowledge .lab-note')
   page.click('#shift-constraints [data-do=low]')
   assert page.is_disabled('#shift-constraints [data-do=brew]')
   page.select_option('#shift-constraints select','Espresso')
   assert 'Espresso' in page.inner_text('[data-plate=structure]')
   assert page.is_enabled('#shift-constraints [data-do=brew]')
   page.click('#shift-constraints [data-do=reset]')
   page.click('[data-scenario=wh-full]')
   assert 'capacity' in page.text_content('#wh-validation')
   page.click('[data-scenario=wh-ready]')
   page.click('#wh-execute')
   assert page.inner_text('#wh-b')=='45'
   if edition=='guide':
    page.click('#behavior .reference-details summary')
    page.locator('.quiz-option').first.click()
    page.locator('.check-answer').first.click()
    page.locator('.complete-chapter').first.click()
    page.reload()
    assert page.locator('.undo-complete').first.is_visible()
    page.locator('.undo-complete').first.click()
    page.click('#behavior .reference-details summary')
   page.click('[data-inspect=behavior-precondition]')
   assert 'Before, after' in page.inner_text('.concept-panel')
   page.keyboard.press('Escape')
   page.click('#theme-toggle')
   page.click('[data-theme-value=dark]')
   assert page.locator('.plate').count()==28
   assert not page.locator('[data-cafe-open],canvas').count()
   page.select_option('#depth','formal')
   assert page.locator('#structure .precise').is_visible()
   page.select_option('#goal','Build a living model')
   assert page.locator('#itinerary a').last.get_attribute('href')=='#twins'
   page.click('#shift-behavior .inspect-state summary')
   assert 'Preconditions' in page.inner_text('#shift-behavior .snapshot')
   page.click('#shift-behavior .whatif summary')
   page.select_option('#shift-behavior .whatif select','low')
   assert 'blocked' in page.inner_text('#shift-behavior .whatif p')
   assert '2000' in page.inner_text('#shift-behavior .lab-stock')
   page.click('[data-inspect=behavior-precondition]')
   page.click('.neighbors [data-inspect=behavior-action]')
   assert page.inner_text('#concept-title')=='Action'
   page.keyboard.press('Escape')
   assert not errors,errors
   page.close()
