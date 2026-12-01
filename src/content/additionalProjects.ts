import type { Project } from './types'

// ContextOS is the portfolio name. The local source and its implementation audit call it Docs++.
const context: Project = {
  slug: 'contextos', title: 'ContextOS', placement: 'selected', status: 'Local project', sourceName:'Docs++',
  proof: {input:'Two concurrent edits',method:'Sentence-level locking',result:'Both edits retained'},
  categories: ['Systems Engineering'], technologies: ['C17', 'TCP', 'pthreads', 'Winsock', 'Python'],
  question: 'What happens when two writers change the same document?',
  summary: 'Two clients edit different sentences while a name server coordinates access and storage keeps the committed document.',
  personalContribution: 'I developed this distributed collaborative editor with Codex. The source project is named Docs++.',
  teamContext: 'Local C17 implementation for Windows and Linux. The portfolio walkthrough replays documented scenarios.',
  system: 'Clients ask the name server for authorization and connect directly to storage. A writer holds a stable sentence ID. When another sentence grows, storage adjusts the byte range before publishing the next edit. The name server coordinates asynchronous replication.',
  tradeoff: 'Readers can use a current replica during a primary outage. Writes still require the primary. The design targets trusted local demonstrations with plaintext TCP and username-based identity.',
  verification:'I rebuilt the C17 applications from an isolated copy and reran all 43 integration tests on Windows. The repository also records 43 passes on native Linux and 43 under Linux UBSan. The Windows run exercises the documented unavailable response for the optional Linux execution worker.',
  evidence: [],
  study: {kind:'static',reading:'The editing demo starts with “One. Two.” Alice adds “Zero.” ahead of the first sentence. Bob’s open edit follows its sentence to the new offset. The final read is “Zero. One. Blue Two.” Undo restores “Zero. One. Two.”'},
  architecture: {
    title:'Docs++ / Cluster topology',
    nodes:['CLI clients','Name server','Primary storage','Replica storage'],
    steps:[
      {label:'Authorize', detail:'The client asks the name server for access. The name server checks the file permissions and coordinates a short-lived grant with storage.',trace:'Client → catalog lookup → storage grant',route:[0,1,2]},
      {label:'Concurrent edit', detail:'Alice edits sentence 0 while Bob holds sentence 1. Committing the earlier insertion moves Bob’s byte range. Both edits reach the correct sentence.',trace:'One. Two.  →  Zero. One. Blue Two.',route:[0,2]},
      {label:'Undo', detail:'A single undo restores the state before Bob’s last commit. Alice’s preceding insertion remains in the document.',trace:'Zero. One. Blue Two.  →  Zero. One. Two.',route:[0,1,2]},
      {label:'Replica read', detail:'During a primary outage, the client obtains a replica route. The replica checks the grant and revision with the name server before returning committed bytes directly to the client.',trace:'Authorized replica → committed bytes → client',route:[0,1,3,0]}
    ]
  }
}

const account = 'https://github.com/Aaditya311206/'
type ArchiveEntry = Pick<Project,'slug'|'title'|'categories'|'summary'|'technologies'|'personalContribution'|'system'|'tradeoff'|'question'|'pipeline'> & { repository: string; sourcePath: string }
const archive: ArchiveEntry[] = [
  {
    slug:'growthpilot',title:'GrowthPilot',repository:'GrowthPilot',categories:['Machine Learning','Algorithms and Optimization'],
    sourcePath:'298b4bf4dd2e653c9620e9270895ec57f7e0d864/ai-engine/app/services/optimization.py',pipeline:['Control model','Uplift','Profit ranking'],
    question:'Which intervention changes the expected profit?',summary:'Compares discounts, cashback and free shipping against a control model, then ranks interventions by expected incremental profit.',
    personalContribution:'I built the intervention modelling and ranking application.',technologies:['Python','scikit-learn','React'],
    system:'A control prediction provides a baseline for comparing the expected outcome of each intervention. The ranking accounts for the cost of the offer.',
    tradeoff:'The result is an estimate from the model. Observing the real effect of a recommendation would require an experiment.'
  },
  {
    slug:'environmental-monitor',title:'Environmental Monitor',repository:'Temperature-and-Humidity-Sensor',categories:['Systems Engineering','Full-Stack Development'],
    sourcePath:'9a17e95e782ecbfbda907d6cb1a7011db149b0f6/arduinonanoevery.ino/arduinonanoevery.ino.ino',pipeline:['Sensor','SD log','Web report'],
    question:'How does a sensor reading become a report?',summary:'An Arduino Nano Every logs temperature and humidity for BRIT. An Express service exposes live readings, filtered history and report exports.',
    personalContribution:'I built the monitoring and reporting system during my BRIT internship.',technologies:['Arduino','Node.js','Express','SD storage'],
    system:'The device logs readings to an SD card. The web service supports live observations, historical filters, 30-minute trends and Excel and PDF reports.',
    tradeoff:'On-device logging preserves readings between synchronizations. The dashboard depends on data reaching the service.'
  },
  {
    slug:'focusify',title:'Focusify',repository:'Focusify',categories:['Full-Stack Development'],
    sourcePath:'50a6b0160b3bb6e81f6b970d218d88224a18123d/extension/background.js',pipeline:['Dashboard','Session','Browser rules'],
    question:'How do site restrictions follow a focus session?',summary:'A Chrome extension synchronizes timed focus sessions and site restrictions with an Express service and a React dashboard.',
    personalContribution:'I built the extension and the web application for managing focus sessions.',technologies:['Chrome Manifest V3','Express','React'],
    system:'The extension applies browser-side restrictions. The dashboard and API manage the shared focus-session state.',
    tradeoff:'Browser enforcement depends on an active extension. The web dashboard alone cannot restrict navigation.'
  }
]
export const additionalProjects: Project[] = [context,...archive.map(({repository,sourcePath,...item}):Project=>({
  ...item,placement:'archive',status:'Public source',teamContext:'Public source repository.',sourceUrl:account+repository,
  evidence:[{kind:'source',label:'Inspect the implementation',url:account+repository+'/blob/'+sourcePath}],
  study:{kind:'static',reading:item.summary}
}))]

