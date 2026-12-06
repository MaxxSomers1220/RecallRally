function workshopMath(root) {
 const ns = 'http://www.w3.org/2000/svg';
 const line = d => '<path class="mw-line" pathLength="1" d="' + d + '"/>';
 const label = (x,y,s) => '<text x="'+x+'" y="'+y+'">'+s+'</text>';
 const problems = [
  {name:'Rectangle perimeter', prompt:'A rectangle has a perimeter of 184 units. One long side is 90 units. How long are its other three sides?', hint:'Perimeter is the distance all the way around.',
   steps:[
    ['Sketch the rectangle. Mark the known long side.',line('M65 80H325V150H65Z')+label(175,69,'90')],
    ['Opposite sides are equal. The other long side is also 90 units.',label(175,178,'90')+label(90,210,'90 + 90 = 180')],
    ['Take both long sides away from the perimeter.',label(90,238,'184 − 180 = 4')],
    ['Share 4 units equally between the two short sides. The other sides measure 90, 2 and 2 units.',label(42,124,'2')+label(336,124,'2')+label(90,266,'4 ÷ 2 = 2')]
   ]},
  {name:'Order the decimals', prompt:'Put 0.7, 0.07 and 0.77 in order from least to greatest.',hint:'Compare digits in the same place.',
   steps:[
    ['Give each number two decimal places. A zero at the end of a decimal does not change its value.',label(40,66,'0.7 = 0.70')+label(40,101,'0.07')+label(40,136,'0.77')],
    ['Compare tenths. Seven hundredths has zero tenths, so it comes first.',line('M60 106h11')+label(40,182,'1st    0.07')],
    ['Both remaining numbers have seven tenths. Compare hundredths. Zero hundredths comes before seven.',label(40,226,'0.07 &lt; 0.70 &lt; 0.77')]
   ]},
  {name:'Grouping',prompt:'What is 3 × (4 + 2)? Show how the parentheses guide your work.',hint:'A pair of parentheses groups numbers together.',
   steps:[
    ['Start with the group inside the parentheses.',label(55,72,'3 × (4 + 2)')+line('M105 84h70')],
    ['Four plus two makes six in each group.',label(55,122,'3 × 6')],
    ['Add three groups of six to get eighteen.',line('M55 150h60 M133 150h60 M211 150h60')+label(55,195,'6 + 6 + 6 = 18')]
   ]},
  {name:'Parallel lines',prompt:'Sketch two parallel lines. If you extend them in both directions on this page, will they meet?',hint:'Think about the space between the lines.',
   steps:[
    ['Draw one straight line. The arrows show it continues both ways.',line('M50 90H330 M60 84l-10 6 10 6 M320 84l10 6-10 6')],
    ['Draw a second line in the same direction, an equal distance away everywhere.',line('M50 150H330 M60 144l-10 6 10 6 M320 144l10 6-10 6')],
    ['The distance stays the same. Parallel lines in a plane never meet.',line('M95 94v52 M275 94v52')+label(90,204,'Same distance apart')]
   ]}
 ];
 // Each item is a short teaching sequence, not a randomized answer-only drill.
 const topics=['Place value & decimals','Grouping & operations','Fractions','Geometry & measurement','Word problems'];
 const modelText=(x,y,value)=>'<text class="mw-model-text" x="'+x+'" y="'+y+'">'+String(value).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</text>';
 const panel=(caption,values)=>{
  const spacing=314/values.length;
  return modelText(34,44,caption)+values.map((value,index)=>{
   const x=34+index*spacing;
   return '<rect class="mw-block" x="'+x+'" y="73" width="'+(spacing-6)+'" height="49" rx="6"/>'+modelText(x+8,104,value);
  }).join('');
 };
 const bar=(caption,denom,highlight)=>{
  const size=310/denom;
  return modelText(34,44,caption)+Array.from({length:denom},(_,i)=>
   '<rect class="mw-block'+(i<highlight?' mw-fill':'')+'" x="'+(34+i*size)+'" y="75" width="'+size+'" height="40"/>'
  ).join('');
 };
 const dotGroups=(caption,groups,each)=>{
  const span=308/groups;
  return modelText(34,43,caption)+Array.from({length:groups},(_,i)=>{
   const x=35+i*span;
   const dots=Array.from({length:each},(_,j)=>'<circle class="mw-dot" cx="'+(x+12+j%3*14)+'" cy="'+(80+Math.floor(j/3)*15)+'" r="4"/>').join('');
   return '<rect class="mw-block" x="'+x+'" y="63" width="'+(span-7)+'" height="63" rx="7"/>'+dots;
  }).join('');
 };
 const interval=(caption,a,b,middle,marker)=>{
  const ends=line('M40 97H340 M40 88v18 M340 88v18 M190 88v18');
  const dot='<circle class="mw-dot" cx="'+(40+300*marker)+'" cy="97" r="6"/>';
  return modelText(34,43,caption)+ends+dot+modelText(34,132,a)+modelText(165,132,middle)+modelText(305,132,b);
 };
 const diagram=(caption,path,labels='')=>modelText(34,43,caption)+line(path)+labels;
 const stepText=(y,lines)=>[lines].flat().map((t,i)=>modelText(34,y+i*24,t)).join('');
 const authored=(topic,name,prompt,hint,start,art,reason,calculation,finish,answer)=>{
  problems.push({topic,name,prompt,hint,steps:[
   [start,art],
   [reason,stepText(171,calculation)],
   [finish,stepText(236,answer)]
  ]});
 };
 [3,0,1,3].forEach((topic,i)=>{problems[i].topic=topic;});
 const p=(...args)=>authored(0,...args);
 p('Three close decimals','Order 2.304, 2.34 and 2.043 from least to greatest.','Line up the decimal points and compare tenths first.',
  'Write each number to the thousandths place.',panel('Use the same number of places',['2.304','2.340','2.043']),
  '2.043 has zero tenths. The other two have equal tenths, so compare their hundredths: 0 is less than 4.',['Tenths: 0 < 3','Hundredths: 0 < 4'],
  'The ordered list is 2.043, 2.304, 2.34.','2.043 < 2.304 < 2.34');
 p('Whole-number lineup','Place 45,009, 45,090 and 44,999 in order from greatest to least.','Start comparing on the left.',
  'Place the three numbers next to each other.',panel('Read left to right',['45,009','45,090','44,999']),
  '44,999 has fewer thousands. In the two 45-thousand numbers, nine tens beats zero tens.','9 tens > 0 tens',
  'Write the two 45-thousand numbers first, then 44,999.','45,090 > 45,009 > 44,999');
 p('Compare tenths and hundredths','Which is greater, 0.6 or 0.58? Explain why.','Think of both numbers as hundredths.',
  'Rewrite six tenths as sixty hundredths.',panel('Write both in hundredths',['0.60','0.58']),
  'Six tenths is 60 hundredths, and 60 is greater than 58.','60 hundredths > 58 hundredths',
  'So 0.6 is greater than 0.58.','0.6 > 0.58');
 p('Round to a tenth','Round 8.67 to the nearest tenth.','Find the two tenths on either side of 8.67.',
  'Put 8.67 between 8.6 and 8.7 on a number line.',interval('8.67 is past the midpoint','8.6','8.7','8.65',0.7),
  'The halfway point is 8.65. 8.67 is to the right, closer to 8.7.','8.67 > 8.65',
  '8.67 rounds to 8.7.','8.7');
 p('Round to a hundred','Round 3,468 to the nearest hundred.','Look at the tens digit or find the halfway point.',
  'The nearest hundreds are 3,400 and 3,500.',interval('3,468 is past the midpoint','3,400','3,500','3,450',0.68),
  '3,468 is greater than 3,450, so it is closer to 3,500.','3,468 > 3,450',
  'To the nearest hundred, 3,468 is 3,500.','3,500');
 p('Expanded form','Write 407.53 in expanded form.','Name the value of each nonzero digit.',
  'Split the number into hundreds, ones, tenths and hundredths.',panel('Four nonzero place values',['400','7','0.5','0.03']),
  'The zero in the tens place contributes nothing. Add the four nonzero values.','400 + 7 + 0.5 + 0.03',
  'Their sum is the original number.','400 + 7 + 0.5 + 0.03 = 407.53');
 p('Find a digit’s value','What is the value of the 6 in 53.062?','The first place after the decimal is tenths.',
  'After the decimal come tenths, hundredths, then thousandths.',panel('The 6 is in the middle place',['0','6','2']),
  'The 6 is in the second place to the right, the hundredths place.','6 hundredths = 6/100',
  'The digit 6 is worth 0.06.','0.06');
 p('Ten times the number','Find 0.49 × 10 and explain what happens to the digits.','Ten times one hundredth is one tenth.',
  'Think of 0.49 as four tenths plus nine hundredths.',panel('Break 0.49 into two parts',['0.4','0.09']),
  'Multiply both parts by ten. The 4 is now in the ones place and 9 is in the tenths place.','4 + 0.9',
  'Combining the parts gives 4.9.','0.49 × 10 = 4.9');
 p('Build the decimal','What decimal has 3 ones, 6 tenths, 0 hundredths and 4 thousandths?','Keep a zero in any empty place between digits.',
  'Write one digit in each place, from ones through thousandths.',panel('Keep each digit in its place',['3','6','0','4']),
  'Put the decimal after the ones digit and keep the 0 in the hundredths place.','3 + 0.6 + 0.004',
  'The number is 3.604.','3.604');

 const o=(...args)=>authored(1,...args);
 o('Subtract the group','Solve 35 − (8 + 7).','Calculate inside parentheses first.',
  'The parentheses join 8 and 7 into one group.',panel('What is inside the group?',['35','(8 + 7)']),
  'Together they make 15.', '35 − 15',
  'Subtract 15 from 35 to get 20.','20');
 o('Multiplication before addition','Solve 7 + 4 × 5.','Without parentheses, multiplying comes before adding.',
  'Find the multiplication: four groups of five.',dotGroups('Four groups of five',4,5),
  'Four groups of five make 20. Now add the 7.','7 + 20',
  'The value of the expression is 27.','27');
 o('Two groups, then multiply','Solve (14 − 9) × (6 + 2).','Solve each parenthesis before multiplying.',
  'There are two groups to simplify.',panel('Work in both groups first',['14 − 9','6 + 2']),
  '14 − 9 gives 5; 6 + 2 gives 8.','5 × 8',
  'Five groups of eight make 40.','40');
 o('Division before subtraction','Solve 48 ÷ 6 − 3.','Divide before subtracting.',
  'Start by splitting 48 evenly into six groups.',panel('Split 48 into 6 equal groups',['8','8','8','8','8','8']),
  'Each group contains 8. Subtract 3 from that quotient.','8 − 3',
  'The value of the expression is 5.','5');
 o('Left to right','Solve 36 ÷ 6 × 2.','Multiplication and division have equal priority.',
  'Look left to right. Division comes first in this expression.',panel('Start at the left',['36 ÷ 6','× 2']),
  'Divide to get 6, then multiply that result by 2.','6 × 2',
  'The expression is equal to 12.','12');
 o('One pair changes the result','Add one pair of parentheses to 6 + 2 × 3 to make the value 24.','Which two numbers could you combine first to make 8?',
  'To reach 24 using a final multiplication by 3, you need another factor of 8.',panel('Build the missing factor',['?','× 3','= 24']),
  'Group 6 and 2 so their sum is done first.','(6 + 2) × 3',
  'Eight times three is 24, so these parentheses work.','(6 + 2) × 3 = 24');
 o('Nested grouping','Solve 4 × [12 − (5 + 3)].','Work from the innermost pair outward.',
  'The innermost parentheses hold 5 + 3.',panel('Outer group contains an inner group',['12 −','(5 + 3)']),
  'The inner sum is 8. Then 12 − 8 is 4.',['12 − 8 = 4','4 × 4'],
  'Finish by multiplying: four times four is 16.','16');
 o('Break a factor apart','Use 8 × (10 + 3) to find 8 × 13.','Multiply 8 by each part of 13, then add.',
  'Imagine 13 columns split into 10 columns and 3 columns.',diagram('Split 13 columns into 10 and 3','M44 57H304V127H44Z M244 57V127',modelText(129,99,'10')+modelText(263,99,'3')),
  'With 8 rows, the first part has 80 squares and the second has 24.','8 × 10 + 8 × 3 = 80 + 24',
  'Combine them for 104 squares altogether.','104');
 o('Subtract from the quotient','Solve (27 + 9) ÷ 4 − 2.','Start in parentheses, then divide before subtracting.',
  'Combine 27 and 9 before splitting the result into four groups.',panel('Combine before dividing',['27 + 9','÷ 4','− 2']),
  '27 + 9 is 36. Dividing 36 by 4 gives 9.',['36 ÷ 4 = 9','9 − 2'],
  'The result is 7.','7');

 const f=(...args)=>authored(2,...args);
 f('Make common fourths','Find 1/2 + 1/4.','Rewrite one half in fourths first.',
  'The two shaded parts show that one half is two fourths.',bar('1/2 = 2/4',4,2),
  'Add one more fourth to the two fourths.','2/4 + 1/4 = 3/4',
  'The sum is three fourths.','3/4');
 f('Add thirds and sixths','Find 1/3 + 1/6. Give the answer in simplest form.','Sixths can represent both fractions.',
  'Shade two of six equal parts to represent one third.',bar('1/3 = 2/6',6,2),
  'One more sixth makes three sixths.','2/6 + 1/6 = 3/6',
  'Three of six equal pieces is one half.','3/6 = 1/2');
 f('Take away an eighth','Find 3/4 − 1/8.','Split each fourth into two eighths.',
  'Three fourths fills six of eight equal pieces.',bar('3/4 = 6/8',8,6),
  'Remove one of the six shaded eighths.','6/8 − 1/8',
  'Five shaded eighths remain.','5/8');
 f('Add mixed numbers','Find 1 3/4 + 2 1/2.','Add the wholes and the fractional parts.',
  'Put the whole numbers in one group and rewrite one half as two fourths.',panel('Wholes and fractions',['1 + 2','3/4 + 2/4']),
  'The wholes add to 3 and the fractions add to 5/4. Four fourths make another whole.',['3 + 5/4','5/4 = 1 + 1/4'],
  'Combine the extra whole with 3 to get 4 1/4.','4 1/4');
 f('A fraction of a set','What is 3/4 of 20 stickers?','Find one fourth first.',
  'Split the 20 stickers into four equal groups.',dotGroups('20 stickers in four equal groups',4,5),
  '20 ÷ 4 gives 5 in one group. Take three of those groups.','3 × 5 = 15',
  'Three fourths of 20 is 15 stickers.','15 stickers');
 f('Multiply two fractions','Find 2/3 × 1/2. Give the answer in simplest form.','Think of taking half of two thirds.',
  'Divide the rectangle into three columns and two rows. The first two columns cover two thirds.',
  diagram('6 equal parts: half of 2 columns','M50 62H320V132H50Z M140 62V132 M230 62V132 M50 97H320', '<rect class="mw-fill" x="51" y="63" width="88" height="33"/><rect class="mw-fill" x="141" y="63" width="88" height="33"/>'),
  'Keep one of the two rows from those columns. That is 2 of the 6 equal parts.','2/6',
  'Two sixths simplifies to one third.','2/6 = 1/3');
 f('How many quarters?','How many 1/4-cup servings come from 3 cups?','Draw four quarters in each cup.',
  'One cup has four quarter-cup servings.',bar('1 cup split into quarters',4,4),
  'Three cups each give four servings.','4 + 4 + 4',
  'There are 12 quarter-cup servings.','3 ÷ 1/4 = 12');
 f('Share one half','Share 1/2 of a pizza equally among 3 people. What fraction of a whole pizza does each person get?','Divide the half into three equal parts.',
  'Show the whole pizza as a bar. The left half is the portion being shared.',bar('Split each half into 3 pieces',6,3),
  'Cutting each half into 3 equal pieces makes sixths. One person gets one of the shaded pieces.','1/2 ÷ 3 = 1/6',
  'Each person gets one sixth of a whole pizza.','1/6 of the whole');
 f('Decimal to fraction','Write 0.35 as a fraction in simplest form.','0.35 has 35 hundredths.',
  'Read 0.35 as thirty-five hundredths.',panel('The last digit is in hundredths',['35','100']),
  'Write 35/100, then divide the numerator and denominator by 5.','(35 ÷ 5)/(100 ÷ 5)',
  'The simplified fraction is 7/20.','0.35 = 7/20');
 f('Halfway to one','Which is larger, 5/8 or 3/4?','Convert 3/4 to eighths to compare.',
  'Three fourths covers six of eight equal pieces.',bar('3/4 = 6/8',8,6),
  'Five eighths has one fewer piece when the pieces are the same size.','5/8 < 6/8',
  'So 3/4 is larger.','5/8 < 3/4');

 const g=(...args)=>authored(3,...args);
 g('Find the area','A rectangular rug measures 8 feet by 5 feet. What is its area?','Count the square feet inside, not the length around.',
  'A rectangle 8 units wide and 5 units tall has 5 rows of 8 squares.',
  diagram('Area counts the squares inside','M100 54H260V134H100Z M100 70H260 M100 86H260 M100 102H260 M100 118H260 M120 54V134 M140 54V134 M160 54V134 M180 54V134 M200 54V134 M220 54V134 M240 54V134',modelText(172,154,'8 ft')+modelText(53,100,'5 ft')),
  'Multiply 8 squares in a row by 5 rows.','8 × 5 = 40',
  'The area is 40 square feet.','40 square feet');
 g('Volume in layers','A box is 5 cm long, 3 cm wide and 4 cm tall. What is its volume?','Find the cubes in one layer, then count the layers.',
  'Each layer is 5 by 3 unit cubes. The box holds 4 layers.',
  diagram('4 layers of 5 × 3','M88 81H241V146H88Z M88 81l49-27h154l-50 27 M241 146l50-27V54 M88 97H241l50-27 M88 113H241l50-27 M88 129H241l50-27',modelText(304,106,'4')),
  'Each layer contains 15 cubic centimeters. Repeat that four times.','(5 × 3) × 4 = 15 × 4',
  'The volume is 60 cubic centimeters.','60 cubic centimeters');
 g('Find the missing height','A rectangular box has a volume of 72 cubic inches. Its base measures 6 inches by 4 inches. How tall is it?','First find how many cubes fit in one layer.',
  'The base is 6 by 4. The missing height tells us how many layers there are.',
  diagram('6 × 4 cubes per layer','M87 81H237V135H87Z M87 81l50-29h150l-50 29 M237 135l50-29V52',modelText(143,114,'6 × 4')+modelText(306,107,'?')),
  'One layer holds 24 cubic inches. Divide the full volume by 24 to find the number of layers.','72 ÷ 24 = 3',
  'The box is 3 inches tall.','3 inches');
 g('Classify a triangle','A triangle has side lengths of 6 cm, 6 cm and 4 cm. Is it scalene, isosceles or equilateral?','Look for sides with the same length.',
  'Draw the two 6-centimeter sides and the shorter 4-centimeter base.',
  diagram('Two sides match','M130 127L190 47 250 127Z M150 77l14 9 M216 86l14-9',modelText(112,84,'6 cm')+modelText(238,84,'6 cm')+modelText(171,150,'4 cm')),
  'It has two equal sides, rather than all three equal or all three different.','6 = 6, and 6 ≠ 4',
  'This is an isosceles triangle.','Isosceles');
 g('A square corner','One line goes straight up and down. Another crosses it straight left to right. What are these lines called?','A square corner makes a right angle.',
  'Draw the crossing lines and a small square in one corner.',
  diagram('The little square marks a right angle','M79 94H297 M190 53V138 M190 94h22V72h-22',modelText(222,79,'90°')),
  'The lines cross at a 90-degree angle.','90° is a right angle',
  'The lines are perpendicular.','Perpendicular lines');
 g('Fold a rectangle','How many lines of symmetry does a nonsquare rectangle have?','A line of symmetry is a fold that makes both halves match.',
  'Draw the horizontal and vertical center lines.',
  diagram('Fold through each center line','M79 58H301V137H79Z M190 58V137 M79 98H301',modelText(200,82,'1')+modelText(91,119,'2')),
  'The two center folds match. A corner-to-corner fold would not match the long edges with the short ones.','1 vertical + 1 horizontal',
  'A nonsquare rectangle has two lines of symmetry.','2 lines of symmetry');
 g('Meters into centimeters','A ribbon is 2.4 meters long. How many centimeters long is it?','One meter contains 100 centimeters.',
  'Break 2.4 meters into 2 whole meters and 0.4 meter.',panel('Same ribbon, smaller units',['2 m','0.4 m']),
  'Two meters is 200 centimeters. Four tenths of a meter is 40 centimeters.','200 cm + 40 cm',
  'The ribbon is 240 centimeters long.','240 cm');
 g('Split an L-shaped floor','An L-shaped floor can be split into two non-overlapping rectangles: 8 feet by 3 feet and 4 feet by 2 feet. What is the total area?','Find each rectangle’s area and then add.',
  'Mark the two rectangles separately. They touch but do not overlap.',
  diagram('Split along the shared edge','M90 55H290V105H190V145H90Z M90 105H190',modelText(150,86,'8 ft × 3 ft')+modelText(101,133,'4 ft × 2 ft')),
  'The top rectangle has area 24 square feet; the bottom has area 8 square feet.','(8 × 3) + (4 × 2) = 24 + 8',
  'Together the floor covers 32 square feet.','32 square feet');

 const w=(...args)=>authored(4,...args);
 w('Change at the fair','A notebook costs $4.75 and a pencil costs $1.85. How much change do you get from $10.00?','Add the prices before subtracting from ten dollars.',
  'Both prices are part of the amount you spend.',panel('Notebook and pencil',['$4.75','$1.85']),
  'Add the prices to get $6.60, then subtract that from $10.00.',['$4.75 + $1.85 = $6.60','$10.00 − $6.60'],
  'Your change is $3.40.','$3.40');
 w('Fill the bottles','Four bottles each hold 1.25 liters. How many liters do they hold altogether?','Add four equal amounts or multiply by four.',
  'Make one group of 1.25 liters for each bottle.',panel('Each bottle holds the same amount',['1.25','1.25','1.25','1.25']),
  'Four whole liters plus four quarter liters equals five liters.','4 × 1.25 = 4 + 1',
  'The bottles hold 5 liters altogether.','5 liters');
 w('Buses for the team','There are 83 students going on a trip. A bus holds 24 students. What is the fewest buses they need?','A leftover group still needs a seat.',
  'Three full buses seat 72 students.',panel('Three full buses, then the leftover',['24','24','24','11']),
  '83 − 72 leaves 11 students. They need another bus, even though it will not be full.','83 = (3 × 24) + 11',
  'The fewest possible is 4 buses.','4 buses');
 w('Pack the pencils','A classroom has 94 pencils. There are 8 pencils in each full pack. How many full packs can you make, and how many pencils are left?','Do not count a partly filled pack.',
  'Ten packs use 80 pencils. That leaves 14 pencils to pack.',panel('Think in batches',['80 packed','14 left']),
  'One more full pack uses 8 of the remaining pencils, leaving six.','94 = (11 × 8) + 6',
  'You can make 11 full packs with 6 pencils left.','11 full packs, 6 left');
 w('Reading goal','You want to read 150 pages. You read 38 on Monday and 47 on Tuesday. How many pages still need to be read?','Combine the pages already read.',
  'Put the Monday and Tuesday pages together.',panel('Pages read so far',['38','47']),
  '38 + 47 = 85. Subtract the pages already read from the goal.','150 − 85',
  'There are 65 pages left to read.','65 pages');
 w('Run a longer route','Maya runs 1 1/2 miles before lunch and 3/4 mile after lunch. How far does she run altogether?','Rewrite the fractional parts in fourths.',
  'Half a mile is two fourths of a mile.',bar('1/2 mile = 2/4 mile',4,2),
  'Add the 2/4 and 3/4 to get 5/4, which is one whole mile and 1/4 mile.','1 + 2/4 + 3/4 = 1 + 5/4',
  'Maya runs 2 1/4 miles.','2 1/4 miles');
 w('Minutes at practice','Band practice begins at 3:45 p.m. and ends at 5:10 p.m. How long is practice?','Use the whole hours as stops.',
  'Split the trip along the clock at 4:00 and 5:00.',panel('Break at the hour',['3:45','4:00','5:00','5:10']),
  '3:45 to 4:00 is 15 minutes, 4:00 to 5:00 is 60, and 5:00 to 5:10 is 10.','15 + 60 + 10 = 85 minutes',
  'Practice lasts 85 minutes, or 1 hour and 25 minutes.','1 hour 25 minutes');
 w('Choose a snack','There are 3 kinds of fruit and 2 kinds of crackers. Choose exactly one fruit and one kind of cracker. How many different snacks are possible?','Each fruit can be paired with either kind of cracker.',
  'Treat each fruit choice as a group with two cracker choices.',dotGroups('Three fruits, two choices for each',3,2),
  'Count two snack choices in each of the three groups.','2 + 2 + 2 = 3 × 2',
  'There are 6 possible snacks.','6 different snacks');
 w('Fill the garden rows','A garden club has 96 seeds. It plants 4 rows of 13 seeds and 2 rows of 16 seeds. How many seeds are left?','Find both groups of planted seeds before subtracting.',
  'Make one group for each row length.',panel('Two row lengths',['4 × 13','2 × 16']),
  'The shorter rows use 52 seeds and the longer rows use 32. Together that is 84.','52 + 32 = 84; 96 − 84',
  'There are 12 seeds left.','12 seeds');
 w('Juice to share','A jug has 3.6 liters of juice. Pour equal amounts into 4 pitchers. How much goes into each?','Think of 3.6 liters as 36 tenths of a liter.',
  'Divide 36 tenths into four equal parts.',panel('36 tenths shared across four pitchers',['9','9','9','9']),
  'Each part gets 9 tenths, since 36 ÷ 4 = 9.','9 tenths = 0.9',
  'Each pitcher gets 0.9 liter of juice.','0.9 liter per pitcher');

 const topicDecks=topics.map((_,topic)=>problems.map((p,index)=>p.topic===topic?index:-1).filter(index=>index>=0));
 const deck=topicDecks.flat();
 const work = problems.map(()=>({strokes:[],note:''}));
 let current=0, step=0, timer=null, active=null;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 // The engraved workshop ruler is an ornament, not a scale for the drawing.
 const brassRuler = `<div class="mw-brass-ruler" aria-hidden="true"><svg viewBox="0 0 380 24" preserveAspectRatio="none" focusable="false">
 <path class="mw-ruler-rims" d="M4 2.5H376 M4 22H376"/>
 <path class="mw-ruler-ticks" d="${Array.from({length:49},(_,i)=>'M'+(10+i*7.5)+' 3v'+(i%4===0?9:i%2===0?6:3.4)).join(' ')}"/>
 ${Array.from({length:13},(_,i)=>'<text x="'+(10+i*30)+'" y="20">'+i+'</text>').join('')}
 <path class="mw-ruler-wear" d="M24 18.5l9-2m63 4 7-1.5m42-5 5-1m52 6.5 12-2m44 .5 6-1m56 3 6-1m20-3 10-2"/>
 </svg></div>`;
 root.innerHTML = `<style>
 .mw-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:1rem;align-items:start}
 .mw-sheet{color:#31271d;background:#fff4d5;border:2px solid #bd985b;border-radius:16px;padding:clamp(10px,2vw,20px);box-shadow:inset 0 0 18px #d1ab5933;text-align:left;min-width:0}
 .mw-sheet h3{color:#49321e;margin:.55em 0}.mw-sheet p{color:#403122;line-height:1.45}
 .mw-sheet select,.mw-sheet textarea{width:100%;box-sizing:border-box;background:#fffdf1;color:#30271f;font:inherit;border:1px solid #846b43;padding:.5em;border-radius:7px}
 .mw-sheet select,.mw-tools button{min-height:44px}.mw-tools{display:flex;gap:.45rem;flex-wrap:wrap;margin:.6rem 0}
 .mw-tools button{font:inherit;color:#fff9de;background:#234f53;border:1px solid #305356;border-radius:8px;padding:.5rem .75rem}.mw-tools button:disabled{opacity:.55}
 .mw-layout :focus-visible{outline:3px solid #4162b7;outline-offset:2px}
 .mw-paper{display:block;width:100%;height:auto;border:1px solid #ab936c;border-radius:7px;background:repeating-linear-gradient(#fffff3 0 23px,#d4e0d6 23px 24px)}
 .mw-ink{touch-action:none;cursor:crosshair}.mw-line,.mw-ink path{fill:none;stroke:#185d64;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
 .mw-paper text{fill:#392d22;font:bold 22px Georgia,serif}.mw-paper .mw-model-text{font:bold 17px Georgia,serif}
 .mw-block{fill:#fff8df;stroke:#746049;stroke-width:1.7}.mw-fill{fill:#8fc8bc;stroke:#185d64;stroke-width:1.2}.mw-dot{fill:#185d64;stroke:#fff8df;stroke-width:1.4}
 .mw-pickers{display:grid;gap:.5em}.mw-pickers label{display:grid;gap:.2em;font-weight:700}.mw-counter{font-size:.92em;font-variant-numeric:tabular-nums}.mw-new .mw-line{stroke-dasharray:1;animation:mwSketch .65s ease-out both}
 @keyframes mwSketch{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
 @media(prefers-reduced-motion:reduce){.mw-new .mw-line{animation:none}}
 @media(max-width:620px){.mw-layout{grid-template-columns:minmax(0,1fr)}}
 /* Lantern Academy's draughting desk: readable paper in a warm, brass-edged work area. */
 .mw-desk{position:relative;padding:clamp(10px,2.25vw,22px);border:1px solid #b88752;border-radius:16px;background:radial-gradient(ellipse at 12% 0%,#ad704a60,transparent 58%),repeating-linear-gradient(4deg,#38291f18 0 1px,transparent 1px 8px,#381f181c 8px 10px),linear-gradient(155deg,#4f3929,#292126);box-shadow:inset 0 0 0 3px #322522,0 5px 14px #2a1b2038;text-align:left}
 .mw-layout{gap:clamp(10px,2vw,20px)}
 .mw-desk>.mw-sign{display:flex;align-items:center;gap:10px;margin:0 0 10px;color:#f9e8bb;letter-spacing:.14em;text-transform:uppercase;font-size:.71rem;font-weight:850}
 .mw-desk>.mw-sign svg{width:23px;height:23px;color:#f1c485;flex:0 0 auto}
 .mw-desk .mw-sheet{position:relative;border:1px solid #c8a76f;border-radius:12px;box-shadow:0 6px 13px #20171986,inset 0 0 0 3px #f0dbaa99}
 .mw-desk .mw-sheet.mw-assignment{background:radial-gradient(ellipse at top left,#fffbec,#fff0cf)}
 .mw-desk .mw-sheet.mw-draughting{background:linear-gradient(145deg,#e3d7b2,#fff4d3 19%,#fff9e9)}
 .mw-desk .mw-sheet.mw-draughting::before,.mw-desk .mw-sheet.mw-draughting::after{content:'';position:absolute;top:8px;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 38% 28%,#f6d8a0,#835b3d);box-shadow:inset 0 0 0 1px #75472f60;pointer-events:none}
 .mw-desk .mw-sheet.mw-draughting::before{left:8px}.mw-desk .mw-sheet.mw-draughting::after{right:8px}
 .mw-desk .mw-paper{background-color:#fffbeb;background-image:linear-gradient(#7f9ea327 1px,transparent 1px),linear-gradient(90deg,#7f9ea327 1px,transparent 1px);background-size:24px 24px;box-shadow:inset 0 0 14px #b9a57b3b;font-variant-numeric:tabular-nums}
 .mw-brass-ruler{width:100%;min-width:0;height:clamp(18px,2.45vw,25px);margin:.3rem 0 .15rem;border:1px solid #80542e;border-radius:4px;overflow:hidden;pointer-events:none;user-select:none;background:radial-gradient(ellipse at 11% 92%,#78553076,transparent 26%),radial-gradient(ellipse at 82% 76%,#725e3475,transparent 36%),repeating-linear-gradient(171deg,#4a2d2010 0 1px,transparent 1px 5px,#fff4b828 5px 6px,transparent 6px 11px),linear-gradient(180deg,#f3d08a,#c29857 34%,#d8b376 68%,#ad7a3f);box-shadow:inset 0 1px 0 #fff2b5a0,inset 0 -1px 1px #5e391f88,0 1px 2px #53361e54}
 .mw-brass-ruler svg{display:block;width:100%;height:100%;overflow:hidden}
 .mw-ruler-rims,.mw-ruler-ticks,.mw-ruler-wear{fill:none;vector-effect:non-scaling-stroke}
 .mw-ruler-rims{stroke:#674829;stroke-width:.5;opacity:.52}
 .mw-ruler-ticks{stroke:#51351e;stroke-width:.85}
 .mw-ruler-wear{stroke:#fff0bd;stroke-width:.65;stroke-linecap:round;opacity:.48}
 .mw-brass-ruler text{fill:#442d1c;font:700 7.7px Georgia,serif;text-anchor:middle}
 .mw-desk .mw-draughting h3{font-family:Georgia,serif;font-size:clamp(1.25rem,3vw,1.62rem);margin:.3em 0 .55em}
 .mw-desk .mw-assignment .mw-question{font-family:Georgia,serif;font-size:clamp(1.14rem,2.4vw,1.47rem);line-height:1.3}
 .mw-desk .mw-counter{display:inline-block;padding:.24em .55em;border:1px solid #cbb684;border-radius:4px;background:#f6e1b5;font-size:.8rem;font-weight:800}
 .mw-desk .mw-tools button{min-width:44px;background:linear-gradient(#36666a,#22494e);border-color:#254e51;color:#fff7e2;box-shadow:0 2px 0 #25484e}
 .mw-desk [data-mw=show],.mw-desk [data-mw=next]:not(:disabled){background:linear-gradient(#ffe0a4,#ecc16e);color:#322920;border-color:#a57a42;box-shadow:0 2px 0 #8b6238;font-weight:800}
 @media(max-width:450px){.mw-desk .mw-sheet{padding:10px}.mw-desk .mw-paper{background-size:18px 18px}}
 </style><div class="mw-desk"><p class="mw-sign"><svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="16" cy="7" r="2.4"/><path d="m15 9-7 18 3-2m6-16 7 18-3-2M11 20a8 8 0 0 0 10 0M15.6 4.5V2M6 29h20"/></svg><span>Lantern Academy · Draughting desk</span></p><div class="mw-layout"><section class="mw-sheet mw-assignment"><div class="mw-pickers"><label>Topic<select class="mw-topic"></select></label><label>Problem<select class="mw-problem"></select></label></div><p class="mw-counter" aria-live="polite"></p><div class="mw-tools"><button type="button" data-mw="problem-prev">Previous problem</button><button type="button" data-mw="problem-next">Next problem</button></div><h3 class="mw-question"></h3><p class="mw-hint"></p><div class="mw-tools"><button type="button" data-mw="show">Show me how</button></div></section>
 <section class="mw-sheet mw-draughting"><h3 class="mw-heading" tabindex="-1">My work</h3><div class="mw-work"><svg class="mw-paper mw-ink" viewBox="0 0 380 285" aria-label="Drawing scratchpad"></svg>${brassRuler}<div class="mw-tools"><button type="button" data-mw="undo">Undo stroke</button><button type="button" data-mw="clear">Clear drawing</button></div><label>Type your work<textarea rows="2"></textarea></label></div>
 <div class="mw-guide" hidden><svg class="mw-paper" viewBox="0 0 380 285" role="img" aria-label="Worked example diagram"></svg>${brassRuler}<p role="status"></p><div class="mw-tools"><button data-mw="prev">Previous step</button><button data-mw="next">Next step</button><button data-mw="play">Pause</button><button data-mw="back">My work</button></div></div></section></div></div>`;
 const get=s=>root.querySelector(s), button=id=>get('[data-mw="'+id+'"]');
 const paper=get('.mw-ink'),guide=get('.mw-guide'),note=get('textarea'),picker=get('.mw-problem'),topicPicker=get('.mw-topic');
 topics.forEach((topic,i)=>topicPicker.add(new Option(topic,String(i))));
 const pause=()=>{clearInterval(timer);timer=null;};
 function updatePaper() {
  const item=work[current];
  paper.replaceChildren(...item.strokes.map(points=>{
   const path=document.createElementNS(ns,'path');
   path.setAttribute('d','M'+points[0]+'l0.01 0'+points.slice(1).map(p=>'L'+p).join(''));
   return path;
  }));
  button('undo').disabled=button('clear').disabled=!item.strokes.length;
 }
 function point(e) {
  const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
  return pos.x.toFixed(1)+' '+pos.y.toFixed(1);
 }
 paper.onpointerdown=e=>{
  if(active!==null||e.button!==0)return;
  paper.setPointerCapture(e.pointerId);active=e.pointerId;
  work[current].strokes.push([point(e)]);updatePaper();
 };
 paper.onpointermove=e=>{
  if(active!==e.pointerId||!work[current].strokes.length)return;
  const strokes=work[current].strokes, position=point(e);
  strokes[strokes.length-1].push(position);
  const path=paper.lastElementChild;
  path.setAttribute('d',path.getAttribute('d')+'L'+position);
 };
 paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{if(active===e.pointerId)active=null;};
 button('undo').onclick=()=>{work[current].strokes.pop();updatePaper();};
 button('clear').onclick=()=>{work[current].strokes=[];updatePaper();};
 note.oninput=()=>{work[current].note=note.value;};
 function showStep() {
  const steps=problems[current].steps;
  if(step===steps.length-1)pause();
  get('.mw-guide svg').innerHTML=steps.slice(0,step+1).map((s,i)=>'<g class="'+(i===step?'mw-new':'')+'">'+s[1]+'</g>').join('');
  get('.mw-guide [role=status]').textContent='Step '+(step+1)+' of '+steps.length+' · '+steps[step][0];
  button('prev').disabled=step===0;button('next').disabled=step===steps.length-1;
  button('play').textContent=timer?'Pause':step===steps.length-1?'Replay':'Play';
 }
 function play(){pause();timer=setInterval(()=>{step++;showStep();},4500);showStep();}
 function showWork(){
  pause();guide.hidden=true;get('.mw-work').hidden=false;get('.mw-heading').textContent='My work';
  button('show').disabled=false;note.value=work[current].note;updatePaper();
 }
 button('show').onclick=()=>{
  guide.hidden=false;get('.mw-work').hidden=true;get('.mw-heading').textContent='Worked example';get('.mw-heading').focus();
  button('show').disabled=true;step=0;if(motion.matches)showStep();else play();
 };
 button('play').onclick=()=>{if(timer){pause();showStep();}else{if(step===problems[current].steps.length-1)step=0;play();}};
 button('prev').onclick=()=>{pause();step--;showStep();};
 button('next').onclick=()=>{pause();step++;showStep();};
 button('back').onclick=()=>{showWork();get('.mw-heading').focus();};
 function choose(index, topicChanged=false) {
  if(active!==null && paper.hasPointerCapture(active))paper.releasePointerCapture(active);
  active=null;
  const oldTopic=problems[current].topic;
  current=index;
  const {topic,prompt,hint}=problems[current];
  topicPicker.value=String(topic);
  if(topicChanged||oldTopic!==topic){
   picker.replaceChildren();
   topicDecks[topic].forEach((id)=>picker.add(new Option(problems[id].name,String(id))));
  }
  picker.value=String(current);
  const position=deck.indexOf(index);
  get('.mw-counter').textContent='Problem '+(position+1)+' of '+problems.length;
  button('problem-prev').disabled=position===0;
  button('problem-next').disabled=position===deck.length-1;
  get('.mw-question').textContent=prompt;get('.mw-hint').textContent=hint;
  showWork();
 }
 picker.onchange=()=>choose(Number(picker.value));
 topicPicker.onchange=()=>choose(topicDecks[Number(topicPicker.value)][0],true);
 button('problem-prev').onclick=()=>choose(deck[deck.indexOf(current)-1]);
 button('problem-next').onclick=()=>choose(deck[deck.indexOf(current)+1]);
 choose(deck[0],true);
 return pause;
}
// Bundled Natural Earth 1:110m physical land, public domain. Coordinates use
// equirectangular projection (longitude + 180, 85 - latitude). No tile service.
