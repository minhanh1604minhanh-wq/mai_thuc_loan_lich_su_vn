'use strict';
const fs=require('fs');
const path=require('path');
const root=__dirname;
const pass=[]; const fail=[];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const exists=p=>fs.existsSync(path.join(root,p));
function check(name,condition,detail=''){if(condition)pass.push(name);else fail.push(`${name}${detail?`: ${detail}`:''}`)}
function walk(dir,out=[]){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(['node_modules','.git','coverage','.cache','__pycache__'].includes(e.name))continue;const p=path.join(dir,e.name);if(e.isDirectory())walk(p,out);else out.push(p)}return out}
function idsFromHtml(html){return [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1])}
function refsFromJs(js){const r=new Set();for(const m of js.matchAll(/\$\(["']([^"']+)["']\)/g))r.add(m[1]);for(const m of js.matchAll(/getElementById\(["']([^"']+)["']\)/g))r.add(m[1]);return [...r]}
function findDuplicateJsonKeys(text){
  let i=0; const dups=[];
  const ws=()=>{while(/\s/.test(text[i]||''))i++};
  const str=()=>{let out='';if(text[i++]!=='"')throw Error('string');while(i<text.length){const c=text[i++];if(c==='"')return out;if(c==='\\'){const e=text[i++];if(e==='u'){out+='?';i+=4}else out+=e}else out+=c}throw Error('unterminated string')};
  const val=()=>{ws();const c=text[i];if(c==='{' )return obj();if(c==='[')return arr();if(c==='"'){str();return}const m=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));if(!m)throw Error(`value at ${i}`);i+=m[0].length};
  const arr=()=>{i++;ws();if(text[i]===']'){i++;return}while(true){val();ws();if(text[i]===']'){i++;return}if(text[i++]!==',')throw Error('array comma');ws()}};
  const obj=()=>{i++;const seen=new Set();ws();if(text[i]==='}'){i++;return}while(true){ws();const k=str();if(seen.has(k))dups.push(k);seen.add(k);ws();if(text[i++]!==':')throw Error('colon');val();ws();if(text[i]==='}'){i++;return}if(text[i++]!==',')throw Error('object comma');ws()}};
  try{val();ws();if(i!==text.length)throw Error('trailing')}catch(e){return {parseError:e.message,dups}};return {dups};
}

const dataPath='public/data/mai-thuc-loan.json';
const jsonText=read(dataPath); let profile={};
try{profile=JSON.parse(jsonText);check('JSON nhân vật parse được',true)}catch(e){check('JSON nhân vật parse được',false,e.message)}
const dup=findDuplicateJsonKeys(jsonText); check('JSON không duplicate key nguy hiểm',!dup.parseError&&dup.dups.length===0,(dup.parseError||[...new Set(dup.dups)].join(', ')));
const sourceIds=new Set((profile.sources||[]).map(s=>s.id));
check('Slug đúng mai-thuc-loan',profile.id==='mai-thuc-loan');
check('Tên VI/EN có dữ liệu',Boolean(profile.name&&profile.nameEn));
check('Tên đúng Mai Thúc Loan',profile.name==='Mai Thúc Loan – Mai Hắc Đế');
for(const k of ['period','years','reign','dynasty','capital'])check(`${k} VI/EN đầy đủ`,Boolean(profile[k]&&profile[`${k}En`]));
check('Summary VI/EN + sourceIds',Boolean(profile.summary?.vi&&profile.summary?.en&&profile.summary?.sourceIds?.length));
check('Background VI/EN + sourceIds',Boolean(profile.background?.vi&&profile.background?.en&&profile.background?.sourceIds?.length));
check('Intro VI/EN + sourceIds',Boolean(profile.intro?.vi&&profile.intro?.en&&profile.intro?.sourceIds?.length));
check('Dust VI/EN + sourceIds',Boolean(profile.dustSecret?.vi&&profile.dustSecret?.en&&profile.dustSecret?.sourceIds?.length));
check('Hồ sơ 6–8 mục',(profile.profileSections||[]).length>=6&&(profile.profileSections||[]).length<=8);
check('Timeline 6–8 mốc',(profile.timeline||[]).length>=6&&(profile.timeline||[]).length<=8);
check('Facts tối thiểu 12',(profile.facts||[]).length>=12);
check('Hồ sơ song ngữ',(profile.profileSections||[]).every(x=>x.title&&x.titleEn&&x.body&&x.bodyEn));
check('Timeline song ngữ',(profile.timeline||[]).every(x=>x.year&&x.vi&&x.en));
check('Facts song ngữ',(profile.facts||[]).every(x=>x.id&&x.vi&&x.en));
check('Gợi ý QA VI/EN',profile.qaSuggestions?.vi?.length>=3&&profile.qaSuggestions?.en?.length>=3);
check('Gợi ý What-if VI/EN',profile.whatifSuggestions?.vi?.length>=3&&profile.whatifSuggestions?.en?.length>=3);

