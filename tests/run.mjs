import { runSelfTests } from '../src/qa/self-tests.js';
const result=runSelfTests();
for(const t of result.results) console.log(`${t.passed?'PASS':'FAIL'} ${t.name}${t.error?' — '+t.error:''}`);
console.log(`${result.passed}/${result.total} passed`);
if(result.total<19||result.passed!==result.total) process.exitCode=1;
