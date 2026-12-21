const assert = require('assert');
const { formatQuestion, normalizeAnswer } = require('../server/turkishSuffix');
const {
  GameEngine,
  POINTS_CORRECT_GUESS,
  POINTS_FOOL_PLAYER,
  POINTS_TARGET_KNOWN,
} = require('../server/gameEngine');

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('\n🧪 TUFA Oyun Motoru Testleri\n');

test('Türkçe iyelik ve hal eklerini doğru çekimler', () => {
  assert.strictEqual(formatQuestion('{NAME_IN} en sevdiği yemek?', 'Ahmet'), "Ahmet'in en sevdiği yemek?");
  assert.strictEqual(formatQuestion('{NAME_IN} en sevdiği yemek?', 'Ayşe'), "Ayşe'nin en sevdiği yemek?");
  assert.strictEqual(formatQuestion('{NAME_IN} en sevdiği yemek?', 'Burak'), "Burak'ın en sevdiği yemek?");
  assert.strictEqual(formatQuestion('{NAME_IN} en sevdiği yemek?', 'Umut'), "Umut'un en sevdiği yemek?");
  assert.strictEqual(formatQuestion('{NAME_IN} en sevdiği yemek?', 'Öykü'), "Öykü'nün en sevdiği yemek?");
  assert.strictEqual(formatQuestion('{NAME_DA} ne var?', 'Burak'), "Burak'ta ne var?");
  assert.strictEqual(formatQuestion('{NAME_DA} ne var?', 'Ayşe'), "Ayşe'de ne var?");
  assert.strictEqual(formatQuestion('{NAME_LA} yolculuk', 'Arda'), "Arda'yla yolculuk");
  assert.strictEqual(formatQuestion('{NAME_LA} yolculuk', 'Ahmet'), "Ahmet'le yolculuk");
  assert.strictEqual(formatQuestion('{NAME_I} sinirlendiren', 'Ali'), "Ali'yi sinirlendiren");
});

test('Türkçe büyük/küçük harf, şapka/nokta ve noktalama normalizasyonu', () => {
  assert.strictEqual(normalizeAnswer('İskender Kebap!'), normalizeAnswer('  iskender   kebap '));
  assert.strictEqual(normalizeAnswer('ISPANAK'), normalizeAnswer('ıspanak.'));
  assert.strictEqual(normalizeAnswer('Mantı, yoğurtlu!'), normalizeAnswer('manti yogurtlu'));
  assert.strictEqual(normalizeAnswer('Döner'), normalizeAnswer('doner'));
  assert.strictEqual(normalizeAnswer('Çay'), normalizeAnswer('cay'));
});

test('Hedef oyuncu önce yazdıysa aynı cevabı yazan blöfçüyü engeller ve avatarları korur', () => {
  const engine = new GameEngine();
  const c = engine.createRoom({ hostName: 'Ahmet', hostAvatar: 'detective', socketId: 's1' });
  const j2 = engine.joinRoom({ code: c.room.code, name: 'Burak', avatar: 'octopus', socketId: 's2' });
  const j3 = engine.joinRoom({ code: c.room.code, name: 'Cem', avatar: 'owl', socketId: 's3' });

  assert.strictEqual(c.player.avatar, 'detective');
  assert.strictEqual(j2.player.avatar, 'octopus');
  assert.strictEqual(j3.player.avatar, 'owl');

  engine.updateSettings(c.room.code, c.player.id, { totalRounds: 5 });
  const start = engine.startGame(c.room.code, c.player.id);
  assert.strictEqual(start.ok, true);

  const targetId = c.room.round.targetId;
  const others = [c.player.id, j2.player.id, j3.player.id].filter((id) => id !== targetId);

  // Target submits real answer
  const rTarget = engine.submitAnswer(c.room.code, targetId, 'İskender Kebap');
  assert.strictEqual(rTarget.ok, true);

  // Bluffer 1 tries to submit the exact same answer (different case, Turkish dotless ı & punctuation)
  const rCollision = engine.submitAnswer(c.room.code, others[0], 'ıskender kebap!');
  assert.strictEqual(rCollision.ok, false);
  assert.strictEqual(rCollision.code, 'MATCHES_REAL');
  assert.ok(rCollision.message.includes('başka bir cevap yazınız'));

  // Bluffer 1 submits a valid bluff
  const rBluff1 = engine.submitAnswer(c.room.code, others[0], 'Mantı');
  assert.strictEqual(rBluff1.ok, true);

  // Bluffer 2 tries to duplicate Bluffer 1's bluff (without Turkish ı)
  const rDup = engine.submitAnswer(c.room.code, others[1], 'manti!');
  assert.strictEqual(rDup.ok, false);
  assert.strictEqual(rDup.code, 'DUPLICATE_BLUFF');

  // Bluffer 2 submits a unique bluff -> allReady should be true
  const rBluff2 = engine.submitAnswer(c.room.code, others[1], 'Kokoreç');
  assert.strictEqual(rBluff2.ok, true);
  assert.strictEqual(rBluff2.allReady, true);
});