const historical=[...(profile.profileSections||[]),...(profile.timeline||[]),...(profile.facts||[])];
check('Mọi fact/profile/timeline có sourceIds',historical.every(x=>Array.isArray(x.sourceIds)&&x.sourceIds.length>0));
check('Mọi sourceId tham chiếu tồn tại',historical.every(x=>x.sourceIds.every(id=>sourceIds.has(id))));
check('Không sourceId trùng',(profile.sources||[]).length===sourceIds.size);
const metadataKeys=['name','period','years','reign','dynasty','capital'];
check('Metadata lịch sử có nguồn',metadataKeys.every(k=>Array.isArray(profile.metadataEvidence?.[k]?.sourceIds)&&profile.metadataEvidence[k].sourceIds.length>0));
check('Có fact tranh luận 713/722',profile.facts?.some(f=>f.kind==='chronology_dispute'&&/713/.test(f.vi||'')&&/722/.test(f.vi||'')));
check('Cống vải được gắn truyền thuyết',profile.facts?.some(f=>f.kind==='tradition'&&/cống vải/i.test(f.vi||'')));
check('Không khẳng định quân số như fact',profile.facts?.some(f=>f.kind==='quantitative_caution'&&/không coi/i.test(f.vi||'')));

const allowedHosts=new Set(['vi.wikisource.org','nghiencuulichsu.com','www.nghiencuulichsu.com','nguoikesu.com','www.nguoikesu.com','thuvientinh.quangngai.gov.vn']);
check('Nguồn thuộc đúng nhóm cho phép',(profile.sources||[]).every(s=>/Đại Việt sử ký toàn thư|Việt Nam sử lược|Lịch sử Việt Nam|Nghiên Cứu Lịch Sử|Người Kể Sử/.test(`${s.title||''} ${s.org||''}`)));
check('URL nguồn HTTPS + whitelist',(profile.sources||[]).every(s=>{if(!s.url)return true;try{const u=new URL(s.url);return u.protocol==='https:'&&allowedHosts.has(u.hostname)}catch{return false}}));

