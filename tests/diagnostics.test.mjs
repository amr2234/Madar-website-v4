import test from 'node:test';
import assert from 'node:assert/strict';
import {requestDiagnostic} from '../src/diagnostics.js';
import {session} from '../src/admin/auth.js';

test('database diagnostics identify a missing table through wrapped causes',()=>{
  const error=Object.assign(new Error('Wrapper',{cause:new Error('D1_ERROR: no such table: sessions: SQLITE_ERROR')}),{stage:'admin_session'});
  assert.deepEqual(requestDiagnostic(error,'/admin/'),{path:'/admin/',stage:'admin_session',errorType:'Error',reason:'missing_table',table:'sessions'});
});
test('diagnostics identify missing columns and redact arbitrary exception contents',()=>{
  assert.equal(requestDiagnostic(new Error('D1_ERROR: no such column: expires_at'),'/admin/').column,'expires_at');
  const privateValue='private-test-value';
  const diagnostic=requestDiagnostic(new Error('Database failed with '+privateValue),'/admin/');
  assert.equal(diagnostic.reason,'unclassified');
  assert.ok(!JSON.stringify(diagnostic).includes(privateValue));
});
test('database error classification does not include SQL parameter contents',()=>{
  const diagnostic=requestDiagnostic(new Error('D1_ERROR: query failed with private-test-value'),'/admin/');
  assert.equal(diagnostic.code,'D1_ERROR');
  assert.ok(!JSON.stringify(diagnostic).includes('private-test-value'));
});
test('failed session lookup is identified without treating it as a logged-out session',async()=>{
  const db={prepare(){throw new Error('D1_ERROR: no such table: sessions');}};
  const request=new Request('https://madar.test/admin/',{headers:{Cookie:'madar_admin='+'a'.repeat(64)}});
  await assert.rejects(session(request,db),error=>error.stage==='admin_session' && requestDiagnostic(error,'/admin/').table==='sessions');
});