test('Blöfçü önce yazıp hedef oyuncu sonradan aynı cevabı yazarsa blöfçüyü geri döndürür', () => {
  const engine = new GameEngine();
  const c = engine.createRoom({ hostName: 'Ahmet', hostAvatar: '🦊', socketId: 's1' });
  const j2 = engine.joinRoom({ code: c.room.code, name: 'Burak', avatar: '🐸', socketId: 's2' });
  const j3 = engine.joinRoom({ code: c.room.code, name: 'Cem', avatar: '🐼', socketId: 's3' });

  engine.startGame(c.room.code, c.player.id);
  const targetId = c.room.round.targetId;
  const others = [c.player.id, j2.player.id, j3.player.id].filter((id) => id !== targetId);

  // Bluffer 1 submits BEFORE target
  const rBluff1 = engine.submitAnswer(c.room.code, others[0], 'Lahmacun');
  assert.strictEqual(rBluff1.ok, true);

  // Bluffer 2 submits different bluff
  const rBluff2 = engine.submitAnswer(c.room.code, others[1], 'Adana Dürüm');
  assert.strictEqual(rBluff2.ok, true);

  // Force remaining time < 5s to verify timer extension
  c.room.phaseEndsAt = Date.now() + 4000;

  // Target submits 'lahmacun!' -> must retroactively bounce others[0]
  const rTarget = engine.submitAnswer(c.room.code, targetId, 'lahmacun!');
  assert.strictEqual(rTarget.ok, true);
  assert.deepStrictEqual(rTarget.affectedPlayerIds, [others[0]]);
  assert.strictEqual(rTarget.timerExtended, true);
  assert.strictEqual(rTarget.allReady, false);
  assert.strictEqual(c.room.round.bluffs.has(others[0]), false);
  assert.ok(c.room.round.collidedPlayers.get(others[0]).includes('başka bir cevap yazınız'));

  // Bluffer 1 submits a new bluff -> now allReady!
  const rRetry = engine.submitAnswer(c.room.code, others[0], 'Pide');
  assert.strictEqual(rRetry.ok, true);
  assert.strictEqual(rRetry.allReady, true);
});

