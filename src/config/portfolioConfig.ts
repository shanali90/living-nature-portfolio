export interface TipAnchor { x: number; y: number }
export interface HandsCenterpieceConfig {
  handsEnabled: boolean; handsEntrance: 'none' | 'slide'; minGapPx: number; maxGapPx: number; approachPeriodMs: number;
  tapIntervalMinMs: number; tapIntervalMaxMs: number; tipAnchor: { robot: TipAnchor; human: TipAnchor };
  glowIntensity: number; pointerLeanStrength: number;
}
export interface HeadlineFontMotionConfig {
  fonts: string[]; fontScales: Record<string, number>; defaultFont: string;
  hoverIntervalMinMs: number; hoverIntervalMaxMs: number; crossfadeMs: number; settleDurationMs: number;
}
export interface PortfolioConfig {
  identity: { brandName: string; displayName: string; fullName: string; roleTitle: string; location: string; availability: string; email: string; resumeUrl?: string; linkedin?: string };
  uiFont: string; navigation: { label: string; href: string }[];
  hero: { eyebrowScript: string; headlineLine1: string; headlineLine2: string; headlineFontMotion: HeadlineFontMotionConfig; tagline: string; primaryCtaLabel: string; secondaryCtaLabel: string };
  hands: HandsCenterpieceConfig;
  about: { bio: string; education: string; focusAreas: string[]; techStack: string[]; approach: { title: string; detail: string }[] };
  contact: { heading: string; note: string; socials: { label: string; href: string }[] };
  projects: { hiddenRepos: string[]; featuredOrder: string[]; overrides: Record<string, Partial<{title:string;summary:string;description:string;features:string[];stack:string[];category:string;thumbnail:string;demo:string;pipeline:string[]}>> };
}
export const portfolioConfig: PortfolioConfig = {
 identity:{brandName:'Shana',displayName:'Shana',fullName:'Shana',roleTitle:'AI & Machine Learning',location:'University of Sindh',availability:'BS Artificial Intelligence · IMCS',email:'',resumeUrl:'',linkedin:''},
 uiFont:'Outfit', navigation:[{label:'Projects',href:'#projects'},{label:'About',href:'#about'},{label:'Contact',href:'#contact'}],
 hero:{eyebrowScript:'where',headlineLine1:'human insight',headlineLine2:'& machine learning.',headlineFontMotion:{fonts:['Playfair Display','Cormorant Garamond','Fraunces','DM Serif Display','Instrument Serif','Bodoni Moda'],fontScales:{'Playfair Display':1,'Cormorant Garamond':1.07,Fraunces:.96,'DM Serif Display':.99,'Instrument Serif':1.11,'Bodoni Moda':.97},defaultFont:'Playfair Display',hoverIntervalMinMs:95,hoverIntervalMaxMs:145,crossfadeMs:140,settleDurationMs:750},tagline:'BS Artificial Intelligence student at IMCS, University of Sindh. I build practical machine learning systems: computer vision, NLP and intelligent agents.',primaryCtaLabel:'View projects',secondaryCtaLabel:'Download resume'},
 hands:{handsEnabled:true,handsEntrance:'slide',minGapPx:48,maxGapPx:140,approachPeriodMs:8600,tapIntervalMinMs:2600,tapIntervalMaxMs:5400,tipAnchor:{robot:{x:.9892,y:.6613},human:{x:.0106,y:.1476}},glowIntensity:1,pointerLeanStrength:1},
 about:{bio:'BS Artificial Intelligence student at IMCS, University of Sindh.',education:'BS Artificial Intelligence · IMCS, University of Sindh',focusAreas:['Computer vision','Natural language processing','LLM and intelligent-agent applications'],techStack:['Python','TypeScript','CSS','JavaScript'],approach:[{title:'Problem framing',detail:'Define the task and expected output.'},{title:'Data',detail:'Inspect inputs and prepare usable data.'},{title:'Modelling',detail:'Select a suitable model or method.'},{title:'Evaluation',detail:'Check outputs against the task.'},{title:'Deployment',detail:'Package the result for practical use.'}]},
 contact:{heading:'Open to internships',note:'For opportunities and collaboration, connect through GitHub or LinkedIn.',socials:[{label:'GitHub',href:'https://github.com/shanali90'}]},
 projects:{hiddenRepos:['skills-copilot-codespaces-vscode','skills-introduction-to-github','skills-introduction-to-github2','my-portfolio','living-nature-portfolio'],featuredOrder:['mark-liv-jarvis','AI_based_face_attandence','wheat_disease_project','ai-cv-screening-tool','resumeiq','ai-youtube-video-summarizer'],overrides:{
  'mark-liv-jarvis':{title:'Mark Liv Jarvis',category:'AI Agent',summary:'Project details pending README review.',description:'Project details pending owner review.',pipeline:['Input','Assistant logic','Agent','Response']},
  'AI_based_face_attandence':{title:'AI Based Face Attendance',category:'Computer Vision',summary:'Project details pending README review.',description:'Project details pending owner review.',pipeline:['Camera input','Face processing','Recognition','Attendance']},
  'wheat_disease_project':{title:'Wheat Disease Project',category:'Computer Vision',summary:'Project details pending README review.',description:'Project details pending owner review.',pipeline:['Image input','Preprocessing','Classifier','Prediction']},
  'ai-cv-screening-tool':{title:'AI CV Screening Tool',category:'Automation',summary:'Project details pending README review.',description:'Project details pending owner review.',pipeline:['CV input','Text processing','Screening','Result']},
  'resumeiq':{title:'ResumeIQ',category:'AI Agent',summary:'Project details pending README review.',description:'Project details pending owner review.'},
  'ai-youtube-video-summarizer':{title:'AI YouTube Video Summarizer',category:'AI Agent',summary:'Project details pending README review.',description:'Project details pending owner review.'}
 }}
};
