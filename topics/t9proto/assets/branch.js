/* Branch points and alternate endings (shared by VN, path, tabletop, feed, map).
   p: after act a (1-based), after line i (0-based). Option go: 'c' = canon path continues; 'E:key' = jump to that ending; 'x' = extra lines, then canon. */
const BR=[
{points:[
 {a:2,i:9,q:'Kaito holds out his hand. What does Hoshiguma do?',o:[
  {t:'Refuse: “I chose this life.”',go:'c',x:['She held her shield a little tighter.']},
  {t:'Stay quiet and listen to him',go:'c',x:['For a moment, the old life felt warm and easy.']},
  {t:'Take his hand and go back',go:'E:crew'}]},
 {a:3,i:1,q:'Three men move toward the children. What should Hoshiguma do?',o:[
  {t:'Stand between them and the children',go:'c',x:[]},
  {t:'Run outside to call the Guard',go:'E:empty'},
  {t:'Attack Kaito first',go:'c',x:['She took one step toward Kaito, then saw the children shaking.','Fighting would not protect them. Standing still would.']}]},
 {a:4,i:3,q:'Ch’en says she could have gone with Kaito. What does Hoshiguma say?',o:[
  {t:'Admit she thought about it',go:'c',x:[]},
  {t:'Say she never thought about it',go:'E:lonely'}]}],
 endings:{
  true:['The Shield That Stayed','True ending','She lost her old crew, but she gained a captain who trusted her, and children who drew her as a hero. Strength, she learned, is not making people afraid. It is staying.'],
  crew:['Back to Higashi','Alternate ending','Hoshiguma took Kaito’s hand. That night the warehouse was quiet, and two children ran into the rain alone. Years later, she still remembered the small cough behind the boxes, and wondered who she might have become if she had stayed.'],
  empty:['The Empty Warehouse','Alternate ending','By the time Hoshiguma came back with help, the warehouse was empty. The men were gone, and so were the children. She searched the harbour until morning. Calling for help is not wrong, but sometimes the brave choice is to stand where you are.'],
  lonely:['A Shield Without a Name','Alternate ending','Ch’en nodded and did not ask again. Hoshiguma kept her job and her secret, but she also kept her distance. Every night she guarded the city alone, because nobody knew who she really was.']}},
{points:[
 {a:2,i:3,q:'Ruth will not open the door. What does Sam do?',o:[
  {t:'Answer kindly and wait',go:'c',x:['Sam did not argue. He waited by the door.']},
  {t:'Say nothing and turn away',go:'c',x:[]},
  {t:'Force the door open',go:'E:locked'}]},
 {a:3,i:3,q:'The BTs are coming. What should Sam do?',o:[
  {t:'Stay and connect the tower',go:'c',x:[]},
  {t:'Run back to the mountain',go:'E:alone'}]},
 {a:4,i:3,q:'Ruth asks why he risked his life. What does Sam say?',o:[
  {t:'“Not everyone is gone.”',go:'c',x:[]},
  {t:'Just ask her to sign for the cargo',go:'E:signed'}]}],
 endings:{
  true:['The Last Delivery','True ending','Ruth joined the network, and Sam walked home with a lighter back. Behind him, other porters followed his footprints. Connection is slow and heavy work, but someone has to go first.'],
  locked:['The Locked Door','Alternate ending','Sam pushed hard on the door. Inside, Ruth screamed and turned off the speaker. The door never opened again. Sam left the medicine outside and learned that you cannot force someone to trust you.'],
  alone:['Safe but Alone','Alternate ending','Sam reached the mountain safely. When the storm ended, Ruth’s shelter was dark, and the speaker was silent. He was safe, but the road behind him had no footprints but his own.'],
  signed:['Just a Signature','Alternate ending','Ruth signed, and the shelter joined the network. Sam got his delivery points, but she never spoke to him again. The cable was connected; the people were not.']}},
{points:[
 {a:1,i:3,q:'Laufen asks why he kept fighting. What does Denken do?',o:[
  {t:'Tell her the truth about his past',go:'c',x:[]},
  {t:'Laugh and change the subject',go:'E:untold'}]},
 {a:2,i:2,q:'Every winter his fingers cracked. What did young Denken do?',o:[
  {t:'Keep practising by candlelight',go:'c',x:['He wrapped his hands in cloth and lit another candle.']},
  {t:'Give up magic and stay on the farm',go:'E:farmer'}]},
 {a:4,i:0,q:'Remember the exam: his magic was gone and the enemy raised his staff. What did Denken do?',o:[
  {t:'Raise his fists and keep fighting',go:'c',x:[]},
  {t:'Kneel and give up the exam',go:'E:nextyear'}]}],
 endings:{
  true:['The Old Mage Who Would Not Kneel','True ending','Denken walked north, closer than last year and further from giving up. Laufen opened her spellbook again. A promise, kept for a very long time, is a kind of magic too.'],
  untold:['The Untold Story','Alternate ending','Laufen shrugged and finished her soup. She never asked again, and her spellbook stayed closed. Some stories help other people, but only if we are brave enough to tell them.'],
  farmer:['The Farmer','Alternate ending','Young Denken closed the book and went back to the goats. He had a quiet life, but every winter he looked at the candle and wondered what kind of mage he could have been.'],
  nextyear:['Again Next Year','Alternate ending','Denken knelt, and the exam ended for him. But the next spring, an old man with sore hands signed up again. Failing once is not the end. Giving up forever is.']}}];
const BRP=(s,a)=>BR[s].points.find(p=>p.a===a);
/* endings collected across all prototypes */
const ENDS={get(){try{return JSON.parse(localStorage.getItem('t9_ends')||'{}')}catch(e){return {}}},add(s,k){const e=ENDS.get();e[s+':'+k]=1;try{localStorage.setItem('t9_ends',JSON.stringify(e))}catch(x){}},has(s,k){return !!ENDS.get()[s+':'+k]}};
function endingCard(s,k){const e=BR[s].endings[k];ENDS.add(s,k);const all=Object.keys(BR[s].endings);
 return `<div class="kick">${e[1]}</div><h2>${esc(e[0])}</h2><p class="nar">${esc(e[2])}</p><p><b>Endings found: ${all.filter(x=>ENDS.has(s,x)).length} / ${all.length}</b><br>${all.map(x=>`<span class="pill" style="${ENDS.has(s,x)?'':'opacity:.35'}">${ENDS.has(s,x)?esc(BR[s].endings[x][0]):'???'}</span>`).join('')}</p>`}
