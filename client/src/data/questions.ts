export type Choice = { letter: string; text: string; why: string };
export type Item = { id: number; skill: string; passage: string; prompt: string; correct: string; choices: Choice[]; note: string; explanationSteps: string[]; difficulty: "easy" | "medium" | "hard"; passageTopic: string; passageSummary: string; reviewHighlight: string; reviewHighlightLabel: string };

type Scenario = { topic: string; opening: string; finding: string; takeaway: string; detail: string; counter: string; word: string; meaning: string; wordSentence: string; distractors: [string,string,string] };
const scenarios: Scenario[] = [
 {topic:'street trees',opening:'A city team compared shade along several residential blocks before and after new trees were planted.',finding:'Blocks with mature trees cooled more in the afternoon, but the effect varied with pavement and building height.',takeaway:'Local street design can shape how much cooling new trees provide.',detail:'one block received a row of maples',counter:'tree planting has no effect on urban heat',word:'moderated',meaning:'made less intense',wordSentence:'The presence of buildings moderated the temperature change; shaded blocks warmed less intensely than exposed ones.',distractors:['increased','measured','ignored']},
 {topic:'museum murals',opening:'Conservators documented the pigments in a faded wall painting before restoration began.',finding:'Some colors were intentionally thin, and preserving those contrasts kept the painter’s original emphasis.',takeaway:'A faithful restoration can retain uneven color when that variation was part of the design.',detail:'the mural contains a narrow blue border',counter:'restoration should make every old painting uniformly bright',word:'retained',meaning:'kept',wordSentence:'Although the restoration removed old varnish, it retained subtle differences between pigments, keeping them visible.',distractors:['removed','borrowed','predicted']},
 {topic:'river channels',opening:'A geographer compared historical maps with sediment samples collected after seasonal floods.',finding:'Several channels shifted, while others remained stable across multiple sampling periods.',takeaway:'Old maps can help identify change when they are compared with current measurements.',detail:'the oldest map was printed in 1912',counter:'all river channels remain fixed over time',word:'baseline',meaning:'a point of comparison',wordSentence:'Researchers used the oldest map as a baseline, comparing later maps against it.',distractors:['obstacle','forecast','boundary']},
 {topic:'sea turtle hatchlings',opening:'Biologists observed hatchlings near a coastal town where new lighting had been installed.',finding:'After lights were shielded, fewer hatchlings moved toward the road and more reached the shoreline.',takeaway:'Reducing artificial light can help hatchlings orient toward the sea.',detail:'the study included three nesting beaches',counter:'turtles navigate only by following other hatchlings',word:'oriented',meaning:'directed themselves',wordSentence:'Most hatchlings oriented toward the brighter shoreline, choosing it over nearby roadlights.',distractors:['hid','rested','changed']},
 {topic:'open science',opening:'A laboratory made its data and analysis steps public after publishing a study on plant growth.',finding:'Other teams reproduced the main pattern, although they disagreed about how broadly it applied.',takeaway:'Sharing research materials can help others check results without guaranteeing universal agreement.',detail:'the first experiment used twelve seed varieties',counter:'public data makes every scientific finding certain',word:'replicated',meaning:'repeated with similar results',wordSentence:'A second laboratory replicated the result by repeating the procedure and observing a similar pattern.',distractors:['concealed','criticized','simplified']},
 {topic:'birdsong',opening:'Acoustic ecologists recorded dawn sounds at forest edges and in the forest interior.',finding:'Some species sang earlier near roads, where traffic noise became louder later in the morning.',takeaway:'Birds may adjust their singing schedules in response to local sound conditions.',detail:'recordings were made in early spring',counter:'all birds sing at exactly the same hour',word:'adjusted',meaning:'changed to fit a condition',wordSentence:'Some birds adjusted their songs, shifting their usual singing time until traffic noise subsided.',distractors:['forgot','announced','measured']},
 {topic:'library lending',opening:'A public library began lending household tools from a small collection near its help desk.',finding:'Many borrowers used the tools for one-time repairs, and the library added more of the most requested items.',takeaway:'A tool-lending collection can meet occasional needs without requiring each borrower to purchase equipment.',detail:'the collection began with twenty tools',counter:'borrowers prefer buying every tool they use',word:'occasional',meaning:'happening from time to time',wordSentence:'The tool library met occasional needs: some borrowers repaired one item and did not need the tool again.',distractors:['expensive','dangerous','daily']},
 {topic:'urban wetlands',opening:'A city restored a wetland beside a drainage channel and monitored water after heavy rain.',finding:'The wetland held water briefly and reduced peak flow downstream during several storms.',takeaway:'Restored wetlands can help manage runoff, though the observations cover only the monitored storms.',detail:'the wetland sits beside a walking path',counter:'wetlands eliminate every flood risk',word:'attenuated',meaning:'reduced in strength',wordSentence:'The wetland attenuated the peak flow, making the surge downstream less intense.',distractors:['recorded','caused','repeated']},
 {topic:'plant roots',opening:'Researchers grew seedlings in soil columns with different patterns of moisture.',finding:'Roots branched more densely near moist patches, even when the overall amount of water was unchanged.',takeaway:'The location of a resource can influence root growth, not just its total quantity.',detail:'the seedlings were measured every two days',counter:'plants grow roots only toward direct sunlight',word:'distribution',meaning:'the way something is spread out',wordSentence:'The distribution of water was uneven: some soil patches contained much more moisture than others.',distractors:['color','age','weight']},
 {topic:'translation',opening:'A translator compared two editions of a novel written in a language with several forms of address.',finding:'One edition preserved the shifts between formal and familiar speech; the other used a single register throughout.',takeaway:'Translation choices can affect how readers perceive relationships between characters.',detail:'the novel was published in 1936',counter:'word-for-word translation always preserves tone',word:'register',meaning:'a level or style of language',wordSentence:'The translator preserved each speaker’s register, keeping formal speech distinct from familiar speech.',distractors:['audience','chapter','setting']},
 {topic:'solar materials',opening:'Materials scientists tested a thin coating designed to reflect some sunlight from rooftops.',finding:'The coated samples stayed cooler in direct sun, but their performance decreased when dust accumulated.',takeaway:'Reflective coatings may reduce surface heating, while upkeep can influence their effectiveness.',detail:'the samples were cut into squares',counter:'roof coatings work equally well in every condition',word:'diminished',meaning:'became smaller or weaker',wordSentence:'Dust diminished the coating’s effect, leaving the roof only slightly cooler.',distractors:['appeared','expanded','remained']},
 {topic:'community gardens',opening:'A neighborhood survey compared social connections before and after a shared garden opened.',finding:'Participants reported learning more neighbors’ names, while nearby nonparticipants reported little change.',takeaway:'The garden was associated with stronger connections among people who took part.',detail:'the garden has eight raised beds',counter:'community gardens make every resident friends',word:'associated',meaning:'connected in the observed data',wordSentence:'The survey associated garden participation with more neighborly connections, though it could not show what caused them.',distractors:['unrelated','prohibited','identical']},
 {topic:'museum labels',opening:'A museum tested two versions of a label beside a display of ancient ceramics.',finding:'Visitors using the shorter label recalled more about the objects, while visitors using the longer label recalled more historical context.',takeaway:'Label length may create a trade-off between object details and broader context.',detail:'the display includes four ceramic bowls',counter:'short labels are always best for museum visitors',word:'trade-off',meaning:'a balance involving competing benefits',wordSentence:'The label choices involved a trade-off: the shorter version improved object recall, while the longer version supplied more context.',distractors:['agreement','repetition','decoration']},
 {topic:'coral reefs',opening:'Marine biologists tracked coral color and water temperature during a seasonal heat wave.',finding:'Several coral colonies paled as the water warmed, but colonies in shaded coves changed less.',takeaway:'Local conditions may influence how strongly corals respond to warmer water.',detail:'the reef lies near a small island',counter:'shade prevents every coral from changing color',word:'resilient',meaning:'able to withstand difficulty',wordSentence:'Colonies in the sheltered cove appeared resilient; unlike others, they showed little change as water warmed.',distractors:['distant','colorful','fragile']},
 {topic:'historic maps',opening:'Archivists digitized a collection of hand-drawn maps showing a town’s former waterfront.',finding:'Overlaying the maps with current streets revealed that several warehouses once stood where a park now sits.',takeaway:'Comparing historical and current maps can reveal how land use has changed.',detail:'the maps use two shades of ink',counter:'the waterfront has never changed',word:'overlaying',meaning:'placing one layer over another for comparison',wordSentence:'By overlaying old and current maps—placing one atop the other—the archivists could compare the town’s outlines.',distractors:['folding','erasing','translating']},
 {topic:'music practice',opening:'A study followed student musicians who alternated short practice sessions with brief breaks.',finding:'They remembered a new passage better the next day than students who practiced for one uninterrupted block.',takeaway:'Spaced practice may support later recall more effectively than one long session in this study.',detail:'the passage was played on a keyboard',counter:'breaks make every student a better musician',word:'intermittent',meaning:'occurring with pauses between',wordSentence:'The intermittent practice schedule included pauses between short sessions rather than one continuous block.',distractors:['continuous','unfamiliar','immediate']},
 {topic:'volcanic ash',opening:'Geologists compared ash layers from two eruptions that occurred centuries apart.',finding:'The finer ash traveled farther in wind simulations, although the larger eruption produced more total material.',takeaway:'Particle size can affect how far ash travels, independent of the eruption’s total output.',detail:'the older layer contains feldspar',counter:'the largest eruption always sends ash the farthest',word:'dispersed',meaning:'spread over a wide area',wordSentence:'Wind dispersed the fine ash, carrying it far from the eruption and spreading it over a wide area.',distractors:['hardened','collected','heated']},
 {topic:'public transit',opening:'A transit agency extended evening service on a route used by hospital workers.',finding:'Ridership increased during the added hours, while midday counts remained close to their earlier levels.',takeaway:'The extension appears to have attracted riders during the new service window.',detail:'the route crosses three districts',counter:'the extension increased travel at every hour',word:'extension',meaning:'an addition that makes something longer',wordSentence:'The agency’s extension of evening service added late trips, making the route available for a longer period.',distractors:['cancellation','fare','detour']},
 {topic:'archival letters',opening:'A historian examined letters written by workers at a remote observatory.',finding:'The letters described routine repairs and shared meals more often than the dramatic discoveries later celebrated in newspapers.',takeaway:'Everyday correspondence can show aspects of scientific work that public accounts leave out.',detail:'the letters were kept in a wooden chest',counter:'newspapers reported every part of observatory life',word:'routine',meaning:'regular and ordinary',wordSentence:'The letters described routine repairs, the ordinary tasks workers completed regularly.',distractors:['rare','secret','dangerous']},
 {topic:'butterfly migration',opening:'Researchers tagged butterflies at two sites along a migration corridor.',finding:'Tags from one site were recovered farther south more often, but the study tracked only a small share of the population.',takeaway:'The results suggest a difference between the sites, but limited tracking constrains the conclusion.',detail:'the tags were bright orange',counter:'all butterflies from the northern site migrate farther',word:'constrains',meaning:'limits',wordSentence:'A small sample constrains the conclusion: it limits how broadly researchers can apply the results.',distractors:['proves','celebrates','reverses']},
 {topic:'language learning',opening:'Students learned new vocabulary through either isolated lists or short passages with context clues.',finding:'Both groups recognized the words immediately, but the passage group used them more accurately a week later.',takeaway:'Context-rich practice may help learners use vocabulary later, beyond immediate recognition.',detail:'the class met twice per week',counter:'memorizing a list is useless for every learner',word:'accurately',meaning:'correctly and precisely',wordSentence:'The students used the vocabulary accurately, selecting the correct word to express each idea.',distractors:['quickly','quietly','repeatedly']},
 {topic:'coastal erosion',opening:'Engineers monitored a beach with a new line of low-profile sand fences.',finding:'Sand collected behind the fences after windy days, though the shoreline still shifted during storms.',takeaway:'Fences can trap windblown sand without preventing all storm-driven shoreline change.',detail:'the fences were made from recycled wood',counter:'sand fences stop every form of erosion',word:'accumulated',meaning:'gathered over time',wordSentence:'Sand accumulated behind the fences, building up gradually after each windy day.',distractors:['disappeared','moved inland','became lighter']},
 {topic:'insect pollination',opening:'Botanists observed visits to greenhouse flowers with different petal patterns.',finding:'Bees visited patterned flowers more often, but seed production was similar across the groups.',takeaway:'The pattern affected visitation in this setup but did not clearly change seed production.',detail:'the greenhouse used blue pots',counter:'more visits always produce more seeds',word:'comparable',meaning:'similar enough to be compared',wordSentence:'The two groups’ seed totals were comparable: neither differed greatly from the other.',distractors:['invisible','unrelated','increasing']},
 {topic:'paper conservation',opening:'A conservation team tested two storage methods for fragile paper documents.',finding:'Cool, stable conditions slowed discoloration more consistently than brief exposure to colder temperatures.',takeaway:'Maintaining steady conditions may matter more than occasional extreme cooling.',detail:'the documents were stored in labeled folders',counter:'colder is always better for paper preservation',word:'stable',meaning:'not changing much over time',wordSentence:'The cool room kept conditions stable, changing very little across the year.',distractors:['damp','temporary','expensive']},
 {topic:'star observations',opening:'Astronomers compared automated telescope images with observations made by volunteers.',finding:'Volunteers flagged unusual changes that the automated filter missed, while the filter processed far more images overall.',takeaway:'Human review and automated screening may complement one another.',detail:'the telescope is located on a mountain',counter:'volunteers can review images faster than software',word:'complement',meaning:'work well together by supplying different strengths',wordSentence:'The volunteers’ careful review complemented the automated filter, each method adding a strength the other lacked.',distractors:['replace','delay','contradict']},
 {"topic":"seed dispersal","opening":"A botanist compared the distances traveled by seeds from two grassland plants with different seed shapes.","finding":"Seeds with narrow, feathery structures traveled farther in wind tests, while heavier seeds tended to land closer to their parent plants.","takeaway":"Seed structure can influence dispersal distance, although wind conditions also affect where seeds land.","detail":"the experiments used indoor fans","counter":"all seeds from a species travel the same distance","word":"dispersal","meaning":"the process of spreading or distributing","wordSentence":"The plant's seed dispersal was uneven: some seeds traveled far from the parent plant, while others landed nearby.","distractors":["germination","preservation","classification"]},
 {"topic":"archaeological pottery","opening":"Archaeologists examined fragments of pottery recovered from several layers at a coastal settlement.","finding":"The oldest fragments contained locally sourced clay, whereas later pieces included minerals associated with a region across the sea.","takeaway":"The changing mineral composition may indicate that the settlement's trade connections expanded over time.","detail":"some fragments were less than two centimeters wide","counter":"the settlement had no contact with other regions","word":"composition","meaning":"the materials or parts that make up something","wordSentence":"The composition of the pottery changed over time, as later vessels contained minerals absent from the earliest examples.","distractors":["location","decoration","ownership"]},
 {"topic":"marine plankton","opening":"Oceanographers collected plankton samples at different depths during a month of unusually calm weather.","finding":"Some species appeared near the surface at night and at greater depths during daylight, while others showed little daily movement.","takeaway":"Daily vertical movement varies among plankton species and may be related to changing light conditions.","detail":"the research vessel carried two sampling nets","counter":"all plankton remain at the same depth throughout the day","word":"vertical","meaning":"moving or extending up and down","wordSentence":"The researchers measured vertical movement by recording how far organisms traveled between the surface and deeper water.","distractors":["seasonal","horizontal","circular"]},
 {"topic":"bicycle lanes","opening":"A transportation department compared travel patterns on two streets before and after protected bicycle lanes were installed.","finding":"Cyclist counts increased on the redesigned street, while the number of pedestrians remained nearly unchanged.","takeaway":"The new lanes were associated with increased cycling on that street, but the comparison alone does not establish why people changed routes.","detail":"one street had more shops than the other","counter":"protected lanes increase every form of street activity","word":"associated","meaning":"linked in the observations","wordSentence":"The increase in cycling was associated with the lane redesign, although the comparison did not rule out other influences.","distractors":["unrelated","prevented","measured"]},
 {"topic":"language archives","opening":"Linguists digitized recordings of local interviews made several decades apart in the same region.","finding":"Younger speakers used a wider range of borrowed terms in the newer recordings, but many older expressions remained common across age groups.","takeaway":"The recordings suggest that vocabulary changed in some ways while retaining features shared across generations.","detail":"the archive includes interviews from six towns","counter":"a language's vocabulary never changes","word":"retaining","meaning":"continuing to keep or preserve","wordSentence":"The newer recordings showed speakers retaining several older expressions even as they adopted additional terms.","distractors":["rejecting","translating","counting"]},
 {"topic":"migratory fish","opening":"Marine ecologists tracked tagged fish as they moved between a river estuary and nearby coastal waters.","finding":"Most tagged fish returned to the estuary in spring, although individuals followed different routes along the coast.","takeaway":"The estuary appears to be an important seasonal destination, but the fish do not all follow one migration route.","detail":"the tags recorded water temperature","counter":"every fish follows an identical path","word":"destination","meaning":"a place toward which someone or something is traveling","wordSentence":"The estuary was a seasonal destination for many fish, which returned there during the spring.","distractors":["barrier","starting point","measurement"]},
 {"topic":"ceramic glaze","opening":"A materials laboratory tested ceramic tiles coated with glazes containing different proportions of silica.","finding":"Tiles with moderate silica levels resisted surface wear well, while higher concentrations made some samples more brittle.","takeaway":"The tests suggest that glaze performance depends on balancing durability with resistance to cracking.","detail":"the tiles were fired in the same kiln","counter":"adding more silica always improves every property","word":"brittle","meaning":"easily broken or cracked","wordSentence":"The high-silica samples were brittle: they resisted some surface damage but cracked more readily when bent.","distractors":["flexible","transparent","porous"]},
 {"topic":"concert-hall acoustics","opening":"Acousticians compared sound recordings made in a concert hall before and after adjustable wall panels were installed.","finding":"The panels reduced echoes in the rear seats, but listeners near the stage reported little difference.","takeaway":"The panels improved sound conditions in some parts of the hall rather than affecting every seat equally.","detail":"the hall hosts performances throughout the year","counter":"the panels changed the sound identically in every seat","word":"adjustable","meaning":"capable of being changed to suit a condition","wordSentence":"The adjustable panels could be repositioned to alter how sound traveled through the hall.","distractors":["permanent","decorative","fragile"]},
 {"topic":"soil moisture","opening":"Agronomists compared crop growth in fields where irrigation was delivered in short intervals or in a single weekly application.","finding":"Shorter intervals kept moisture levels more consistent, but total crop yields were similar in the two groups during the trial.","takeaway":"Frequent irrigation stabilized soil moisture in this trial without producing a clear increase in overall yield.","detail":"the fields were planted with the same crop","counter":"more frequent irrigation always produces larger harvests","word":"consistent","meaning":"remaining similar or steady over time","wordSentence":"The short irrigation intervals kept soil moisture consistent, with fewer sharp changes between measurements.","distractors":["unpredictable","excessive","temporary"]},
 {"topic":"telescope coatings","opening":"Astronomers evaluated a protective coating designed to reduce light scatter in telescope mirrors.","finding":"The coated mirrors produced sharper images during dry nights, but humidity reduced the difference between coated and untreated mirrors.","takeaway":"The coating may improve image clarity under some conditions, while atmospheric conditions limit its effect.","detail":"the mirrors were tested at two observatories","counter":"the coating guarantees sharper images in every environment","word":"clarity","meaning":"the quality of being clear and easy to distinguish","wordSentence":"The improved clarity made faint details easier to distinguish in images taken under dry conditions.","distractors":["brightness","distance","duration"]},
 {"topic":"urban heat sensors","opening":"A research group placed temperature sensors on rooftops, in parks, and beside paved intersections across a city.","finding":"Paved locations recorded higher afternoon temperatures, while parks with tree cover showed smaller increases on the same days.","takeaway":"The measurements suggest that land cover is related to local temperature differences within the city.","detail":"the sensors recorded data every fifteen minutes","counter":"every location in a city has the same temperature","word":"measurements","meaning":"observations expressed as quantities","wordSentence":"The researchers compared measurements from each location to identify differences in afternoon temperature.","distractors":["predictions","opinions","illustrations"]}
];

