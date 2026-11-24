import sources from './art-sources.json';
export type ArtId=keyof typeof sources;
export function art(id:ArtId,variant:'small'|'large'='small'){return '/art/v1/'+id+'-r'+sources[id].revision+'-'+variant+'.webp'}
export function alt(id:ArtId){return sources[id].alt}
export const specimens=[
 {id:'AB-BOT-VE-001',name:'Veneria rose',planet:'Venus',meaning:'Affection, beauty and pleasure',district:'heart-orchard'},
 {id:'AB-BOT-PL-001',name:'Plutaria black hellebore',planet:'Pluto',meaning:'Depth and transformation',district:'wild-grove'},
 {id:'AB-BOT-LU-001',name:'Lunaria silver lily',planet:'Moon',meaning:'Emotion and vulnerability',district:'moon-pool'},
 {id:'AB-BOT-ME-001',name:'Mercuria lavender',planet:'Mercury',meaning:'Communication and curiosity',district:'thorn-maze'}
] as const;
export const districts=[
 {id:'heart-orchard',name:'Heart Orchard',subject:'Affection',feature:'The Rosewater Fountain',aspect:'Venus trine Moon',art:'AB-DST-HO-001',point:[0.26375,0.235],summary:'Roses surround the Rosewater Fountain, with silver lilies nearby. Their complementary growth evokes affection, beauty and emotional care in this illustrative garden.',note:'A little room for tenderness can make a garden feel wonderfully alive.',specimens:['AB-BOT-VE-001','AB-BOT-LU-001']},
 {id:'wild-grove',name:'Wild Grove',subject:'Magnetism',feature:'The Evernight Rose',aspect:'Venus conjunct Pluto',art:'AB-DST-WG-001',point:[0.78,0.25],summary:'Crimson roses and black hellebores share a root system. In this symbolic reading, Venus and Pluto bring themes of attraction and transformation.',note:"Good heavens. Those roots go rather deep, don't they?",specimens:['AB-BOT-VE-001','AB-BOT-PL-001']},
 {id:'moon-pool',name:'Moon Pool',subject:'Emotional depth',feature:'The Dreamwater Lilies',aspect:'Moon trine Neptune',art:'AB-DST-MP-001',point:[0.25,0.655],summary:'Silver lilies rest on reflective water. The Moon and Neptune suggest emotional sensitivity and imagination in this example of complementary growth.',note:'Watch the water for a moment. There is room here for imagination.',specimens:['AB-BOT-LU-001']},
 {id:'thorn-maze',name:'Thorn Maze',subject:'Friction',feature:'The Tangled Passage',aspect:'Mars square Mercury',art:'AB-DST-TM-001',point:[0.78,0.64],summary:'Thorn hedges and lavender meet along the passage. Their competing growth evokes tension between action and communication, a theme for reflection rather than a prediction.',note:'A winding path invites a little patience.',specimens:['AB-BOT-ME-001']}
] as const;
