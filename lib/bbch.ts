export interface BBCHPhase {
  code: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const BBCH_PHASES: BBCHPhase[] = [
  { code: '00', name: 'Dormancija', description: 'Zimski mir, pupovi zatvoreni', icon: 'snow', color: '#78909C' },
  { code: '07', name: 'Bubrenje pupova', description: 'Pupovi počinju bubriti', icon: 'water', color: '#8D6E63' },
  { code: '11', name: 'Prvi listovi', description: 'Početak vegetacije, mladi listovi', icon: 'leaf', color: '#66BB6A' },
  { code: '15', name: 'Razvoj izdanaka', description: 'Novi izdanci 5+ cm', icon: 'trending-up', color: '#4CAF50' },
  { code: '51', name: 'Cvjetni pupovi', description: 'Grozdovi cvjetnih pupova na mladicama', icon: 'flower', color: '#AED581' },
  { code: '55', name: 'Pupovi nabrekli', description: 'Latice vidljive ali zatvorene', icon: 'flower', color: '#DCE775' },
  { code: '61', name: 'Početak cvatnje', description: '10% cvjetova otvoreno', icon: 'sunny', color: '#FFF176' },
  { code: '65', name: 'Puna cvatnja', description: '50% cvjetova otvoreno, oprašivanje', icon: 'sunny', color: '#FFD54F' },
  { code: '69', name: 'Kraj cvatnje', description: 'Većina latica opala', icon: 'flower', color: '#FFB74D' },
  { code: '71', name: 'Zametanje plodova', description: 'Mali plodovi vidljivi', icon: 'ellipse', color: '#81C784' },
  { code: '75', name: 'Otvrdnjavanje koštice', description: 'Koštica se stvrdnjava, plod raste', icon: 'ellipse', color: '#4DB6AC' },
  { code: '79', name: 'Plod pune veličine', description: 'Plod ~90% konačne veličine', icon: 'ellipse', color: '#26A69A' },
  { code: '81', name: 'Veraison', description: 'Plodovi počinju mijenjati boju', icon: 'color-palette', color: '#7E57C2' },
  { code: '85', name: 'Dozrijevanje', description: '50% plodova promijenilo boju', icon: 'color-fill', color: '#5C6BC0' },
  { code: '89', name: 'Puna zrelost', description: 'Plodovi potpuno obojeni, berba', icon: 'checkmark-circle', color: '#311B92' },
  { code: '92', name: 'Prezrelost', description: 'Plodovi prezreli, opadaju', icon: 'arrow-down', color: '#4E342E' },
];

export function getBBCHPhase(code: string): BBCHPhase | undefined {
  return BBCH_PHASES.find((p) => p.code === code);
}

export function getBBCHColor(code: string): string {
  return getBBCHPhase(code)?.color ?? '#9E9E9E';
}

export function getWorkRecommendation(code: string): string | null {
  const recommendations: Record<string, string> = {
    '00': 'Zimska rezidba — oblikovna i rodna rezidba dok je stablo u mirovanju',
    '07': 'Preventivno bakreno prskanje prije vegetacije',
    '11': 'Mineralna gnojidba (NPK) za početak vegetacije',
    '51': 'Postavljanje McPhail lovki za praćenje maslinina moljca',
    '55': 'NE PRSKATI — blizu cvatnje, zaštita oprašivača',
    '61': 'NE PRSKATI — cvatnja u tijeku, zaštita oprašivača',
    '65': 'NE PRSKATI — puna cvatnja, oprašivanje u tijeku',
    '69': 'Folijarna gnojidba borom nakon cvatnje za bolji zametanje',
    '71': 'Provjera lovki — kritično razdoblje za maslininu muhu',
    '75': 'Ljetna rezidba vodopija, folijarna gnojidba',
    '79': 'Pojačano praćenje maslinina moljca, moguće tretiranje',
    '81': 'Priprema za berbu — provjera indeksa zrelosti',
    '85': 'Berba za zeleno ulje (viši polifenoli)',
    '89': 'Optimalan datum berbe za ekstra djevičansko ulje',
    '92': 'Hitna berba — kvaliteta ulja opada',
  };
  return recommendations[code] ?? null;
}