test('Oylama, TUFAYA GELDİN tespiti, puanlama ve gizlilik kontrolü', () => {
  const engine = new GameEngine();
  const c = engine.createRoom({ hostName: 'Ali', hostAvatar: '🦊', socketId: 's1' });
  const j2 = engine.joinRoom({ code: c.room.code, name: 'Bora', avatar: '🐸', socketId: 's2' });
  const j3 = engine.joinRoom({ code: c.room.code, name: 'Can', avatar: '🐼', socketId: 's3' });

  engine.updateSettings(c.room.code, c.player.id, { totalRounds: 5 });
  engine.startGame(c.room.code, c.player.id);

  const targetId = c.room.round.targetId;
  const others = [c.player.id, j2.player.id, j3.player.id].filter((id) => id !== targetId);

  engine.submitAnswer(c.room.code, targetId, 'İskender Kebap');
  engine.submitAnswer(c.room.code, others[0], 'ISPANAKLI Börek');
  engine.submitAnswer(c.room.code, others[1], 'TİRAMİSU');

  // Verify every stored answer is fully Turkish-lowercased
  assert.strictEqual(c.room.round.realAnswer, 'iskender kebap');
  assert.strictEqual(c.room.round.bluffs.get(others[0]).text, 'ıspanaklı börek');
  assert.strictEqual(c.room.round.bluffs.get(others[1]).text, 'tiramisu');

  const vPhase = engine.beginVotingPhase(c.room.code);
  assert.strictEqual(vPhase.ok, true);
  assert.strictEqual(c.room.phase, 'voting');

  // Verify client state hides isReal & authors
  const clientView = engine.getClientState(c.room, others[0]);
  for (const opt of clientView.round.options) {
    assert.strictEqual('isReal' in opt, false);
    assert.strictEqual('authorId' in opt, false);
  }

  // Target cannot vote
  const targetVote = engine.submitVote(c.room.code, targetId, 'opt_real');
  assert.strictEqual(targetVote.ok, false);

  // Bluffer 0 cannot vote for their own bluff
  const selfVote = engine.submitVote(c.room.code, others[0], `opt_${others[0]}`);
  assert.strictEqual(selfVote.ok, false);

  // Bluffer 0 votes for real answer -> +1000
  const v1 = engine.submitVote(c.room.code, others[0], 'opt_real');
  assert.strictEqual(v1.ok, true);
  assert.strictEqual(v1.allVoted, false);

  // Bluffer 1 falls for Bluffer 0's bluff -> TUFAYA GELDİN! Bluffer 0 gets +500
  const v2 = engine.submitVote(c.room.code, others[1], `opt_${others[0]}`);
  assert.strictEqual(v2.ok, true);
  assert.strictEqual(v2.allVoted, true);

  engine.beginRevealPhase(c.room.code);
  assert.strictEqual(c.room.phase, 'reveal');

  const pTarget = c.room.players.find((p) => p.id === targetId);
  const p0 = c.room.players.find((p) => p.id === others[0]);
  const p1 = c.room.players.find((p) => p.id === others[1]);

  assert.strictEqual(p0.score, POINTS_CORRECT_GUESS + POINTS_FOOL_PLAYER);
  assert.strictEqual(p1.score, 0);
  assert.strictEqual(pTarget.score, POINTS_TARGET_KNOWN);

  const revealForVictim = engine.getClientState(c.room, others[1]);
  assert.strictEqual(revealForVictim.round.myVerdict.outcome, 'tufalandin');
  assert.strictEqual(revealForVictim.round.myVerdict.headline, 'Tufaya geldin');

  const revealForMaster = engine.getClientState(c.room, others[0]);
  assert.strictEqual(revealForMaster.round.myVerdict.outcome, 'correct');
  assert.strictEqual(revealForMaster.round.myVerdict.fooledNames.length, 1);
});

test('Tüm turlar bittiğinde final ekranı ve ödüller üretilir', () => {
  const engine = new GameEngine();
  const c = engine.createRoom({ hostName: 'Ece', hostAvatar: '🦄', socketId: 's1' });
  engine.addBot(c.room.code, c.player.id);
  engine.addBot(c.room.code, c.player.id);
  engine.updateSettings(c.room.code, c.player.id, { totalRounds: 5 });
  engine.startGame(c.room.code, c.player.id);

  for (let r = 1; r <= 5; r++) {
    assert.strictEqual(c.room.roundNumber, r);
    for (const p of c.room.players) {
      const ans = engine.pickBotAnswer(c.room, p.id);
      engine.submitAnswer(c.room.code, p.id, `${ans} ${r}`);
    }
    engine.beginVotingPhase(c.room.code);
    for (const p of c.room.players) {
      if (p.id === c.room.round.targetId) continue;
      const optId = engine.pickBotVote(c.room, p.id);
      engine.submitVote(c.room.code, p.id, optId);
    }
    engine.beginRevealPhase(c.room.code);
    if (r < 5) {
      const sb = engine.beginScoreboardPhase(c.room.code);
      assert.strictEqual(sb.ok, true);
      assert.strictEqual(c.room.phase, 'scoreboard');
    }
    engine.startNextRound(c.room.code);
  }

  assert.strictEqual(c.room.phase, 'finished');
  const finalState = engine.getClientState(c.room, c.player.id);
  assert.ok(Array.isArray(finalState.awards));

  const lobbyAgain = engine.returnToLobby(c.room.code, c.player.id);
  assert.strictEqual(lobbyAgain.ok, true);
  assert.strictEqual(c.room.phase, 'lobby');
  assert.strictEqual(c.room.players.every((p) => p.score === 0), true);
});

console.log(`\n✅ Tüm ${passed} test başarıyla geçti!\n`);
