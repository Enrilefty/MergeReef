"""Optional UI smoke tests. Install playwright and its Chromium, then npm run build."""
import json
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv) > 1 else (root / 'out/site/index.html').as_uri()


def fake_api(route):
    path = route.request.url.split('?')[0]
    repo = 'example/clams'
    if 'bad/' in path:
        return route.fulfill(status=404, json={'message':'Not Found'})
    if 'limited/' in path:
        return route.fulfill(status=403, json={'message':'Rate limited'})
    if path.endswith('/pulls'):
        rows = [{'number':i+1,'state':'closed','user':{'login':f'fin{i+1}'},
                 'merged_at':'2026-02-23T00:00:00Z','title':'A <b>literal</b> title & emojis 🐚'}
                for i in range(51)]
        if 'empty/' in path:
            rows = []
    elif path.endswith('/commits'):
        rows = [{'sha':'a'*40,'author':{'login':'kelp'},'commit':{
            'author':{'date':'2026-01-01T01:00:00Z','name':'kelp'},'message':'Make it swim'}}]
    elif path.endswith('/forks'):
        rows = [{'owner':{'login':'example'},'full_name':repo,'created_at':'2026-02-03T00:00:00Z'}]
    else:
        rows = {'stargazers_count':829}
    return route.fulfill(json=rows, headers={'Access-Control-Allow-Origin':'*'})