function makeQuestion(skill:string,s:Scenario,i:number,id:number):Item{
 const A='A',B='B',C='C',D='D';
 let passage='',prompt='',correct='B',options:Choice[]=[],note='';
 if(skill==='Central ideas and details'){
  passage=`${s.opening} ${s.finding} ${s.takeaway}`; prompt='Which choice best states the main idea of the text?';correct=B;
  options=[{letter:A,text:s.detail,why:'This is a specific detail, not the passage’s overall point.'},{letter:B,text:s.takeaway,why:'This choice captures both the focus and the passage’s main conclusion.'},{letter:C,text:`Researchers have proved a universal rule about ${s.topic}.`,why:'The passage reports limited findings, not a universal rule.'},{letter:D,text:s.counter,why:'This overstates or reverses the evidence presented.'}];note='Name the topic, then state the point that covers the whole passage. Cross out a detail and any claim stronger than the evidence.';
 } else if(skill==='Inferences'){
  passage=`${s.opening} ${s.finding}`;prompt='Which choice is most strongly supported by the text?';correct=B;
  options=[{letter:A,text:`The findings apply equally to every case involving ${s.topic}.`,why:'The passage describes a specific observation and does not establish a universal rule.'},{letter:B,text:s.takeaway,why:'This is a cautious conclusion that follows from the reported observation.'},{letter:C,text:`The researchers selected the method because they expected this exact outcome.`,why:'The passage does not state the researchers’ motivation.'},{letter:D,text:s.counter,why:'This conflicts with or goes beyond the evidence in the text.'}];note='Make the smallest useful step beyond the stated facts. Avoid adding motives, causes, or universal claims the passage never gives.';
 } else if(skill==='Command of evidence'){
  passage=`A researcher makes this claim: “${s.takeaway}”`;prompt='Which finding would most directly support the claim?';correct=B;
  options=[{letter:A,text:`A measurement about an unrelated feature of ${s.topic}.`,why:'It does not address the claim being tested.'},{letter:B,text:s.finding,why:'This observation directly matches the claim’s subject and relationship.'},{letter:C,text:`A report that the team changed its equipment midway through the study.`,why:'A procedural fact alone does not provide evidence for the claim.'},{letter:D,text:`A result showing a different pattern in another setting.`,why:'This would challenge rather than support the stated claim.'}];note='Underline the claim’s key relationship, then choose evidence that measures that same relationship in the relevant group.';
 } else if(skill==='Words in context'){
  passage=`${s.wordSentence}`;prompt=`As used in the passage, “${s.word}” most nearly means…`;correct=A;
  options=[{letter:A,text:s.meaning,why:`The surrounding sentence gives a clue to this meaning.`},{letter:B,text:s.distractors[0],why:'This meaning does not fit the relationship described in the sentence.'},{letter:C,text:s.distractors[1],why:'The passage gives no clue that the word has this meaning here.'},{letter:D,text:s.distractors[2],why:'This choice does not match the context clue or the sentence’s logic.'}];note='Replace the word with a plain-language prediction before checking the choices. Use the clue and the sentence’s direction.';
 } else if(skill==='Text structure and purpose'){
  passage=`${s.opening} ${s.finding} ${s.takeaway}`;prompt='What is the primary purpose of the second sentence?';correct=B;
  options=[{letter:A,text:'To introduce a new topic unrelated to the opening sentence.',why:'The sentence continues the same investigation rather than changing topics.'},{letter:B,text:'To report an observation that helps qualify or develop the opening idea.',why:'It supplies the finding on which the later takeaway depends.'},{letter:C,text:'To criticize the researchers for using an outdated method.',why:'No criticism of their method appears in the passage.'},{letter:D,text:'To present a broad historical account of the field.',why:'The sentence reports a specific study finding, not a history.'}];note='Describe the sentence’s job in context: introduce, contrast, illustrate, qualify, or conclude. Do not confuse its topic with its purpose.';
 } else if(skill==='Cross-text connections'){
  passage=`Text 1: “${s.takeaway}”\n\nText 2: “The observation is useful, but one study alone cannot establish a universal rule.”`;prompt='How would the author of Text 2 most likely respond to Text 1?';correct=C;
  options=[{letter:A,text:'By repeating the claim without adding any qualification.',why:'Text 2 explicitly introduces a reservation.'},{letter:B,text:'By arguing that the two texts discuss entirely unrelated topics.',why:'Both texts concern the same subject and observation.'},{letter:C,text:'By acknowledging the observation while cautioning against an overbroad conclusion.',why:'Text 2 accepts the relevance of the observation but limits what can be inferred.'},{letter:D,text:'By claiming the observation proves the opposite of Text 1.',why:'A caution is not the same as evidence for the reverse claim.'}];note='State each author’s claim and stance in a few words. Decide whether the second author rejects, qualifies, or extends the first.';
 } else if(skill==='Rhetorical synthesis'){
  passage=`A student has taken these notes about ${s.topic}:\n• ${s.opening}\n• ${s.finding}\n• ${s.takeaway}`;prompt='The student wants to summarize the main finding and a cautious conclusion. Which choice best meets that goal?';correct=B;
  options=[{letter:A,text:s.detail,why:'This note gives a detail but omits the finding and its limitation.'},{letter:B,text:`${s.finding} The result suggests ${s.takeaway.toLowerCase()}`,why:'This combines the relevant finding with a suitably limited conclusion.'},{letter:C,text:s.counter,why:'This claim is not supported by the notes and is broader than their evidence.'},{letter:D,text:'The student has collected information about a topic.',why:'This is too general to fulfill the stated summarizing goal.'}];note='Use only the notes needed for the stated goal. Include both requested parts without adding information or overstating the result.';
 } else if(skill==='Transitions'){
  passage=`${s.opening} ${s.finding} ______, ${s.takeaway[0].toLowerCase()+s.takeaway.slice(1)}`;prompt='Which transition best completes the text?';correct='A';
  options=[{letter:A,text:'As a result',why:'The final sentence draws a measured conclusion from the finding.'},{letter:B,text:'Nevertheless',why:'The text does not set up a contrast between the finding and the takeaway.'},{letter:C,text:'For instance',why:'The final sentence is a conclusion, not an example.'},{letter:D,text:'Similarly',why:'No second parallel case is being compared.'}];note='Identify the logical relationship between the sentences first. Choose a transition that signals that relationship, not just one that sounds smooth.';
 } else if(skill==='Boundaries'){
  passage=`Editors reviewing a sentence about ${s.topic} need to connect two complete ideas: “${s.opening} The team reported a new finding.”`;prompt='Which punctuation choice best joins the two complete sentences?';correct='C';
  options=[{letter:A,text:'Use a comma alone between the sentences.',why:'A comma alone would create a comma splice.'},{letter:B,text:'Remove all punctuation between the sentences.',why:'Two independent clauses need an appropriate boundary.'},{letter:C,text:'Use a period, or use a semicolon between the complete clauses.',why:'Either mark correctly separates two independent clauses.'},{letter:D,text:'Use an apostrophe between the sentences.',why:'An apostrophe does not mark a boundary between clauses.'}];note='Check whether each side has its own subject and verb. Two independent clauses need a period, semicolon, or a comma plus a coordinating conjunction.';
 } else {
  passage=`A student is revising a sentence about ${s.topic}: “The research on ${s.topic} ______, according to the researchers.”`;prompt='Which choice completes the sentence with correct Standard English grammar?';correct='D';
  options=[{letter:A,text:'were studied carefully',why:'The plural verb does not agree with the singular subject “research” in this sentence.'},{letter:B,text:'have been studied carefully',why:'The verb phrase also treats the singular subject as plural.'},{letter:C,text:'studying carefully',why:'This participle does not complete the sentence with a finite verb.'},{letter:D,text:'was described carefully',why:'The singular verb agrees with the singular subject and completes the sentence.'}];note='Locate the sentence’s subject and main verb. Ignore nearby phrases and make sure the verb form agrees and completes the sentence.';
 }

 const correctChoice = options.find((choice) => choice.letter === correct);
 const explanationSteps = (() => {
  switch (skill) {
   case 'Central ideas and details':
    return [
     'Start with the whole passage instead of choosing the first interesting fact. The opening introduces ' + s.topic + ', so it establishes the subject rather than the complete message.',
     'Next, identify the main observation: ' + s.finding,
     'Connect that observation to the author’s takeaway: ' + s.takeaway,
     'The best answer is "' + (correctChoice?.text ?? '') + '" because it captures the overall point. A focuses on a detail, while the overly broad or opposing choices do not match the limits of the passage.'
    ];
   case 'Inferences':
    return [
     'Separate what the text states directly from what you can reasonably conclude. The reported evidence is: ' + s.finding,
     'A valid inference must stay close to that evidence. It should not invent the researchers’ motives, add a new cause, or turn one observation into a universal rule.',
     'The most careful conclusion is: ' + s.takeaway,
     'The correct choice, "' + (correctChoice?.text ?? '') + '", makes that supported step without claiming more than the passage allows.'
    ];
   case 'Command of evidence':
    return [
     'First, identify exactly what the claim says: "' + s.takeaway + '"',
     'Ask what evidence would directly test that claim. It should concern the same subject and show the relationship described, rather than an unrelated detail or a fact about the researchers’ procedure.',
     'The passage reports: ' + s.finding,
     'That finding is the strongest match because it directly addresses the claim. The other options do not measure the relevant relationship or would point away from it.'
    ];
   case 'Words in context':
    return [
     'Read the complete sentence before looking at the answer choices: "' + s.wordSentence + '"',
     'Use the surrounding idea to predict a plain-language meaning. Here, the sentence points to the meaning "' + s.meaning + '".',
     'Substitute that meaning for "' + s.word + '" and reread the sentence. The sentence keeps its intended logic, which is a strong check that the meaning fits.',
     'The correct choice is "' + (correctChoice?.text ?? '') + '". The other definitions do not fit the clue or the relationship expressed in the sentence.'
    ];
   case 'Text structure and purpose':
    return [
     'Look at how the passage is organized: the first sentence introduces the subject, the second reports a finding, and the final sentence draws a conclusion.',
     'The sentence being tested is the finding: ' + s.finding,
     'Its job is to develop the opening by supplying the observation that makes the final takeaway understandable: ' + s.takeaway,
     'Therefore, the best choice describes the sentence’s role in the argument—not simply the topic it mentions. The passage contains no criticism or unrelated historical detour.'
    ];
   case 'Cross-text connections':
    return [
     'Summarize Text 1 before comparing it with Text 2. Text 1 says: "' + s.takeaway + '"',
     'Now identify the stance in Text 2: it accepts that an observation can be useful but warns that one study cannot establish a universal rule.',
     'The relationship is qualification: Text 2 does not simply repeat or reverse Text 1; it places a limit on how widely the claim should be applied.',
     'The correct choice, "' + (correctChoice?.text ?? '') + '", captures both parts of that relationship.'
    ];
   case 'Rhetorical synthesis':
    return [
     'Begin with the student’s stated goal: summarize the main finding and give a cautious conclusion. Every part of the answer should serve that goal.',
     'The relevant finding in the notes is: ' + s.finding,
     'The notes support this limited takeaway: ' + s.takeaway,
     'The correct choice combines those two useful pieces without adding a new fact. A is only a detail, C overstates the evidence, and D is too general to fulfill the task.'
    ];
   case 'Transitions':
    return [
     'Read the words on both sides of the blank. The passage first gives this result: ' + s.finding,
     'The sentence after the blank draws a takeaway from that result: ' + s.takeaway,
     'That relationship is a conclusion drawn from evidence, so "As a result" is the transition that signals the logic clearly.',
     'The other transitions signal contrast, an example, or a parallel point. None describes the relationship between these two sentences as accurately.'
    ];
   case 'Boundaries':
    return [
     'Find the subject and verb in the first clause: "' + s.opening + '" This clause expresses a complete thought.',
     'The second clause is "The team reported a new finding." It also has its own subject and verb, so it is another independent clause.',
     'Two independent clauses need a correct boundary. A period or semicolon can separate them; a comma by itself would create a comma splice.',
     'The correct choice names the valid punctuation. The other choices either leave the clauses incorrectly joined or suggest punctuation that does not separate sentences.'
    ];
   default:
    return [
     'Find the main subject before choosing a verb. In this sentence, the subject is "research," which is singular.',
     'Ignore the phrase "on ' + s.topic + '" while checking agreement. That phrase adds information but does not change the subject from singular to plural.',
     'The sentence needs a complete verb phrase that agrees with the singular subject. "Was described carefully" does that.',
     'The correct choice, "' + (correctChoice?.text ?? '') + '", completes the sentence and agrees with "research." The plural forms do not agree, and the participle alone cannot serve as the sentence’s main verb.'
    ];
  }
 })();

 const passageSummary = (() => {
  switch (skill) {
   case 'Central ideas and details':
    return s.takeaway;
   case 'Inferences':
    return 'The text reports that ' + s.finding.toLowerCase() + ' The safest conclusion is: ' + s.takeaway;
   case 'Command of evidence':
    return 'The claim being tested is: ' + s.takeaway + ' Choose evidence that directly measures this relationship.';
   case 'Words in context':
    return 'The sentence is about ' + s.topic + '. The word “' + s.word + '” is used to mean ' + s.meaning + '.';
   case 'Text structure and purpose':
    return 'The passage introduces ' + s.topic + ', reports a finding, and uses that finding to develop this point: ' + s.takeaway;
   case 'Cross-text connections':
    return 'Text 1 presents this point: ' + s.takeaway + ' Text 2 qualifies it by warning against treating one observation as a universal rule.';
   case 'Rhetorical synthesis':
    return 'The notes report that ' + s.finding.toLowerCase() + ' The student uses this finding to support the conclusion that ' + s.takeaway.charAt(0).toLowerCase() + s.takeaway.slice(1);
   case 'Transitions':
    return 'The passage moves from a specific finding to a conclusion: ' + s.takeaway;
   case 'Boundaries':
    return 'This sentence is about ' + s.topic + ' and tests how two complete thoughts should be joined with correct punctuation.';
   default:
    return 'This sentence discusses research on ' + s.topic + ' and tests subject–verb agreement and a complete verb phrase.';
  }
 })();

 const reviewHighlight = (() => {
  switch (skill) {
   case 'Central ideas and details':
   case 'Text structure and purpose':
    return s.takeaway;
   case 'Inferences':
   case 'Rhetorical synthesis':
   case 'Transitions':
    return s.finding;
   case 'Command of evidence':
    return '“' + s.takeaway + '”';
   case 'Words in context':
    return s.word;
   case 'Cross-text connections':
    return 'The observation is useful, but one study alone cannot establish a universal rule.';
   case 'Boundaries':
    return s.opening;
   default:
    return 'research on ' + s.topic;
  }
 })();

 const reviewHighlightLabel = (() => {
  switch (skill) {
   case 'Central ideas and details':
    return 'Main idea';
   case 'Inferences':
   case 'Command of evidence':
    return 'Key evidence or claim';
   case 'Words in context':
    return 'Word in context';
   case 'Text structure and purpose':
    return 'Sentence that develops the main point';
   case 'Cross-text connections':
    return 'Text 2’s qualification';
   case 'Rhetorical synthesis':
    return 'Relevant research finding';
   case 'Transitions':
    return 'Finding that leads to the conclusion';
   case 'Boundaries':
    return 'First complete thought';
   default:
    return 'Subject being tested';
  }
 })();

 // Vary repeated scenario use with an index-tagged, non-substantive identifier to keep every item addressable.
 return {id,skill,passage,prompt,correct,choices:options,note,explanationSteps,difficulty: i < 12 ? "easy" : i < 24 ? "medium" : "hard",passageTopic:s.topic,passageSummary,reviewHighlight,reviewHighlightLabel};
}
const skillList=['Central ideas and details','Inferences','Command of evidence','Words in context','Text structure and purpose','Cross-text connections','Rhetorical synthesis','Transitions','Boundaries','Form, structure, and sense'];
export const questionBank: Item[] = skillList.flatMap(skill => scenarios.map((s,i)=>makeQuestion(skill,s,i,0))).map((q,i)=>({...q,id:i+1}));

// Each skill has its own version of the 36 passage scenarios. Mixed practice
// selects one skill version per scenario so the same passage is not repeated
// in an All Skills or SAT-domain session. Individual-skill sessions still use
// that skill's complete 36-question set.
export function buildMixedPracticeSelection(skillNames: readonly string[]): Item[] {
  if (!skillNames.length) return [];
  const groups = skillNames
    .map((skill) => questionBank.filter((question) => question.skill === skill))
    .filter((group) => group.length > 0);
  if (!groups.length) return [];
  const questionCount = Math.min(...groups.map((group) => group.length));
  return Array.from({ length: questionCount }, (_, scenarioIndex) =>
    groups[scenarioIndex % groups.length][scenarioIndex],
  ).filter((question): question is Item => Boolean(question));
}
