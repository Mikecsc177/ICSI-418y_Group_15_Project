// only run npm test:api after starting server pls
require('dotenv').config();
const fs = require('fs');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Habit = require('../src/models/Habit');
const HabitLog = require('../src/models/HabitLog');
const StudySession = require('../src/models/StudySession');
const base = process.env.API_URL || 'http://localhost:5000/api';
const rows = [];
async function call(method, path, body, tok) {
  const res = await fetch(base + path, {
    method,
    // send req return status + body
    headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { s: res.status, d: await res.json().catch(() => ({})) };
}
function check(id, action, expected, observed, ok) {
  rows.push({ id, action, expected, observed, result: ok ? 'PASS' : 'FAIL' });
}

const show = (r) => `${r.s} ${r.d.error || 'ok'}`; // short txt for response

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const t = Date.now();
  const em = `test${t}@example.com`;
  const em2 = `other${t}@example.com`;
  const pw = 'password123';


  try {
    // for accounts
    let r = await call('POST', '/auth/register', { email: em, password: 'short' });
    check('US-01', 'register with 5-character password', '400 error', show(r), r.s === 400);


    r = await call('POST', '/auth/register', { email: em, password: pw });
    check('US-01', 'register with valid email and password', '201 + token', show(r), r.s === 201 && !!r.d.token);
    r = await call('POST', '/auth/register', { email: em, password: pw });
    check('US-01', 'register same email again', '409 error', show(r), r.s === 409);
    r = await call('POST', '/auth/login', { email: em, password: 'wrongpass1' });

    check('US-02', 'login with wrong password', '401 error', show(r), r.s === 401);


    r = await call('POST', '/auth/login', { email: em, password: pw });
    const tok = r.d.token;
    check('US-02', 'login with correct credentials', '200 + token', show(r), r.s === 200 && !!tok);

    // UC-01 for reading habits, then UC-02, then UC-O3
    r = await call('POST', '/habits', { name: 'Read' }, tok);
    const hid = r.d.habit && r.d.habit.id;
    check('UC-01', 'add habit "Read"', '201, habit created', show(r), r.s === 201 && !!hid);
    r = await call('POST', '/habits', { name: '   ' }, tok);
    let l = await call('GET', '/habits', null, tok);
    check('UC-01', 'add habit with blank name', '400, list still has 1 habit',
      `${show(r)}, ${l.d.habits.length} habit(s)`, r.s === 400 && l.d.habits.length === 1);

    r = await call('PUT', `/habits/${hid}`, { name: 'Read Notes' }, tok);
    check('UC-02', 'rename habit to "Read Notes"', '200, new name saved',
      `${show(r)}, name=${r.d.habit && r.d.habit.name}`, r.s === 200 && r.d.habit.name === 'Read Notes');
    r = await call('PUT', `/habits/${hid}`, { name: '' }, tok);
    l = await call('GET', `/habits/${hid}`, null, tok);
    check('UC-02', 'rename habit to blank', '400, old name kept',
      `${show(r)}, name=${l.d.habit.name}`, r.s === 400 && l.d.habit.name === 'Read Notes');


    // UC-3 test
    r = await call('POST', `/habits/${hid}/logs`, { durationMins: 45 }, tok);
    check('UC-03', 'record 45 minutes', '201, total 45', `${show(r)}, total=${r.d.totalMins}`,
      r.s === 201 && r.d.totalMins === 45);

    r = await call('POST', `/habits/${hid}/logs`, { durationMins: 30 }, tok);
    check('UC-03', 'record 30 more minutes', '201, total 75', `${show(r)}, total=${r.d.totalMins}`,
      r.s === 201 && r.d.totalMins === 75);
    r = await call('POST', `/habits/${hid}/logs`, { durationMins: -10 }, tok);
    l = await call('GET', '/habits', null, tok);
    check('UC-03', 'record -10 minutes', '400, total stays 75', `${show(r)}, total=${l.d.habits[0].totalMins}`,
      r.s === 400 && l.d.habits[0].totalMins === 75);

    r = await call('POST', `/habits/${hid}/logs`, { durationMins: 'abc' }, tok);
    check('UC-03', 'record "abc" as duration', '400 error', show(r), r.s === 400);

    // UC-04 view habits
    l = await call('GET', '/habits', null, tok);
    const h = l.d.habits[0];
    check('UC-04', 'view habit list', '1 habit "Read Notes", total 75', `${h.name}, total=${h.totalMins}`,
      l.d.habits.length === 1 && h.name === 'Read Notes' && h.totalMins === 75);

    r = await call('POST', '/auth/register', { email: em2, password: pw });
    const tok2 = r.d.token;
    l = await call('GET', '/habits', null, tok2);
    check('UC-04', 'new account views habit list', '200, empty list (other user\'s habit not shown)',
      `${l.s}, ${l.d.habits.length} habit(s)`, l.s === 200 && l.d.habits.length === 0);

    // UC-05 timer
    r = await call('POST', '/timer/sessions', { mode: 'focus', plannedMins: 25 }, tok);
    const sid = r.d.session && r.d.session._id;
    check('UC-05', 'start 25 min focus session', '201, status in_progress',
      `${show(r)}, ${r.d.session && r.d.session.status}`, r.s === 201 && r.d.session.status === 'in_progress');

    r = await call('PATCH', `/timer/sessions/${sid}/end`, { status: 'completed', actualMins: 25 }, tok);
    check('UC-05', 'finish session', '200, completed, 25 min',
      `${show(r)}, ${r.d.session && r.d.session.status}`, r.s === 200 && r.d.session.status === 'completed');

    r = await call('POST', '/timer/sessions', { mode: 'focus', plannedMins: 0 }, tok);
    check('UC-05', 'start sesh with 0 minutes', '400 error', show(r), r.s === 400);

    r = await call('POST', '/timer/sessions', { mode: 'bogus', plannedMins: 25 }, tok);
    check('UC-05', 'start sesh with invalid mode', '400 error', show(r), r.s === 400);

    l = await call('GET', '/habits', null, tok);
    check('UC-05', 'habit total after using timer', 'still 75 (timer shouold be independent)',
      `total=${l.d.habits[0].totalMins}`, l.d.habits[0].totalMins === 75);

    // NFR-05 reliability test
    r = await call('POST', '/auth/login', { email: em, password: pw });
    l = await call('GET', '/habits', null, r.d.token);
    check('NFR-05', 'log in again after earlier session', 'habit + total 75 still saved',
      `${l.d.habits[0].name}, total=${l.d.habits[0].totalMins}`, l.d.habits[0].totalMins === 75);

    // NFR-02 security
    r = await call('GET', '/habits');
    check('NFR-02', 'view habits with no login', '401', show(r), r.s === 401);
    r = await call('GET', '/habits', null, 'not.a.token');
    check('NFR-02', 'view habits with fake token', '401', show(r), r.s === 401);
    r = await call('GET', `/habits/${hid}`, null, tok2);
    check('NFR-02', 'other user opens my habit by id', '404', show(r), r.s === 404);


    const u = await User.findOne({ email: em });
    check('NFR-02', 'password stored in database', 'hashed, not plain text',
      `starts with ${u.passwordHash.slice(0, 4)}`, u.passwordHash.startsWith('$2') && u.passwordHash !== pw);


    // perf test
    await Habit.insertMany(Array.from({ length: 99 }, (_, i) => ({ user: u._id, name: `Habit ${i}` })));
    let fast = 0, sum = 0, max = 0;
    for (let i = 0; i < 20; i++) {
      const t0 = performance.now();
      l = await call('GET', '/habits', null, tok);
      const ms = performance.now() - t0;
      sum += ms;
      // could probably change these for more extreme tests should still cover NFR-01
      max = Math.max(max, ms);
      if (ms < 2000) fast++;
    }

    check('NFR-01', 'list 100 habits, 20 requests', '19+ of 20 under 2000 ms',
      `${fast}/20 under 2s, avg ${Math.round(sum / 20)} ms, max ${Math.round(max)} ms`,
      l.d.habits.length === 100 && fast >= 19);
  } catch (err) {
    console.error('Test run crashed:', err.message, '(is the server running?)');
    process.exitCode = 1;
  } finally {
    // remove temp data
    const ids = (await User.find({ email: { $in: [em, em2] } })).map((x) => x._id);
    await Promise.all([
      HabitLog.deleteMany({ user: { $in: ids } }),
      Habit.deleteMany({ user: { $in: ids } }),
      StudySession.deleteMany({ user: { $in: ids } }),
      User.deleteMany({ _id: { $in: ids } }),
    ]);
    await mongoose.disconnect();
  }
  console.table(rows);
  const bad = rows.filter((x) => x.result === 'FAIL').length;
  console.log(`${rows.length - bad}/${rows.length} passed`);
  /* x would be each test object
  take array of test result then go into markdown table */
  const md = ['| ID | Action | Expected | Observed | Result |', '|---|---|---|---|---|']
    .concat(rows.map((x) => `| ${x.id} | ${x.action} | ${x.expected} | ${x.observed} | ${x.result} |`)) // format properties after looping through x
    .join('\n');
  fs.writeFileSync('test-results.md', md + '\n');
  console.log('Saved test-results.md');

  
  if (bad) process.exitCode = 1; // bad flag = failed tests
}
run();
