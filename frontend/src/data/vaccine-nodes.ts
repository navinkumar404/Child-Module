export interface VaccineNode {
  id: string;
  name: string;
  iap: string;
  scheduledAgeDays: number;
  windowStartDays: number;
  windowEndDays: number;
  catchupMaxAgeDays: number | null;
  minIntervalFromPrevDays: number | null;
  series: string | null;
  seriesIndex: number | null;
  tag: 'influenza' | 'hpv' | null;
}

export interface VaccineGroup {
  l: string;
  ids: string[];
}

export const VACCINE_NODES: VaccineNode[] = [
  {id:'BCG',    name:'BCG',             iap:'Birth',          scheduledAgeDays:0,   windowStartDays:0,   windowEndDays:3,    catchupMaxAgeDays:365,  minIntervalFromPrevDays:null, series:null,   seriesIndex:null, tag:null},
  {id:'OPV0',   name:'OPV-0',           iap:'Birth',          scheduledAgeDays:0,   windowStartDays:0,   windowEndDays:3,    catchupMaxAgeDays:1095, minIntervalFromPrevDays:null, series:null,   seriesIndex:null, tag:null},
  {id:'HepB1',  name:'HepB-1',          iap:'Birth',          scheduledAgeDays:0,   windowStartDays:0,   windowEndDays:3,    catchupMaxAgeDays:null, minIntervalFromPrevDays:null, series:'HepB', seriesIndex:0,    tag:null},
  {id:'DTwP1',  name:'DTwP-1',          iap:'6 weeks',        scheduledAgeDays:42,  windowStartDays:35,  windowEndDays:56,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:null, series:'DTwP', seriesIndex:0,    tag:null},
  {id:'IPV1',   name:'IPV-1',           iap:'6 weeks',        scheduledAgeDays:42,  windowStartDays:35,  windowEndDays:56,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:null, series:'IPV',  seriesIndex:0,    tag:null},
  {id:'Hib1',   name:'Hib-1',           iap:'6 weeks',        scheduledAgeDays:42,  windowStartDays:35,  windowEndDays:56,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:null, series:'Hib',  seriesIndex:0,    tag:null},
  {id:'HepB2',  name:'HepB-2',          iap:'6 weeks',        scheduledAgeDays:42,  windowStartDays:35,  windowEndDays:56,   catchupMaxAgeDays:null, minIntervalFromPrevDays:28,   series:'HepB', seriesIndex:1,    tag:null},
  {id:'RV1',    name:'Rotavirus-1',     iap:'6 weeks',        scheduledAgeDays:42,  windowStartDays:35,  windowEndDays:56,   catchupMaxAgeDays:245,  minIntervalFromPrevDays:null, series:'RV',   seriesIndex:0,    tag:null},
  {id:'PCV1',   name:'PCV-1',           iap:'6 weeks',        scheduledAgeDays:42,  windowStartDays:35,  windowEndDays:56,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:null, series:'PCV',  seriesIndex:0,    tag:null},
  {id:'DTwP2',  name:'DTwP-2',          iap:'10 weeks',       scheduledAgeDays:70,  windowStartDays:63,  windowEndDays:84,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'DTwP', seriesIndex:1,    tag:null},
  {id:'IPV2',   name:'IPV-2',           iap:'10 weeks',       scheduledAgeDays:70,  windowStartDays:63,  windowEndDays:84,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'IPV',  seriesIndex:1,    tag:null},
  {id:'Hib2',   name:'Hib-2',           iap:'10 weeks',       scheduledAgeDays:70,  windowStartDays:63,  windowEndDays:84,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'Hib',  seriesIndex:1,    tag:null},
  {id:'RV2',    name:'Rotavirus-2',     iap:'10 weeks',       scheduledAgeDays:70,  windowStartDays:63,  windowEndDays:84,   catchupMaxAgeDays:245,  minIntervalFromPrevDays:28,   series:'RV',   seriesIndex:1,    tag:null},
  {id:'PCV2',   name:'PCV-2',           iap:'10 weeks',       scheduledAgeDays:70,  windowStartDays:63,  windowEndDays:84,   catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'PCV',  seriesIndex:1,    tag:null},
  {id:'DTwP3',  name:'DTwP-3',          iap:'14 weeks',       scheduledAgeDays:98,  windowStartDays:91,  windowEndDays:112,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'DTwP', seriesIndex:2,    tag:null},
  {id:'IPV3',   name:'IPV-3',           iap:'14 weeks',       scheduledAgeDays:98,  windowStartDays:91,  windowEndDays:112,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'IPV',  seriesIndex:2,    tag:null},
  {id:'Hib3',   name:'Hib-3',           iap:'14 weeks',       scheduledAgeDays:98,  windowStartDays:91,  windowEndDays:112,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'Hib',  seriesIndex:2,    tag:null},
  {id:'RV3',    name:'Rotavirus-3',     iap:'14 weeks',       scheduledAgeDays:98,  windowStartDays:91,  windowEndDays:112,  catchupMaxAgeDays:245,  minIntervalFromPrevDays:28,   series:'RV',   seriesIndex:2,    tag:null},
  {id:'PCV3',   name:'PCV-3',           iap:'14 weeks',       scheduledAgeDays:98,  windowStartDays:91,  windowEndDays:112,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'PCV',  seriesIndex:2,    tag:null},
  {id:'OPV1',   name:'OPV-1',           iap:'6 months',       scheduledAgeDays:182, windowStartDays:168, windowEndDays:210,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:null, series:'OPV',  seriesIndex:0,    tag:null},
  {id:'HepB3',  name:'HepB-3',          iap:'6 months',       scheduledAgeDays:182, windowStartDays:168, windowEndDays:210,  catchupMaxAgeDays:null, minIntervalFromPrevDays:56,   series:'HepB', seriesIndex:2,    tag:null},
  {id:'IFluY1D1',name:'Influenza Yr1-D1',iap:'6 months',     scheduledAgeDays:182, windowStartDays:168, windowEndDays:395,  catchupMaxAgeDays:730,  minIntervalFromPrevDays:null, series:'IFlu', seriesIndex:0,    tag:'influenza'},
  {id:'IFluY1D2',name:'Influenza Yr1-D2',iap:'7 months',     scheduledAgeDays:212, windowStartDays:196, windowEndDays:425,  catchupMaxAgeDays:730,  minIntervalFromPrevDays:28,   series:'IFlu', seriesIndex:1,    tag:'influenza'},
  {id:'OPV2',   name:'OPV-2',           iap:'9 months',       scheduledAgeDays:274, windowStartDays:252, windowEndDays:304,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:28,   series:'OPV',  seriesIndex:1,    tag:null},
  {id:'MMR1',   name:'MMR-1',           iap:'9 months',       scheduledAgeDays:274, windowStartDays:252, windowEndDays:304,  catchupMaxAgeDays:null, minIntervalFromPrevDays:null, series:'MMR',  seriesIndex:0,    tag:null},
  {id:'PCVb',   name:'PCV Booster',     iap:'12 months',      scheduledAgeDays:365, windowStartDays:335, windowEndDays:395,  catchupMaxAgeDays:1825, minIntervalFromPrevDays:56,   series:'PCV',  seriesIndex:3,    tag:null},
  {id:'HepA1',  name:'HepA-1',          iap:'12 months',      scheduledAgeDays:365, windowStartDays:335, windowEndDays:395,  catchupMaxAgeDays:null, minIntervalFromPrevDays:null, series:'HepA', seriesIndex:0,    tag:null},
  {id:'MMR2',   name:'MMR-2',           iap:'15 months',      scheduledAgeDays:456, windowStartDays:425, windowEndDays:487,  catchupMaxAgeDays:null, minIntervalFromPrevDays:84,   series:'MMR',  seriesIndex:1,    tag:null},
  {id:'Var1',   name:'Varicella',       iap:'15 months',      scheduledAgeDays:456, windowStartDays:425, windowEndDays:487,  catchupMaxAgeDays:null, minIntervalFromPrevDays:null, series:null,   seriesIndex:null, tag:null},
  {id:'DTwPB1', name:'DTwP Booster 1',  iap:'16–18 months',   scheduledAgeDays:510, windowStartDays:480, windowEndDays:548,  catchupMaxAgeDays:2190, minIntervalFromPrevDays:180,  series:'DTwP', seriesIndex:3,    tag:null},
  {id:'IPVB',   name:'IPV Booster',     iap:'16–18 months',   scheduledAgeDays:510, windowStartDays:480, windowEndDays:548,  catchupMaxAgeDays:2190, minIntervalFromPrevDays:180,  series:'IPV',  seriesIndex:3,    tag:null},
  {id:'HibB',   name:'Hib Booster',     iap:'16–18 months',   scheduledAgeDays:510, windowStartDays:480, windowEndDays:548,  catchupMaxAgeDays:2190, minIntervalFromPrevDays:180,  series:'Hib',  seriesIndex:3,    tag:null},
  {id:'HepA2',  name:'HepA-2',          iap:'18 months',      scheduledAgeDays:548, windowStartDays:518, windowEndDays:578,  catchupMaxAgeDays:null, minIntervalFromPrevDays:180,  series:'HepA', seriesIndex:1,    tag:null},
  {id:'Typhoid',name:'Typhoid',         iap:'2 years',        scheduledAgeDays:730, windowStartDays:700, windowEndDays:760,  catchupMaxAgeDays:null, minIntervalFromPrevDays:null, series:null,   seriesIndex:null, tag:null},
  {id:'DTwPB2', name:'DTwP Booster 2',  iap:'5 years',        scheduledAgeDays:1825,windowStartDays:1750,windowEndDays:1900, catchupMaxAgeDays:2555, minIntervalFromPrevDays:null, series:'DTwP', seriesIndex:4,    tag:null},
  {id:'Tdap',   name:'Tdap',            iap:'10 years',       scheduledAgeDays:3650,windowStartDays:3560,windowEndDays:3740, catchupMaxAgeDays:null, minIntervalFromPrevDays:null, series:null,   seriesIndex:null, tag:null},
  {id:'HPV1',   name:'HPV-1',           iap:'9 years',        scheduledAgeDays:3285,windowStartDays:3100,windowEndDays:6480, catchupMaxAgeDays:6570, minIntervalFromPrevDays:null, series:'HPV',  seriesIndex:0,    tag:'hpv'},
  {id:'HPV2',   name:'HPV-2',           iap:'9 yrs + 2 mo',   scheduledAgeDays:3345,windowStartDays:3315,windowEndDays:6510, catchupMaxAgeDays:6570, minIntervalFromPrevDays:60,   series:'HPV',  seriesIndex:1,    tag:'hpv'},
  {id:'HPV3',   name:'HPV-3',           iap:'9 yrs + 6 mo',   scheduledAgeDays:3465,windowStartDays:3435,windowEndDays:6540, catchupMaxAgeDays:6570, minIntervalFromPrevDays:150,  series:'HPV',  seriesIndex:2,    tag:'hpv'},
  ...Array.from({length:17},(_,i)=>{
    const y=i+2;
    const sdCalc=Math.round(365*y+182);
    const PROGRAMME_END=6570;
    const sd=Math.min(sdCalc, PROGRAMME_END);
    const ws=Math.min(sd-45, PROGRAMME_END-45);
    const we=Math.min(sd+90, PROGRAMME_END);
    return {id:`IFluY${y}`,name:`Influenza Yr-${y}`,iap:`Year ${y} annual`,
      scheduledAgeDays:sd,windowStartDays:ws,windowEndDays:we,
      catchupMaxAgeDays:6570,minIntervalFromPrevDays:300,series:'IFlu',seriesIndex:y,tag:'influenza'} as VaccineNode;
  }),
] as VaccineNode[];

