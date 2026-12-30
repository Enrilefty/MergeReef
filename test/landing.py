"""Build a temporary site with synthetic contributions, without a GitHub request."""
import json
from pathlib import Path
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
repo = json.loads((root/'reef.config.json').read_text(encoding='utf8'))['repo']
stamp = '2026-09-04T14:05:00Z'


def run(folder):
    history = {'format':'mergereef/history/1','repo':repo,
               'rows':[[65,1788530700000,'exampleA',0],[91,1788530800000,'exampleA',0]]}
    sample = {'format':'mergereef/commits/1','repo':repo,'commits':[
        {'sha':'f'*40,'author':'ExampleA','committedAt':stamp},
        {'sha':'a'*40,'author':'other','committedAt':stamp}]}
    (folder/'archive.json').write_text(json.dumps(history))
    (folder/'commits.json').write_text(json.dumps([{'visibility':'public','data':sample}]))
    subprocess.run(['node','-e',"""const d=process.argv[1];
        require('./scripts/build.js').build({out:d,archive:d+'/archive.json',samples:d+'/commits.json'})""",
        str(folder)],cwd=root,check=True)
    url=(folder/'index.html').as_uri()
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for width in [1366,390,320]:
            calls=[]
            errors=[]
            page=browser.new_page(viewport={'width':width,'height':900},locale='zh-CN',
                                  reduced_motion='reduce',has_touch=True)
            page.set_default_timeout(5000)
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.route('https://api.github.com/**',lambda r:(calls.append(r.request.url),r.abort()))
            for path in ['', '?home=1','?home=1&mode=pulls']:
                page.goto(url+path)
                page.wait_for_selector('#sea')
                assert page.text_content('#source')=='快照'
                assert page.locator('#animals').is_visible()==(path=='')
                assert page.locator('[data-mode=pulls]').is_visible()
                assert page.evaluate('document.body.scrollWidth<=innerWidth')
                page.locator('#expand').focus()
                page.keyboard.press('Tab')
                assert 'examplea' in page.inner_text('#credit strong').lower()
                assert '2 个 PR' in page.inner_text('#credit b')
                assert '#91 #65' in page.inner_text('#credit b')
                page.evaluate('window.open=url=>{window.destination=url}')
                page.keyboard.press('Enter')
                assert page.evaluate('window.destination.toLowerCase()')=='https://github.com/examplea'
                page.click('[data-mode=pulls]')
                assert page.text_content('#stats')=='2 次合并  ·  1 位作者'
                page.click('#shelf')
                assert page.locator('[data-pr="91"]').count()==1
                page.click('#close')
                page.click('[data-mode=commits]')
                assert page.text_content('#stats')=='2 次提交  ·  2 位作者'
                assert not calls and not errors,(calls,errors)
            print(width,'offline PR credits + commit cast OK')
            page.close()
        browser.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        run(Path(tmp))