def run(browser, folder, width, lang):
    page = browser.new_page(viewport={'width':width,'height':900},locale=lang,accept_downloads=True)
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror',lambda event:errors.append(str(event)))
    page.route('https://api.github.com/**',fake_api)
    page.goto(url)
    page.wait_for_function("document.getElementById('sea').width > 200")
    assert page.locator('#sea').bounding_box()['width'] < width
    assert page.evaluate('document.body.scrollWidth === innerWidth')
    page.click('#pause')
    page.click('#shelf')
    page.fill('.shelfFind input','#99')
    page.press('.shelfFind input','Enter')
    assert page.locator('.shelfGrid .found').get_attribute('data-pr')=='99'
    page.click('.shelfGrid .found')
    assert '#99' in page.text_content('#dialogTitle')
    with page.expect_download() as download:
        page.click('#dialog .actions .primary')
    dest=folder/'postcard.png'
    download.value.save_as(dest)
    head=dest.read_bytes()[:24]
    assert head[:4]==b'\x89PNG' and int.from_bytes(head[16:20],'big')==1200
    assert int.from_bytes(head[20:24],'big')==800
    page.click('#close')
    page.locator('.timeline').press('Home')
    assert '#93' in page.text_content('#memento')
    page.click('#replay')
    page.wait_for_function("!document.getElementById('memento').textContent.includes('#93')")
    page.click('#replay')
    page.locator('.timeline').press('End')
    assert '#128' in page.text_content('#memento')
    page.click('#pause')
    page.click('#expand')
    assert 'solo' in page.locator('#tankBox').get_attribute('class')
    page.keyboard.press('Escape')
    page.click('#pause')
    for scene in ['abyss','arctic','ruins','lotus','twilight','rainforest','savanna','desert','wetland','lagoon']:
        page.click(f'[data-scene="{scene}"]')
        assert page.locator(f'[data-scene="{scene}"]').get_attribute('aria-pressed')=='true'
        if scene in ['rainforest','savanna','desert','wetland']:
            page.click('#animals')
            assert page.locator('.gallery canvas').count()==5
            page.click('#close')
    for mode in ['commits','pulls']:
        page.click(f'[data-mode="{mode}"]')
        assert page.locator(f'[data-mode="{mode}"]').get_attribute('aria-pressed')=='true'
    page.click('#animals')
    assert page.locator('.gallery button').count() >= 24
    page.click('[data-pool="polar"]')
    page.click('#dialog .primary')
    assert page.text_content('#animalCount')=='8'
    page.click('#people')
    page.fill('input[type="search"]','soda')
    page.click('.list button')
    assert '@soda' in page.text_content('#dialogTitle')
    assert not page.locator('.records a').count()
    page.click('#close')
    page.click('#lang')
    page.click('#guide')
    page.click('#close')
    page.click('#lang')
    page.fill('#repo','example/clams')
    page.click('#load')
    page.wait_for_selector('#pageControls')
    page.click('#next')
    assert ('2 / 3' if width>670 else '2 / 5') in page.text_content('#pageNumber')
    page.click('#people')
    page.locator('.list button').first.click()
    assert page.locator('.records b').count()==0
    assert '<b>literal</b>' in page.text_content('.records')
    assert page.locator('.records a').first.get_attribute('href').startswith('https://github.com/example/clams/pull/')
    page.click('#close')
    for mode, count in [('commits',1)]:
        page.click(f'[data-mode="{mode}"]')
        page.wait_for_selector(f'[data-mode="{mode}"][aria-pressed="true"]')
        assert str(count) in page.text_content('#stats')
    page.click('#export')
    snippet=page.input_value('textarea.code')
    assert 'repo=example%2Fclams' in snippet and 'mode=commits' in snippet and 'pool=polar' in snippet
    for name in ['reef.svg','reef.json','reef.config.json']:
        with page.expect_download() as download:
            page.get_by_role('button',name=name,exact=True).click()
        dest = folder / name
        download.value.save_as(dest)
        if name=='reef.svg':
            assert '1 COMMIT AUTHOR' in dest.read_text(encoding='utf-8')
        else:
            assert json.loads(dest.read_text(encoding='utf-8'))['repo']=='example/clams'
    page.click('#close')
    page.click('#demo')
    page.set_input_files('#json',folder/'reef.json')
    page.wait_for_function("document.getElementById('repoLabel').textContent==='example/clams'")
    with page.expect_download() as download:
        page.click('#photo')
    download.value.save_as(folder/'photo.png')
    assert (folder/'photo.png').stat().st_size>5000
    for repo in ['bad/repo','limited/repo','http://invalid.dev/test']:
        page.fill('#repo',repo)
        page.click('#load')
        page.wait_for_selector('#feedback')
        assert page.text_content('#repoLabel')=='example/clams'
    page.fill('#repo','empty/reef')
    page.click('#load')
    page.wait_for_function("document.getElementById('repoLabel').textContent==='empty/reef'")
    assert page.locator('[data-mode="commits"]').get_attribute('aria-pressed')=='true'
    page.goto(url.split('?')[0]+'?repo=example%2Fclams&mode=stars&theme=ruins&pool=ice,tux')
    page.wait_for_function("document.getElementById('stats').textContent.includes('829')")
    assert page.locator('[data-scene="ruins"]').get_attribute('aria-pressed')=='true'
    assert page.text_content('#animalCount')=='2'
    page.goto(url.split('?')[0]+'?repo=example%2Fclams&mode=pulls&theme=desert')
    page.wait_for_function("document.getElementById('repoLabel').textContent==='example/clams'")
    assert page.text_content('#animalCount')=='5'
    assert ('1 / 9' if width>670 else '1 / 11') in page.text_content('#pageNumber')
    page.evaluate('''()=>{const draw=ReefTank.Tank.prototype.draw;
      ReefTank.Tank.prototype.draw=function(){window.visibleCast=this.scene.fish.filter(f=>!f.hidden).length;draw.call(this)}}''')
    page.locator('.timeline').press('Home')
    assert page.evaluate('window.visibleCast')==1
    page.set_viewport_size({'width':390 if width>670 else 1366,'height':900})
    page.wait_for_function("n=>document.getElementById('pageNumber').textContent===n",
                           arg='11 / 11' if width>670 else '9 / 9')
    assert page.evaluate('window.visibleCast')==1
    page.set_viewport_size({'width':width,'height':900})
    page.locator('.timeline').press('End')
    page.wait_for_function("n=>window.visibleCast===n",arg=6 if width>670 else 5)
    page.click('#export')
    assert 'seed=0' in page.input_value('textarea.code')
    page.click('#close')
    page.click('#people')
    page.locator('.list button').first.click()
    page.click('#pin')
    page.click('[data-id=fennec]')
    page.click('#animals')
    page.click('#shuffle')
    page.click('#export')
    snippet=page.input_value('textarea.code')
    assert 'pin=fin51%7Efennec' in snippet and 'seed=' in snippet
    with page.expect_download() as download:
        page.get_by_role('button',name='reef.config.json',exact=True).click()
    config=json.loads(download.value.path().read_text(encoding='utf-8'))
    assert config['assign']=={'fin51':'fennec'} and str(config['seed']) in snippet
    query=snippet.split('?')[-1].rstrip(')')
    page.goto(url.split('?')[0]+'?'+query)
    page.wait_for_function("document.getElementById('repoLabel').textContent==='example/clams'")
    page.click('#people')
    page.locator('.list button').first.click()
    assert page.locator('.detail strong').text_content() in ['耳廓狐','Fennec fox']
    assert not page.locator('#pin').count()
    page.click('#close')
    assert not page.locator('#animals').is_visible()
    assert not page.locator('#export').is_visible()
    assert page.locator('#viewTitle').is_visible()
    page.goto(url.split('?')[0]+'?'+query.replace('view=1','view=0'))
    page.wait_for_function("document.getElementById('repoLabel').textContent==='example/clams'")
    page.click('#export')
    with page.expect_download() as download:
        page.get_by_role('button',name='reef.svg',exact=True).click()
    card=download.value.path().read_text(encoding='utf-8')
    assert 's-fennec' in card and 's-koi' not in card
    assert 'href="https://github.com/fin51"' in card
    page.click('#close')
    # Table settings and the owner's theme must not replace the existing cast
    # until the corresponding public sample arrives.
    if not page.evaluate('ReefAssets.published.length'):
        page.click('[data-scene=wetland]')
        page.route('https://api.github.com/**',lambda r:r.abort())
        page.click('#ours')
        page.wait_for_selector('#feedback')
        assert page.text_content('#repoLabel')=='example/clams'
        page.click('#lang')
        assert page.locator('[data-scene=wetland]').get_attribute('aria-pressed')=='true'
        page.click('#export')
        assert 'theme=wetland' in page.input_value('textarea.code')
        assert 'pin=' not in page.input_value('textarea.code')
        page.click('#close')
    page.goto(url.split('?')[0]+'?theme=rainforest&seed=0')
    page.click('#export')
    assert 'seed=0' in page.input_value('textarea.code')
    assert not errors, errors
    print(width,lang,'OK')
    page.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width,lang in [(1366,'zh-CN'),(390,'en-US'),(320,'zh-CN')]:
            run(browser, Path(tmp), width,lang)
        browser.close()
