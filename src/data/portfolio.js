export const profile = {
  portrait:'/hadi.webp', fullName:'Muhammad Hadi', name:'Hadi', title:'Creative Developer', location:'Pakistan',
  education:'Software Engineering · FAST-NUCES', availability:'',
  intro:'I build software, games and interactive experiences.',
  bio:'I’m Hadi, a software engineering student in Pakistan. I like taking things apart to see how they work. Lately that means tracing the route through a graph, then finding a way to let someone else play with it.',
  email:'mhadra007@gmail.com', github:'https://github.com/iemprobably-hadi', linkedin:'https://www.linkedin.com/in/muhammad-hadi-699933371', resume:'', socials:[{name:'Instagram',url:'https://www.instagram.com/iemprobably.hadi/'},{name:'WhatsApp',url:'https://wa.me/923166459404'}],
  // Experience entries have a title and a description.
  experience:[],
  // Project fields: name, category, year, description, tech (array), screenshot,
  // challenge, details, repo, demo. Use local screenshot paths under public/.
  projects:[],
  skills:[
    ['C++','I use C++ to see how data moves through memory, one pointer at a time.'],
    ['Data structures','Trees, heaps and hash tables give me different ways to organize the same data.'],
    ['Algorithms','I like tracing a solution by hand, then making every step visible in code.'],
    ['Web development','I experiment with layouts, lighting and the way an interface responds to touch.'],
    ['Game development','I’m interested in the small timing changes that make a jump feel right.'],
    ['Roblox Studio','I’m exploring how to build interactive worlds in Roblox Studio.'],
    ['Creative coding','I use geometry and springs to make objects feel soft enough to squeeze.'],
    ['Software engineering','I like breaking problems into small parts that I can test independently.']
  ],
  contact:'Let’s build something.',
  signoff:'Thanks for taking the time to play.',
  seo:{title:'Hadi — Creative Developer',description:'Hadi’s interactive portfolio. Explore software, games and creative coding experiments from a software engineering student in Pakistan.',image:'/social.svg',url:''}
}
export const featured=[
 {name:'Pixel Press',kind:'pixel',category:'Image optimization',tech:['Canvas','WebP','PNG','JPEG'],description:'Resize a screenshot or compress a photo for the web. See the exact file size before you download.',challenge:'Large photos slow down a page. Repeated uploads also take time.',details:'The browser resamples the original at the chosen width. PNG and WebP preserve transparency. JPEG uses a white background.'},
 {name:'JSON Lens',kind:'lens',category:'API development',tech:['JSON','JavaScript'],description:'Inspect an API response, follow a path into nested data and save the part you actually need.',challenge:'A small field can be buried in thousands of lines of JSON.',details:'Use a JSON Pointer such as /items/0 to isolate one value. Export the result with indentation or minify it. Numbers use JavaScript precision.'},
 {name:'Table Shift',kind:'table',category:'Data conversion',tech:['CSV','TSV','JSON'],description:'Turn a spreadsheet export into structured data. Check the columns, then download JSON or newline-delimited JSON.',challenge:'Quoted commas and multiline fields can shift every column in a simple split.',details:'The parser tracks escaped quotes and embedded line breaks, checks row widths and column names, and keeps IDs and leading zeros as text.'}
]
export const experiments=[
  {name:'Study Plan',kind:'study',category:'Study planning',tech:['Scheduling','JavaScript'],description:'Fit revision around exam dates. Enter the time you need for each subject and see what to study today, plus any hours that won’t fit.',challenge:'A free hour after an exam can’t help you prepare for it.',details:'I schedule the earliest deadline first, with half-hour precision. Each day has a fixed capacity. Any hours that miss a deadline are flagged separately.'},
  {name:'Split Bill',kind:'bill',category:'Shared expenses',tech:['Integer arithmetic','JavaScript'],description:'Shared lunch, fuel or a group trip? Enter what everyone paid and get a short list of transfers to settle up.',challenge:'A total may not divide evenly, and people can pay different amounts.',details:'The calculator works in whole rupees. It assigns leftover rupees in list order and matches each person who owes money with someone who overpaid.'},
  {name:'Pathfinder',kind:'graph',category:'Algorithms',tech:['Dijkstra','SVG'],description:'Can you make a longer route cost less? Change a weight and watch the shortest path move.',challenge:'Show the difference between reaching a node and knowing its cheapest cost.',details:'Each step settles the cheapest remaining node and updates its neighbors. Parent links reconstruct the final route.'},
  {name:'Pulse Jump',kind:'jump',category:'Game physics',tech:['Canvas','JavaScript'],description:'Time a single jump through a shifting course of portals, pads and crystal spikes.',challenge:'Keep jump timing consistent across displays.',details:'A fixed physics step updates gravity, checks collisions and gradually increases the pace. The screen draws independently.'},
  {name:'Jelly Lab',kind:'lab',category:'Creative coding',tech:['GLSL','Springs'],description:'Pull the sculpture and change how it catches light, falls and springs back.',challenge:'Make a soft material feel responsive without a full fluid simulation.',details:'A damped spring drives a local deformation in a signed distance field. Change the damping and try the same pull again.'}
]
export const roles=[
  ['Creative Developer','Developer','I build software, games and interactive experiences.','#c6baff','#2b1554','#7232ec'],
  ['Software Developer','Builder','I turn small, testable pieces of code into working tools.','#a4d4ff','#102952','#154af1'],
  ['Game Developer','Player','I play with gravity, timing and the feel of a jump.','#88e9cb','#073f37','#009e7c'],
  ['Problem Solver','Solver','I trace paths and take problems apart, one step at a time.','#ffc087','#502311','#ff6410'],
  ['Creative Coder','Creator','I use math to give light, color and motion a shape.','#ffbedc','#551633','#ee216d']
]
roles[0][0]=profile.title
roles[0][2]=profile.intro