check('Roleplay max 6',Number(profile.roleplay?.maxTurns)===6);
check('Roleplay learnerRole VI/EN',Boolean(profile.roleplay?.learnerRole?.vi&&profile.roleplay?.learnerRole?.en));
check('Roleplay npcRole VI/EN',Boolean(profile.roleplay?.npcRole?.vi&&profile.roleplay?.npcRole?.en));
check('Roleplay addressRule VI/EN',Boolean(profile.roleplay?.addressRule?.vi&&profile.roleplay?.addressRule?.en));
check('Learner là Mai Thúc Loan',/Mai Thúc Loan/.test(profile.roleplay?.learnerRole?.vi||''));
check('NPC là cố vấn',/cố vấn/i.test(profile.roleplay?.npcRole?.vi||''));
check('Address rule cấm tự nhận learner',/Không bao giờ tự nhận mình là Mai Thúc Loan/i.test(profile.roleplay?.addressRule?.vi||''));
check('Identity fallback VI/EN',Boolean(profile.roleplay?.identityGuard?.fallbackNpcDialogue?.vi&&profile.roleplay?.identityGuard?.fallbackNpcDialogue?.en));
check('Forbidden phrases VI/EN',profile.roleplay?.identityGuard?.forbiddenNpcPhrases?.vi?.length>=2&&profile.roleplay?.identityGuard?.forbiddenNpcPhrases?.en?.length>=1);
check('Forbidden có Tôi là Mai Thúc Loan',profile.roleplay?.identityGuard?.forbiddenNpcPhrases?.vi?.includes('Tôi là Mai Thúc Loan'));
check('Baseline đủ 6 chỉ số',['military','diplomacy','publicSupport','logistics','politics','governance'].every(k=>Number.isInteger(profile.roleplay?.initialEvaluation?.[k])&&profile.roleplay.initialEvaluation[k]>=1&&profile.roleplay.initialEvaluation[k]<=5));

const assetPairs=[['GLB',profile.model],['MP3 VI',profile.narration?.vi],['MP3 EN',profile.narration?.en]];
for(const [name,v] of assetPairs){const p=`public/${String(v||'').replace(/^\.\//,'')}`;check(`${name} tồn tại`,Boolean(v&&exists(p)),p)}
const glbPath=`public/${String(profile.model||'').replace(/^\.\//,'')}`;
if(exists(glbPath)){
  const b=fs.readFileSync(path.join(root,glbPath));
  check('GLB magic glTF',b.length>=12&&b.subarray(0,4).toString('ascii')==='glTF');
  check('GLB version 2',b.length>=12&&b.readUInt32LE(4)===2);
  check('GLB declared length = actual',b.length>=12&&b.readUInt32LE(8)===b.length,`${b.length>=12?b.readUInt32LE(8):0} != ${b.length}`);
  check('GLB dưới 100 MB cho Vercel Hobby source upload',b.length<100*1024*1024,`${(b.length/1024/1024).toFixed(1)} MB`);
}
for(const p0 of [profile.narration?.vi,profile.narration?.en]){
  const p=`public/${String(p0||'').replace(/^\.\//,'')}`; if(!exists(p))continue; const b=fs.readFileSync(path.join(root,p));
  check(`MP3 không 0 byte ${path.basename(p)}`,b.length>1000);
  check(`MP3 header hợp lệ ${path.basename(p)}`,b.subarray(0,3).toString('ascii')==='ID3'||(b[0]===0xff&&(b[1]&0xe0)===0xe0));
}
check('Mapping audio VI đúng',/mai-thuc-loan-vi\.mp3$/.test(profile.narration?.vi||''));
check('Mapping audio EN đúng',/mai-thuc-loan-en\.mp3$/.test(profile.narration?.en||''));
check('Model path đúng',profile.model==='./assets/mai-thuc-loan.glb');

