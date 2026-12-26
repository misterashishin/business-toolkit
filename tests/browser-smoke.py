"""Optional end-to-end test of the static app. Fixtures are generated locally."""
import os,sys,tempfile,subprocess,json,zipfile,fitz,openpyxl,docx
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
from docx import Document
root=Path(__file__).resolve().parent.parent
p=Path(tempfile.mkdtemp(prefix='business-tools-smoke-'))
(p/'outputs').mkdir()
base=os.environ.get('BUSINESS_TOOLS_URL','http://127.0.0.1:3000/').rstrip('/')+'/'
cmd="import {tools} from './lib/tools.ts';import {valuesFor} from './tests/tool-fixtures.mjs';console.log(JSON.stringify(tools.map(t=>({...t,values:valuesFor(t)}))))"
catalog=json.loads(subprocess.check_output(['node','--experimental-strip-types','--input-type=module','-e',cmd],cwd=root,text=True))
if len(sys.argv)>1:catalog=[x for x in catalog if x['id'] in sys.argv[1:]]
if not catalog:raise SystemExit('No matching tool IDs')
im=Image.new('RGB',(640,480),'white');d=ImageDraw.Draw(im);d.rectangle((180,100,470,380),fill='#2756ca');d.text((50,30),'Business document',fill='black');im.save(p/'image.png');im.save(p/'image.jpg')
doc=fitz.open()
for i in range(3):doc.new_page().insert_text((72,72),'Business document page '+str(i+1))
doc.save(p/'document.pdf');doc.close()
doc=fitz.open();doc.new_page().insert_text((72,72),'Additional document');doc.save(p/'second.pdf');doc.close()
(p/'table.csv').write_text('Item,Quantity,Price\nPaper,5,20\nPens,3,10\n')
(p/'second.csv').write_text('Item,Quantity,Price\nBooks,2,100\n')
(p/'data.json').write_text('[{"Item":"Paper","Quantity":5},{"Item":"Pens","Quantity":3}]')
wb=openpyxl.Workbook();s=wb.active;s.append(['Item','Quantity','Price']);s.append(['Paper',5,20]);s.append(['Pens',3,10]);wb.save(p/'table.xlsx')
d=docx.Document();d.add_heading('Business document',0);d.add_paragraph('Synthetic document for conversion testing.');d.save(p/'document.docx')
with zipfile.ZipFile(p/'files.zip','w') as z:z.writestr('file.txt','Test archive')
(p/'text.txt').write_text('This is a test file.')
subprocess.check_call(['node','--input-type=module','-e',"import QRCode from 'qrcode';await QRCode.toFile(process.argv[1], 'https://example.com/qa')",str(p/'qr-fixture.png')],cwd=root)
print('QA output directory:',p,flush=True)
def files_for(t):
 f=t.get('file');id=t['id']
 if not f:return []
 if id=='scan':return [p/'outputs/qr.png' if (p/'outputs/qr.png').exists() else p/'qr-fixture.png']
 if f.get('optional'):return []
 a=f['accept']
 if 'image/' in a:name='image.jpg' if '.jpeg' in a and 'image/png' not in a else 'image.png';other='image.jpg'
 elif '.pdf' in a:name='document.pdf';other='second.pdf'
 elif '.xlsx' in a:name='table.xlsx';other=name
 elif '.docx' in a:name='document.docx';other=name
 elif '.csv' in a:name='table.csv';other='second.csv'
 elif '.json' in a:name='data.json';other=name
 elif '.zip' in a:name='files.zip';other=name
 else:name='text.txt';other='image.png'
 if id=='zip-inspect':name='files.zip'
 return [p/name,p/other] if f.get('multiple') else [p/name]
passed=[];failed=[];errors=[]
with sync_playwright() as play:
 browser=play.chromium.launch(executable_path=os.environ.get('BROWSER_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True,permissions=['camera'])
 page=ctx.new_page();page.set_default_timeout(8000);page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base,wait_until='networkidle');page.locator('.category-tile').first.wait_for()
 page.screenshot(path=str(p/'home.png'))
 for t in catalog:
  id=t['id']
  try:
   page.goto(base+'#'+id,wait_until='domcontentloaded')
   page.locator('.tool-title h1').filter(has_text=t['name']).wait_for()
   assert page.locator('.tool-title h1').inner_text()==t['name']
   fs=files_for(t)
   if fs:page.locator('input[type=file]').set_input_files([str(f) for f in fs])
   for field in t['fields']:
    key=field['key'];v=t['values'].get(key,'')
    if field['kind']=='checkbox':page.locator('label.check-field').filter(has_text=field['label']).locator('input').set_checked(v=='true');continue
    el=page.locator('#field-'+key)
    if field['kind']=='select':el.select_option(v)
    else:el.fill(v)
   page.locator('.process-button').click()
   try:page.locator('.result-success,.process-panel .error-message').first.wait_for(timeout=10000)
   except Exception:
    invalid=page.locator('form').evaluate("(f)=>[...f.querySelectorAll(':invalid')].map(e=>[e.id,e.validationMessage])")
    raise RuntimeError('No output; invalid fields: '+str(invalid))
   if page.locator('.process-panel .error-message').count():raise RuntimeError(page.locator('.process-panel .error-message').first.inner_text())
   if page.locator('.artifact-line').count():
    with page.expect_download(timeout=8000) as dl:page.locator('.icon-download').first.click()
    d=dl.value;dest=p/'outputs'/(id+Path(d.suggested_filename).suffix);d.save_as(dest);assert dest.stat().st_size>0
    if dest.suffix in ['.jpg','.png','.webp','.ico']:Image.open(dest).verify()
    elif dest.suffix=='.pdf':
     doc=fitz.open(dest);assert len(doc)>0;doc.close()
    elif dest.suffix=='.docx':Document(dest)
    elif dest.suffix=='.xlsx':openpyxl.load_workbook(dest,read_only=True).close()
    elif dest.suffix=='.zip':
     with zipfile.ZipFile(dest) as z:assert len(z.namelist())
    elif dest.suffix=='.json':json.loads(dest.read_text())
   else:assert page.locator('.text-output pre').inner_text()
   passed.append(id)
   print('PASS',id,flush=True)
  except Exception as e:
   failed.append([id,str(e)]);print('FAIL',id,str(e)[:250].replace('\n',' '),flush=True)
   page.goto(base,wait_until='domcontentloaded')
 print('RESULT',len(passed),len(failed),json.dumps(failed),flush=True)
 print('PAGE ERRORS',errors,flush=True)
 browser.close()
print('Artifacts:',p,flush=True)
(p/'results.json').write_text(json.dumps({'passed':passed,'failed':failed,'errors':errors},indent=2))
sys.exit(bool(failed))
