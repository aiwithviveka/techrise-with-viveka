import { episodes } from './src/curriculum/episodes.js';

console.log('=== PLAYGROUND VERIFICATION ===\n');

let totalPlaygrounds = 0;
let issuesFound = [];

episodes.forEach((episode, epIdx) => {
  console.log(`Episode ${episode.number}: ${episode.title}`);
  
  let episodePlaygrounds = 0;
  
  episode.lessonBlocks?.forEach((block, blockIdx) => {
    if (block.type === 'concept') {
      if (!block.playground) {
        issuesFound.push({
          episode: episode.number,
          blockIndex: blockIdx,
          title: block.title,
          issue: 'NO PLAYGROUND PROPERTY'
        });
        console.log(`  ❌ Block ${blockIdx}: "${block.title}" - NO playground property`);
      } else if (!block.playground.code) {
        issuesFound.push({
          episode: episode.number,
          blockIndex: blockIdx,
          title: block.title,
          issue: 'EMPTY playground.code'
        });
        console.log(`  ❌ Block ${blockIdx}: "${block.title}" - Empty playground.code`);
      } else if (block.playground.code.trim() === '') {
        issuesFound.push({
          episode: episode.number,
          blockIndex: blockIdx,
          title: block.title,
          issue: 'WHITESPACE-ONLY playground.code'
        });
        console.log(`  ⚠️  Block ${blockIdx}: "${block.title}" - Whitespace-only code`);
      } else {
        episodePlaygrounds++;
        totalPlaygrounds++;
        console.log(`  ✅ Block ${blockIdx}: "${block.title}" - ${block.playground.code.split('\n').length} lines`);
      }
    }
  });
  
  console.log(`  Total playgrounds: ${episodePlaygrounds}\n`);
});

console.log('\n=== SUMMARY ===');
console.log(`Total valid playgrounds: ${totalPlaygrounds}`);
console.log(`Issues found: ${issuesFound.length}`);

if (issuesFound.length > 0) {
  console.log('\nPROBLEM PLAYGROUNDS:');
  issuesFound.forEach((issue, idx) => {
    console.log(`${idx + 1}. E${issue.episode} Block ${issue.blockIndex}: "${issue.title}"`);
    console.log(`   Issue: ${issue.issue}`);
  });
} else {
  console.log('\n✓ All playgrounds are properly configured!');
}
