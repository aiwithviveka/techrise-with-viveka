import { episodes } from './src/curriculum/episodes.js'

console.log('\n=== CONTENT UNIQUENESS VERIFICATION ===\n')

const duplicateChecks = []

for (let i = 0; i < 9; i++) {
  const e = episodes[i]
  console.log(`E${e.number}: ${e.title}`)
  
  const playgrounds = e.lessonBlocks.filter(b => b.playground)
  console.log(`  Playgrounds: ${playgrounds.length}`)
  
  if (playgrounds.length > 0) {
    playgrounds.forEach((pb, idx) => {
      const codeStart = pb.playground.code.split('\n')[0]
      console.log(`    [${idx}] ID: ${pb.playground.id}`)
      console.log(`        Code: ${codeStart.substring(0, 50)}...`)
      
      // Check for E1-specific keywords
      if (e.number !== 1) {
        if (codeStart.includes('agent_name = "Aria"') || 
            codeStart.includes('is_streaming') ||
            codeStart.includes('verbose_logging')) {
          duplicateChecks.push(`E${e.number} contains E1 variables!`)
        }
      }
    })
  }
  console.log()
}

if (duplicateChecks.length > 0) {
  console.log('⚠️  ISSUES FOUND:')
  duplicateChecks.forEach(issue => console.log(`  - ${issue}`))
} else {
  console.log('✅ No cross-episode duplication detected!')
}

// Summary
console.log('\n=== SUMMARY ===')
console.log(`Total episodes: ${episodes.length}`)
for (let i = 0; i < 9; i++) {
  const blocks = episodes[i].lessonBlocks.length
  const playgrounds = episodes[i].lessonBlocks.filter(b => b.playground).length
  console.log(`E${episodes[i].number}: ${blocks} blocks (${playgrounds} playgrounds)`)
}