const html=read('public/index.html'); const js=read('public/app.js'); const config=read('public/config.js'); const server=read('server.js'); const css=read('public/styles.css'); const env=read('.env.example'); const pkg=JSON.parse(read('package.json'));
check('Package start',pkg.scripts?.start==='node server.js'); check('Package validate',pkg.scripts?.validate==='node validate-project.js'); check('Node engine >=22',String(pkg.engines?.node||'').includes('22'));
check('DEFAULT_CHARACTER_ID đúng',/DEFAULT_CHARACTER_ID\s*:\s*["']mai-thuc-loan["']/.test(config));
check('API_BASE_URL cùng domain',/API_BASE_URL\s*:\s*["']["']/.test(config));
check('HTML title đúng nhân vật',html.includes('Mai Thúc Loan – Mai Hắc Đế'));
check('Intro HTML mặc định đúng nhân vật',html.includes('id="introName">MAI THÚC LOAN – MAI HẮC ĐẾ</h1>'));
check('Meta description có nhân vật',html.includes('name="description"')&&html.includes('Mai Thúc Loan'));
check('OG title có nhân vật',html.includes('property="og:title"')&&html.includes('Mai Hắc Đế'));
check('Model alt đúng',html.includes('Mô hình 3D Mai Thúc Loan – Mai Hắc Đế'));
const htmlIds=idsFromHtml(html);const idSet=new Set(htmlIds);const dupIds=htmlIds.filter((x,i)=>htmlIds.indexOf(x)!==i);const missing=refsFromJs(js).filter(x=>!idSet.has(x));
check('HTML không trùng ID',dupIds.length===0,[...new Set(dupIds)].join(', '));
check('JS target ID đều tồn tại',missing.length===0,missing.join(', '));
check('Tên người tham gia bắt buộc',html.includes('id="playerName"')&&html.includes('required aria-required="true"'));
check('Lớp + Trường có form',html.includes('id="playerClass"')&&html.includes('id="playerSchool"'));
check('Không hiển thị UUID/session DB trên form',!/UUID|participantId|database ID/i.test(html));

for(const ep of ['/health','/ask','/whatif','/roleplay','/speak','/analytics-event'])check(`Endpoint ${ep}`,server.includes(`'${ep}'`)||server.includes(`"${ep}"`));
check('/health trả slug mới',server.includes("character:'mai-thuc-loan'"));
check('OpenAI key backend only',server.includes('process.env.OPENAI_API_KEY')&&!js.includes('OPENAI_API_KEY')&&!html.includes('OPENAI_API_KEY'));
check('OpenAI default gpt-5-mini',server.includes("OPENAI_TEXT_MODEL||'gpt-5-mini'"));
check('GPT-5 family không gửi temperature không tương thích',server.includes("if(!/^gpt-5(?:[.-]|$)/i.test(model))request.temperature=temp"));
check('OpenAI JSON mode',server.includes("response_format:{type:'json_object'}"));
check('Ask source-locked',server.includes('source-locked historical inquiry assistant'));
check('What-if backend đủ 4 phần',server.includes('baseline')&&server.includes('changedAssumption')&&server.includes('consequences')&&server.includes('uncertainty'));
check('What-if cấm success rate bịa',server.includes('fabricated success rates'));
check('What-if UI có cảnh báo bắt buộc',js.includes('Đây là mô phỏng giả định, không phải sự kiện lịch sử đã xảy ra.')&&js.includes('This is a counterfactual simulation, not a historical event that actually occurred.'));
check('Nguồn UI dùng tên tài liệu',js.includes('function sourceDisplayName')&&!js.includes("${t('source')} ${id}"));
check('Role identity retry + fallback',server.includes('roleIdentityViolation')&&server.includes('Regenerate it now')&&server.includes('fallbackNpcDialogue'));
check('Role choices normalize string/object',server.includes("typeof c==='string'")&&server.includes('c?.text||c?.label||c?.choice'));
check('Role choices lọc trùng ý',server.includes('function choicesTooSimilar')&&server.includes('!d.choices.some(existing=>choicesTooSimilar(existing,choice))'));
check('Role chưa kết thúc đủ 3 choices',server.includes('if(d.choices.length<3'));
check('Role lượt 6 kết thúc',server.includes('turn>=maxTurns'));
check('Role score ±1 mức',server.includes('Math.max(previous-1,Math.min(previous+1,proposed))'));

check('AI request mới stop audio + abort',/function beginAIRequest\(\)\{[\s\S]*?stopAIResponseAudio\(\);[\s\S]*?abortCurrentAIRequest\(\)/.test(js));
check('AI speech rate 1.12',/AI_SPEECH_RATE=1\.12/.test(js));
check('Voice VI khóa vi',js.includes("startsWith('vi')")&&js.includes('Tiếng Việt chỉ dùng giọng Việt'));
check('Voice EN khóa en',js.includes("startsWith('en')"));
check('TTS fallback /speak',js.includes("fetch(API+'/speak'"));
check('Panel open pause narration',/function openPanel\(id\)\{[\s\S]*?pauseNarration\(true\)/.test(js));
check('Panel close resume narration',js.includes('resumeNarration'));

check('PDF html2pdf local',exists('public/vendor/html2pdf.bundle.min.js')&&html.includes('./vendor/html2pdf.bundle.min.js'));
check('PDF license local',exists('public/vendor/html2pdf.bundle.min.js.LICENSE.txt'));
check('Không CDN html2pdf',!/cdnjs[^\n]*html2pdf|jsdelivr[^\n]*html2pdf/i.test(html));
check('PDF export sheet riêng',js.includes('createRoleplayExportSheet')&&css.includes('.pdf-export-sheet'));
check('PDF export sheet position static',/\.pdf-export-sheet\{[^}]*position:static/.test(css));
check('PDF nền trắng',/\.pdf-export-sheet\{[^}]*background:#fff/.test(css));
check('PDF break-inside avoid',css.includes('break-inside:avoid')&&css.includes('page-break-inside:avoid'));
check('Không left:-10000px',!/left\s*:\s*-10000+px/i.test(`${js}\n${css}`));
check('PDF chờ fonts',js.includes('await document.fonts.ready'));
check('PDF chờ >=2 RAF',(js.match(/requestAnimationFrame/g)||[]).length>=2);
check('PDF filename đúng slug',js.includes('Nhap_vai_${profile.id}.pdf')&&js.includes('Tong_ket_${profile.id}.pdf'));
check('PDF dựng từ roleHistory',js.includes('buildRoleplayWorksheetMarkup')&&js.includes('state.roleHistory'));
check('PDF source hiển thị tên tài liệu',js.includes('sourceTitleMap'));

let utils={};try{utils=require(path.join(root,'public/app.js'));check('app.js require được cho unit test',true)}catch(e){check('app.js require được cho unit test',false,e.message)}
const sampleHistory=[
 {role:'assistant',content:JSON.stringify({npcDialogue:'Mai Thúc Loan, xin cân nhắc.',feedback:'Phản hồi mô phỏng.',evaluation:{military:3,diplomacy:2,publicSupport:3,logistics:2,politics:2,governance:2},sourceIds:['S2'],choices:['A','B','C'],isGameOver:false,endReason:''})},
 {role:'user',content:'Củng cố hậu cần.'},
 {role:'assistant',content:JSON.stringify({npcDialogue:'Cố vấn tiếp tục báo cáo.',feedback:'Đây là mô phỏng.',evaluation:{military:3,diplomacy:2,publicSupport:3,logistics:3,politics:2,governance:2},sourceIds:['S2'],choices:[],isGameOver:true,endReason:'Kết thúc.'})}
];
const markup=typeof utils.buildRoleplayWorksheetMarkup==='function'?utils.buildRoleplayWorksheetMarkup({profile,participant:{name:'Nguyễn Văn A',className:'10A1',school:'Trường mẫu'},history:sampleHistory,lang:'vi'}):'';
check('PDF markup nhiều lượt',markup.includes('Lượt 1')&&markup.includes('Lượt 2'));
check('PDF markup có quyết định',markup.includes('Củng cố hậu cần.'));
check('PDF markup không object dump',!markup.includes('[object Object]')&&!markup.includes('{"'));
check('PDF markup không metadata kỹ thuật',!/session[_ -]?id|visitor[_ -]?id|API[_ -]?key|database[_ -]?id/i.test(markup));
check('PDF markup dùng tên nguồn',markup.includes('Việt Nam sử lược')&&!markup.includes('<span>S2</span>'));

check('Analytics URL từ ENV',server.includes('process.env.ANALYTICS_API_URL')&&!js.includes('ANALYTICS_API_URL'));
check('Analytics ingest key backend',server.includes('process.env.ANALYTICS_INGEST_KEY')&&!js.includes('ANALYTICS_INGEST_KEY'));
check('Analytics endpoint /api/events',server.includes('`${ANALYTICS_API_URL}/api/events`'));
check('Analytics metadata slug mới',server.includes("slug:p.id||'mai-thuc-loan'"));
const events=['session_start','session_end','character_open','profile_open','timeline_view','narration_play','narration_pause','ask_question','whatif_question','roleplay_start','roleplay_new_scenario','roleplay_choice','roleplay_end','language_change','pdf_export'];
check('Đủ analytics events',events.every(x=>js.includes(`'${x}'`)));
check('Analytics sessionId ổn định',js.includes('sessionId:state.sessionId'));

check('.env OPENAI_API_KEY',/^OPENAI_API_KEY=/m.test(env));
check('.env gpt-5-mini',/^OPENAI_TEXT_MODEL=gpt-5-mini$/m.test(env));
check('.env TTS model',/^OPENAI_TTS_MODEL=/m.test(env));
check('.env Manager sigma',/^ANALYTICS_API_URL=https:\/\/quan-ly-sigma\.vercel\.app$/m.test(env));
check('.env ingest key',/^ANALYTICS_INGEST_KEY=/m.test(env));

const runtimeFiles=['public/index.html','public/app.js','public/config.js','server.js','public/data/mai-thuc-loan.json'];
const oldTerms=['VHLGsG5nIFRy4bqvYw==','VHJ1bmcgVHJhYw==','dHJ1bmctdHJhYw==','VFJVTkdfVFJBQw==','dHJ1bmdUcmFj','VHJ1bmdUcmFj','dHJ1bmdfdHJhYw=='].map(x=>Buffer.from(x,'base64').toString('utf8'));
const oldHits=[];for(const f of runtimeFiles){const s=read(f);for(const term of oldTerms)if(s.includes(term))oldHits.push(`${f} => ${term}`)}
check('Runtime không hard-code nhân vật mẫu',oldHits.length===0,oldHits.join('; '));
check('Không asset/data mẫu cũ',!exists('public/data/trung-trac.json')&&!exists('public/assets/trung_trac.glb')&&!exists('public/assets/trung_trac_tieng_viet.mp3')&&!exists('public/assets/trung_trac_tieng_anh.mp3'));
check('Không Google Sheets/Apps Script runtime',!/GOOGLE_SHEET_URL|script\.google\.com|spreadsheets/i.test(`${server}\n${js}\n${config}\n${html}`));

const allFiles=walk(root); const secretHits=[];
for(const f of allFiles){if(/\.(glb|mp3|zip|png|jpg|jpeg|pdf)$/i.test(f))continue;let s='';try{s=fs.readFileSync(f,'utf8')}catch{}if(/sk-[A-Za-z0-9_-]{20,}|sb_secret_[A-Za-z0-9_-]{10,}|service_role\s*[=:]\s*\S+|eyJ[A-Za-z0-9_-]{30,}/.test(s)&&path.basename(f)!=='validate-project.js')secretHits.push(path.relative(root,f))}
check('Không secret thật trong source',secretHits.length===0,secretHits.join(', '));
check('Không .env thật',!exists('.env')&&!exists('.env.local')&&!exists('.env.production'));
check('Không node_modules',!exists('node_modules')); check('Không .git',!exists('.git')); check('Không coverage',!exists('coverage'));
check('Responsive có mobile media query',/@media\s*\(max-width:\s*(?:640|420|390)px\)/.test(css));
const sourceBytes=allFiles.reduce((n,f)=>n+(fs.statSync(f).size||0),0);check('Tổng source project < 100 MB cho Vercel Hobby',sourceBytes<100*1024*1024,`${(sourceBytes/1024/1024).toFixed(1)} MB`);

if(fail.length){console.error(`FAILED (${fail.length})`);for(const x of fail)console.error('✗',x);process.exit(1)}
console.log(`PASS (${pass.length})`);for(const x of pass)console.log('✓',x);
