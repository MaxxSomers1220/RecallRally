'use strict';
// Compare gameplay against the original fixture while accounting for the two
// wallet calls. Keep checking every other byte, including score and timing.
module.exports = function withoutCoinRewards(js){
  const demo = " if(question.demo&&win&&typeof RallyWallet!=='undefined')RallyWallet.answer();\n";
  const round = `function finish(){
 if(screen==='complete')return;
 if(typeof RallyWallet!=='undefined')RallyWallet.round();
 `;
  return js.replace(demo,'').replace(round,'function finish(){');
};