export const GROUPS: VaccineGroup[] = [
  {l:'Birth',ids:['BCG','OPV0','HepB1']},
  {l:'6 weeks',ids:['DTwP1','IPV1','Hib1','HepB2','RV1','PCV1']},
  {l:'10 weeks',ids:['DTwP2','IPV2','Hib2','RV2','PCV2']},
  {l:'14 weeks',ids:['DTwP3','IPV3','Hib3','RV3','PCV3']},
  {l:'6 months — Influenza primer dose 1',ids:['OPV1','HepB3','IFluY1D1']},
  {l:'7 months — Influenza primer dose 2',ids:['IFluY1D2']},
  {l:'9 months',ids:['OPV2','MMR1']},
  {l:'12 months',ids:['PCVb','HepA1']},
  {l:'15 months',ids:['MMR2','Var1']},
  {l:'16–18 months',ids:['DTwPB1','IPVB','HibB']},
  {l:'18 months + Annual Influenza Year 2',ids:['HepA2','IFluY2']},
  {l:'2 years + Annual Influenza Year 3',ids:['Typhoid','IFluY3']},
  {l:'Annual Influenza Years 4–6',ids:['IFluY4','IFluY5','IFluY6']},
  {l:'HPV vaccination series — from 9 years',ids:['HPV1','HPV2','HPV3']},
  {l:'5 years + Annual Influenza Year 7',ids:['DTwPB2','IFluY7']},
  {l:'Annual Influenza Years 8–10',ids:['IFluY8','IFluY9','IFluY10']},
  {l:'10 years + Annual Influenza Year 11',ids:['Tdap','IFluY11']},
  {l:'Annual Influenza Years 12–18',ids:['IFluY12','IFluY13','IFluY14','IFluY15','IFluY16','IFluY17','IFluY18']},
];
