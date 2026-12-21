const crypto = require('crypto');
const { QUESTIONS, shuffle } = require('./questions');
const { formatQuestion, normalizeAnswer, toTurkishLower } = require('./turkishSuffix');

const POINTS_CORRECT_GUESS = 1000;
const POINTS_FOOL_PLAYER = 500;
const POINTS_TARGET_KNOWN = 250;

const MIN_PLAYERS = 3;
const MAX_PLAYERS = 12;

const AVATARS = [
  'fox',
  'cat',
  'frog',
  'owl',
  'bear',
  'ghost',
  'alien',
  'bot',
  'detective',
  'shades',
  'cactus',
  'octopus',
];
const BOT_PROFILES = [
  { name: 'Kaan (Bot)', avatar: 'fox' },
  { name: 'Zeynep (Bot)', avatar: 'cat' },
  { name: 'Mert (Bot)', avatar: 'frog' },
  { name: 'Selin (Bot)', avatar: 'owl' },
  { name: 'Emir (Bot)', avatar: 'bear' },
];

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(existingRooms) {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
    }
    if (!existingRooms.has(code)) return code;
  }
  return crypto.randomBytes(2).toString('hex').toUpperCase();
}

function generateId(prefix = 'p') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

class GameEngine {
  constructor() {
    this.rooms = new Map();
  }

  createRoom({ hostName, hostAvatar, socketId }) {
    const cleanName = String(hostName || '').trim().slice(0, 18);
    if (!cleanName) {
      return { ok: false, message: 'Lütfen bir takma ad yaz.' };
    }

    const code = generateRoomCode(this.rooms);
    const playerId = generateId('pl');
    const avatar = AVATARS.includes(hostAvatar) ? hostAvatar : AVATARS[0];

    const host = {
      id: playerId,
      socketId,
      name: cleanName,
      avatar,
      score: 0,
      isBot: false,
      connected: true,
      stats: {
        fooledOthers: 0,
        correctGuesses: 0,
        gotFooled: 0,
      },
    };

    const room = {
      code,
      hostId: playerId,
      phase: 'lobby', // lobby | writing | voting | reveal | finished
      players: [host],
      settings: {
        totalRounds: 10,
        writeSeconds: 45,
        voteSeconds: 30,
      },
      questionDeck: [],
      targetQueue: [],
      roundNumber: 0,
      round: null,
      phaseEndsAt: null,
      createdAt: Date.now(),
    };

    this.rooms.set(code, room);
    return { ok: true, room, player: host };
  }

  getRoom(code) {
    if (!code) return null;
    return this.rooms.get(String(code).trim().toUpperCase()) || null;
  }

  joinRoom({ code, name, avatar, socketId, playerId }) {
    const room = this.getRoom(code);
    if (!room) {
      return { ok: false, message: 'Bu kodla bir oda bulunamadı.' };
    }

    // Reconnection by playerId
    if (playerId) {
      const existing = room.players.find((p) => p.id === playerId && !p.isBot);
      if (existing) {
        existing.socketId = socketId;
        existing.connected = true;
        return { ok: true, room, player: existing, reconnected: true };
      }
    }

    if (room.phase !== 'lobby') {
      return { ok: false, message: 'Oyun çoktan başladı! Yeni turda katılabilirsin.' };
    }

    if (room.players.length >= MAX_PLAYERS) {
      return { ok: false, message: `Oda dolu (en fazla ${MAX_PLAYERS} oyuncu).` };
    }

    const cleanName = String(name || '').trim().slice(0, 18);
    if (!cleanName) {
      return { ok: false, message: 'Lütfen bir takma ad yaz.' };
    }

    const duplicateName = room.players.some(
      (p) => normalizeAnswer(p.name) === normalizeAnswer(cleanName)
    );
    if (duplicateName) {
      return { ok: false, message: 'Bu isim odada zaten kullanılıyor, başka bir isim seç.' };
    }

    const chosenAvatar = AVATARS.includes(avatar)
      ? avatar
      : AVATARS[room.players.length % AVATARS.length];

    const player = {
      id: generateId('pl'),
      socketId,
      name: cleanName,
      avatar: chosenAvatar,
      score: 0,
      isBot: false,
      connected: true,
      stats: {
        fooledOthers: 0,
        correctGuesses: 0,
        gotFooled: 0,
      },
    };

    room.players.push(player);
    return { ok: true, room, player, reconnected: false };
  }

  addBot(code, requesterId) {
    const room = this.getRoom(code);
    if (!room) return { ok: false, message: 'Oda bulunamadı.' };
    if (room.hostId !== requesterId) return { ok: false, message: 'Sadece oda kurucusu bot ekleyebilir.' };
    if (room.phase !== 'lobby') return { ok: false, message: 'Sadece lobide bot eklenebilir.' };
    if (room.players.length >= MAX_PLAYERS) return { ok: false, message: 'Oda dolu.' };

    const usedNames = new Set(room.players.map((p) => p.name));
    const profile = BOT_PROFILES.find((b) => !usedNames.has(b.name)) || {
      name: `Bot ${room.players.length + 1}`,
      avatar: AVATARS[room.players.length % AVATARS.length],
    };

    const bot = {
      id: generateId('bot'),
      socketId: null,
      name: profile.name,
      avatar: profile.avatar,
      score: 0,
      isBot: true,
      connected: true,
      stats: {
        fooledOthers: 0,
        correctGuesses: 0,
        gotFooled: 0,
      },
    };

    room.players.push(bot);
    return { ok: true, room, bot };
  }

  removePlayer(code, requesterId, targetPlayerId) {
    const room = this.getRoom(code);
    if (!room) return { ok: false, message: 'Oda bulunamadı.' };
    if (room.hostId !== requesterId && requesterId !== targetPlayerId) {
      return { ok: false, message: 'Yetkin yok.' };
    }
    const idx = room.players.findIndex((p) => p.id === targetPlayerId);
    if (idx === -1) return { ok: false, message: 'Oyuncu bulunamadı.' };

    const [removed] = room.players.splice(idx, 1);

    // Reassign host if needed
    if (room.hostId === removed.id) {
      const nextHuman = room.players.find((p) => !p.isBot && p.connected) || room.players.find((p) => !p.isBot);
      if (nextHuman) {
        room.hostId = nextHuman.id;
      } else {
        this.rooms.delete(code);
        return { ok: true, roomDeleted: true };
      }
    }

    return { ok: true, room, removed };
  }

  markDisconnected(socketId) {
    for (const room of this.rooms.values()) {
      const player = room.players.find((p) => p.socketId === socketId);
      if (player) {
        player.connected = false;
        player.socketId = null;

        // If host disconnected in lobby and another connected human exists, transfer host
        if (room.hostId === player.id) {
          const nextHost = room.players.find((p) => !p.isBot && p.connected);
          if (nextHost) {
            room.hostId = nextHost.id;
          }
        }
        return { room, player };
      }
    }
    return null;
  }

  updateSettings(code, requesterId, partial) {
    const room = this.getRoom(code);
    if (!room) return { ok: false, message: 'Oda bulunamadı.' };
    if (room.hostId !== requesterId) return { ok: false, message: 'Sadece oda kurucusu ayarları değiştirebilir.' };
    if (room.phase !== 'lobby') return { ok: false, message: 'Ayarlar sadece lobide değiştirilebilir.' };

    const allowedRounds = [5, 10, 15, 20];
    const allowedWrite = [30, 45, 60, 90];
    const allowedVote = [20, 30, 45];

    if (allowedRounds.includes(Number(partial.totalRounds))) {
      room.settings.totalRounds = Number(partial.totalRounds);
    }
    if (allowedWrite.includes(Number(partial.writeSeconds))) {
      room.settings.writeSeconds = Number(partial.writeSeconds);
    }
    if (allowedVote.includes(Number(partial.voteSeconds))) {
      room.settings.voteSeconds = Number(partial.voteSeconds);
    }

    return { ok: true, room };
  }

  startGame(code, requesterId) {
    const room = this.getRoom(code);
    if (!room) return { ok: false, message: 'Oda bulunamadı.' };
    if (room.hostId !== requesterId) return { ok: false, message: 'Oyunu sadece oda kurucusu başlatabilir.' };
    if (room.players.length < MIN_PLAYERS) {
      return {
        ok: false,
        message: `Başlamak için en az ${MIN_PLAYERS} oyuncu gerekli (test etmek için bot ekleyebilirsin!).`,
      };
    }

    // Reset scores and stats
    for (const p of room.players) {
      p.score = 0;
      p.stats = { fooledOthers: 0, correctGuesses: 0, gotFooled: 0 };
    }

    room.questionDeck = shuffle(QUESTIONS);
    room.targetQueue = this._buildTargetQueue(room.players, room.settings.totalRounds);
    room.roundNumber = 0;

    return this.startNextRound(code);
  }

  _buildTargetQueue(players, totalRounds) {
    const queue = [];
    let lastTargetId = null;
    while (queue.length < totalRounds) {
      let cycle = shuffle(players.map((p) => p.id));
      if (cycle.length > 1 && cycle[0] === lastTargetId) {
        [cycle[0], cycle[1]] = [cycle[1], cycle[0]];
      }
      for (const id of cycle) {
        if (queue.length < totalRounds) {
          queue.push(id);
          lastTargetId = id;
        }
      }
    }
    return queue;
  }

  startNextRound(code) {
    const room = this.getRoom(code);
    if (!room) return { ok: false, message: 'Oda bulunamadı.' };

    if (room.roundNumber >= room.settings.totalRounds) {
      room.phase = 'finished';
      room.round = null;
      room.phaseEndsAt = null;
      return { ok: true, room, finished: true };
    }

    room.roundNumber += 1;

    // Pick next target player (fallback to any active player if target left)
    let targetId = room.targetQueue[room.roundNumber - 1];
    let target = room.players.find((p) => p.id === targetId && (p.connected || p.isBot));
    if (!target) {
      target = room.players.find((p) => p.connected || p.isBot) || room.players[0];
    }

    if (room.questionDeck.length === 0) {
      room.questionDeck = shuffle(QUESTIONS);
    }
    const question = room.questionDeck.pop();
    const formattedText = formatQuestion(question.template, target.name);

    room.phase = 'writing';
    room.phaseEndsAt = Date.now() + room.settings.writeSeconds * 1000;
    room.round = {
      number: room.roundNumber,
      targetId: target.id,
      targetName: target.name,
      targetAvatar: target.avatar,
      questionId: question.id,
      questionText: formattedText,
      placeholder: question.placeholder,
      botAnswers: question.botAnswers || [],
      realAnswer: null,
      realAnswerNorm: null,
      bluffs: new Map(), // playerId -> { text, norm }
      collidedPlayers: new Map(), // playerId -> notice string
      graceExtended: false,
      allVoted: false,
      options: [], // populated at voting phase
      votes: new Map(), // voterId -> optionId
      revealSummary: null,
    };

    return { ok: true, room, finished: false };
  }

  submitAnswer(code, playerId, rawText) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'writing' || !room.round) {
      return { ok: false, code: 'WRONG_PHASE', message: 'Şu an cevap yazma aşamasında değiliz.' };
    }

    const player = room.players.find((p) => p.id === playerId);
    if (!player) {
      return { ok: false, code: 'NOT_IN_ROOM', message: 'Odada değilsin.' };
    }

    const cleaned = toTurkishLower(String(rawText || '').replace(/\s+/g, ' ').trim());
    if (!cleaned) {
      return { ok: false, code: 'EMPTY', message: 'Boş cevap gönderemezsin!' };
    }
    if (cleaned.length > 80) {
      return { ok: false, code: 'TOO_LONG', message: 'Cevabın en fazla 80 karakter olabilir.' };
    }

    const norm = normalizeAnswer(cleaned);
    if (!norm) {
      return { ok: false, code: 'INVALID', message: 'Lütfen harf veya rakam içeren bir cevap yaz.' };
    }

    const round = room.round;

    // Case 1: Target player submits the REAL answer
    if (playerId === round.targetId) {
      if (round.realAnswer !== null) {
        return { ok: false, code: 'ALREADY_SUBMITTED', message: 'Gerçek cevabını zaten gönderdin!' };
      }

      round.realAnswer = cleaned;
      round.realAnswerNorm = norm;

      // Retroactive check: did any bluffer already type this exact answer?
      const affectedPlayerIds = [];
      for (const [blufferId, bluff] of round.bluffs.entries()) {
        if (bluff.norm === norm) {
          round.bluffs.delete(blufferId);
          round.collidedPlayers.set(
            blufferId,
            'Doğru cevabı yazdınız. Lütfen başka bir cevap yazınız'
          );
          affectedPlayerIds.push(blufferId);
        }
      }

      // If someone got bounced back late in the round, give them at least 15s to write a new bluff
      let timerExtended = false;
      if (affectedPlayerIds.length > 0 && room.phaseEndsAt) {
        const remainingMs = room.phaseEndsAt - Date.now();
        if (remainingMs < 15000) {
          room.phaseEndsAt = Date.now() + 15000;
          timerExtended = true;
        }
      }

      const allReady = this._areAllAnswersIn(room);
      return {
        ok: true,
        isTarget: true,
        affectedPlayerIds,
        timerExtended,
        allReady,
        room,
      };
    }

    // Case 2: Non-target player submits a FAKE bluff answer
    if (round.bluffs.has(playerId)) {
      return { ok: false, code: 'ALREADY_SUBMITTED', message: 'Yalanını zaten gönderdin!' };
    }

    // Check against target player's real answer (if target already submitted)
    if (round.realAnswerNorm && norm === round.realAnswerNorm) {
      return {
        ok: false,
        code: 'MATCHES_REAL',
        message: 'Doğru cevabı yazdınız. Lütfen başka bir cevap yazınız',
      };
    }

    // Check against other bluffers' answers
    for (const [otherId, bluff] of round.bluffs.entries()) {
      if (otherId !== playerId && bluff.norm === norm) {
        return {
          ok: false,
          code: 'DUPLICATE_BLUFF',
          message: 'Bu cevabı başka bir oyuncu zaten yazdı. Lütfen başka bir cevap yazınız',
        };
      }
    }

    round.bluffs.set(playerId, { text: cleaned, norm });
    round.collidedPlayers.delete(playerId);

    const allReady = this._areAllAnswersIn(room);
    return {
      ok: true,
      isTarget: false,
      affectedPlayerIds: [],
      timerExtended: false,
      allReady,
      room,
    };
  }

  _areAllAnswersIn(room) {
    const round = room.round;
    if (!round || !round.realAnswer) return false;
    const expectedBluffers = room.players.filter(
      (p) => p.id !== round.targetId && (p.connected || p.isBot)
    );
    return expectedBluffers.every((p) => round.bluffs.has(p.id));
  }

  /**
   * Transitions from writing -> voting.
   * If target didn't answer yet and grace hasn't been used, returns { needsGrace: true }.
   * If target still didn't answer after grace, skips round and returns { skipped: true }.
   */
  beginVotingPhase(code, { fromTimer = false } = {}) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'writing' || !room.round) {
      return { ok: false };
    }

    const round = room.round;

    if (!round.realAnswer) {
      if (fromTimer && !round.graceExtended) {
        round.graceExtended = true;
        room.phaseEndsAt = Date.now() + 15000;
        return { ok: true, needsGrace: true, room };
      }
      return { ok: true, skipped: true, room };
    }

    const options = [
      {
        id: 'opt_real',
        text: round.realAnswer,
        isReal: true,
        authorId: round.targetId,
        authorName: round.targetName,
        authorAvatar: round.targetAvatar,
      },
    ];

    for (const [blufferId, bluff] of round.bluffs.entries()) {
      // Extra safety guard against exact match
      if (bluff.norm === round.realAnswerNorm) continue;
      const author = room.players.find((p) => p.id === blufferId);
      options.push({
        id: `opt_${blufferId}`,
        text: bluff.text,
        isReal: false,
        authorId: blufferId,
        authorName: author ? author.name : 'Oyuncu',
        authorAvatar: author ? author.avatar : 'ghost',
      });
    }

    // If nobody managed to submit a bluff before timeout, add 2 house decoys so voting is still fun
    if (options.length < 2) {
      const usedNorms = new Set(options.map((o) => normalizeAnswer(o.text)));
      let added = 0;
      for (const candidate of shuffle(round.botAnswers)) {
        const cNorm = normalizeAnswer(candidate);
        if (!usedNorms.has(cNorm)) {
          usedNorms.add(cNorm);
          options.push({
            id: `opt_house_${added}`,
            text: toTurkishLower(candidate),
            isReal: false,
            authorId: null,
            authorName: 'TUFA sistemi',
            authorAvatar: 'bot',
          });
          added += 1;
          if (added >= 2) break;
        }
      }
    }

    round.options = shuffle(options);
    round.votes = new Map();
    round.allVoted = false;
    room.phase = 'voting';
    room.phaseEndsAt = Date.now() + room.settings.voteSeconds * 1000;

    return { ok: true, room };
  }

  submitVote(code, voterId, optionId) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'voting' || !room.round) {
      return { ok: false, message: 'Şu an oylama aşamasında değiliz.' };
    }

    const round = room.round;
    if (voterId === round.targetId) {
      return { ok: false, message: 'Kendi sorunda oy kullanamazsın, arkadaşlarını izle!' };
    }

    const voter = room.players.find((p) => p.id === voterId);
    if (!voter) {
      return { ok: false, message: 'Odada değilsin.' };
    }

    if (round.votes.has(voterId)) {
      return { ok: false, message: 'Oyunu zaten kullandın!' };
    }

    const option = round.options.find((o) => o.id === optionId);
    if (!option) {
      return { ok: false, message: 'Geçersiz seçenek.' };
    }

    if (!option.isReal && option.authorId === voterId) {
      return { ok: false, message: 'Kendi uydurduğun cevaba oy veremezsin!' };
    }

    round.votes.set(voterId, optionId);

    const eligibleVoters = room.players.filter(
      (p) => p.id !== round.targetId && (p.connected || p.isBot)
    );
    const allVoted = eligibleVoters.every((p) => round.votes.has(p.id));
    if (allVoted) {
      round.allVoted = true;
    }

    return { ok: true, allVoted, room };
  }

  beginRevealPhase(code) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'voting' || !room.round) {
      return { ok: false };
    }

    const round = room.round;
    const roundPoints = new Map();
    for (const p of room.players) {
      roundPoints.set(p.id, 0);
    }

    const optionBreakdown = round.options.map((opt) => ({
      ...opt,
      voters: [],
    }));
    const optionMap = new Map(optionBreakdown.map((o) => [o.id, o]));

    const personalVerdicts = {}; // playerId -> verdict object
    const fooledByAuthor = new Map(); // authorId -> Array<{ voterId, voterName, voterAvatar }>
    let correctCount = 0;

    for (const [voterId, optionId] of round.votes.entries()) {
      const voter = room.players.find((p) => p.id === voterId);
      const opt = optionMap.get(optionId);
      if (!voter || !opt) continue;

      opt.voters.push({
        id: voter.id,
        name: voter.name,
        avatar: voter.avatar,
      });

      if (opt.isReal) {
        correctCount += 1;
        voter.score += POINTS_CORRECT_GUESS;
        voter.stats.correctGuesses += 1;
        roundPoints.set(voter.id, (roundPoints.get(voter.id) || 0) + POINTS_CORRECT_GUESS);

        personalVerdicts[voter.id] = {
          outcome: 'correct',
          headline: 'Tufaya düşmedin',
          detail: `${round.targetName} cevabını doğru bildin`,
          pointsFromGuess: POINTS_CORRECT_GUESS,
          fooledNames: [],
          pointsFromBluffs: 0,
        };
      } else {
        voter.stats.gotFooled += 1;
        if (opt.authorId) {
          const author = room.players.find((p) => p.id === opt.authorId);
          if (author) {
            author.score += POINTS_FOOL_PLAYER;
            author.stats.fooledOthers += 1;
            roundPoints.set(author.id, (roundPoints.get(author.id) || 0) + POINTS_FOOL_PLAYER);
            if (!fooledByAuthor.has(author.id)) {
              fooledByAuthor.set(author.id, []);
            }
            fooledByAuthor.get(author.id).push({
              id: voter.id,
              name: voter.name,
              avatar: voter.avatar,
            });
          }
        }

        personalVerdicts[voter.id] = {
          outcome: 'tufalandin',
          headline: 'Tufaya geldin',
          detail: `${opt.authorName} seni "${opt.text}" cevabıyla tufaya düşürdü`,
          fooledByName: opt.authorName,
          fooledByAvatar: opt.authorAvatar,
          pickedText: opt.text,
          pointsFromGuess: 0,
          fooledNames: [],
          pointsFromBluffs: 0,
        };
      }
    }

    // Target player bonus for friends who know them
    const target = room.players.find((p) => p.id === round.targetId);
    if (target) {
      const targetBonus = correctCount * POINTS_TARGET_KNOWN;
      target.score += targetBonus;
      roundPoints.set(target.id, (roundPoints.get(target.id) || 0) + targetBonus);
      personalVerdicts[target.id] = {
        outcome: 'target',
        headline: correctCount > 0 ? `${correctCount} arkadaşın seni tanıdı` : 'Kimse seni bilemedi',
        detail:
          correctCount > 0
            ? `Gerçek cevabın "${round.realAnswer}" doğru tahmin edildi (+${targetBonus} puan)`
            : `Herkes tufaya düştü. Gerçek cevabın "${round.realAnswer}" idi`,
        pointsFromGuess: targetBonus,
        fooledNames: [],
        pointsFromBluffs: 0,
      };
    }

    // Attach bluff earnings & handle players who didn't vote
    for (const p of room.players) {
      if (!personalVerdicts[p.id]) {
        personalVerdicts[p.id] = {
          outcome: 'missed',
          headline: 'Süre doldu',
          detail: 'Bu turda oy kullanamadın',
          pointsFromGuess: 0,
          fooledNames: [],
          pointsFromBluffs: 0,
        };
      }
      const victims = fooledByAuthor.get(p.id) || [];
      if (victims.length > 0) {
        personalVerdicts[p.id].fooledNames = victims.map((v) => v.name);
        personalVerdicts[p.id].pointsFromBluffs = victims.length * POINTS_FOOL_PLAYER;
      }
      personalVerdicts[p.id].totalRoundPoints = roundPoints.get(p.id) || 0;
    }

    // Sort reveal options: bluffs with voters first, then real answer last (dramatic!), or clear order
    optionBreakdown.sort((a, b) => {
      if (a.isReal !== b.isReal) return a.isReal ? 1 : -1;
      return b.voters.length - a.voters.length;
    });

    round.revealSummary = {
      options: optionBreakdown,
      personalVerdicts,
      roundPoints: Object.fromEntries(roundPoints.entries()),
      correctCount,
    };

    room.phase = 'reveal';
    room.phaseEndsAt = null; // Host advances to scoreboard

    return { ok: true, room };
  }

  beginScoreboardPhase(code) {
    const room = this.getRoom(code);
    if (!room || room.phase !== 'reveal' || !room.round) {
      return { ok: false };
    }

    room.phase = 'scoreboard';
    room.phaseEndsAt = null;
    return { ok: true, room };
  }

  returnToLobby(code, requesterId) {
    const room = this.getRoom(code);
    if (!room) return { ok: false, message: 'Oda bulunamadı.' };
    if (room.hostId !== requesterId) return { ok: false, message: 'Sadece oda kurucusu yeni oyun açabilir.' };

    room.phase = 'lobby';
    room.round = null;
    room.roundNumber = 0;
    room.phaseEndsAt = null;
    for (const p of room.players) {
      p.score = 0;
      p.stats = { fooledOthers: 0, correctGuesses: 0, gotFooled: 0 };
    }
    return { ok: true, room };
  }

  /**
   * Generates a bot answer that avoids colliding with existing answers.
   */
  pickBotAnswer(room, botId) {
    const round = room.round;
    if (!round) return 'Bilinmiyor';

    const usedNorms = new Set();
    if (round.realAnswerNorm && botId !== round.targetId) {
      usedNorms.add(round.realAnswerNorm);
    }
    for (const bluff of round.bluffs.values()) {
      usedNorms.add(bluff.norm);
    }

    for (const ans of shuffle(round.botAnswers)) {
      if (!usedNorms.has(normalizeAnswer(ans))) {
        return ans;
      }
    }
    return `Sürpriz cevap ${Math.floor(Math.random() * 90 + 10)}`;
  }

  /**
   * Picks a valid option for a bot voter (never its own bluff).
   */
  pickBotVote(room, botId) {
    const round = room.round;
    if (!round) return null;
    const valid = round.options.filter((o) => o.isReal || o.authorId !== botId);
    if (valid.length === 0) return null;
    return valid[Math.floor(Math.random() * valid.length)].id;
  }

  /**
   * Produces a tailored, cheat-proof state snapshot for a specific player.
   */
  getClientState(room, viewerId) {
    const sortedPlayers = [...room.players]
      .sort((a, b) => b.score - a.score)
      .map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        isBot: p.isBot,
        connected: p.connected,
        isHost: p.id === room.hostId,
        stats: p.stats,
      }));

    const base = {
      code: room.code,
      phase: room.phase,
      hostId: room.hostId,
      selfId: viewerId,
      isHost: viewerId === room.hostId,
      settings: room.settings,
      roundNumber: room.roundNumber,
      totalRounds: room.settings.totalRounds,
      phaseEndsAt: room.phaseEndsAt,
      serverNow: Date.now(),
      players: sortedPlayers,
      minPlayers: MIN_PLAYERS,
      avatars: AVATARS,
    };

    if (room.phase === 'writing' && room.round) {
      const r = room.round;
      const isTarget = viewerId === r.targetId;
      const submittedIds = [];
      if (r.realAnswer) submittedIds.push(r.targetId);
      for (const id of r.bluffs.keys()) submittedIds.push(id);

      const mySubmitted = isTarget ? r.realAnswer !== null : r.bluffs.has(viewerId);
      const myAnswerText = isTarget
        ? r.realAnswer
        : r.bluffs.get(viewerId)?.text || null;

      base.round = {
        number: r.number,
        targetId: r.targetId,
        targetName: r.targetName,
        targetAvatar: r.targetAvatar,
        questionText: r.questionText,
        placeholder: r.placeholder,
        isTarget,
        mySubmitted,
        myAnswerText,
        collisionNotice: r.collidedPlayers.get(viewerId) || null,
        submittedIds,
        graceExtended: r.graceExtended,
      };
    }

    if (room.phase === 'voting' && room.round) {
      const r = room.round;
      const isTarget = viewerId === r.targetId;
      base.round = {
        number: r.number,
        targetId: r.targetId,
        targetName: r.targetName,
        targetAvatar: r.targetAvatar,
        questionText: r.questionText,
        isTarget,
        allVoted: Boolean(r.allVoted),
        myVoteOptionId: r.votes.get(viewerId) || null,
        votedIds: Array.from(r.votes.keys()),
        // Never leak isReal or other authors during voting! Only tell viewer which card is their own bluff.
        options: r.options.map((o) => ({
          id: o.id,
          text: o.text,
          isMine: !o.isReal && o.authorId === viewerId,
        })),
      };
    }

    if (room.phase === 'reveal' && room.round && room.round.revealSummary) {
      const r = room.round;
      base.round = {
        number: r.number,
        targetId: r.targetId,
        targetName: r.targetName,
        targetAvatar: r.targetAvatar,
        questionText: r.questionText,
        isTarget: viewerId === r.targetId,
        realAnswer: r.realAnswer,
        options: r.revealSummary.options,
        myVerdict: r.revealSummary.personalVerdicts[viewerId] || null,
        roundPoints: r.revealSummary.roundPoints,
        isLastRound: room.roundNumber >= room.settings.totalRounds,
      };
    }

    if (room.phase === 'scoreboard' && room.round && room.round.revealSummary) {
      const r = room.round;
      base.round = {
        number: r.number,
        targetName: r.targetName,
        roundPoints: r.revealSummary.roundPoints,
        isLastRound: room.roundNumber >= room.settings.totalRounds,
      };
    }

    if (room.phase === 'finished') {
      base.awards = this._computeAwards(room.players);
    }

    return base;
  }

  _computeAwards(players) {
    if (!players.length) return [];
    const awards = [];

    const topFooler = [...players].sort((a, b) => b.stats.fooledOthers - a.stats.fooledOthers)[0];
    if (topFooler && topFooler.stats.fooledOthers > 0) {
      awards.push({
        icon: 'sparkles',
        title: 'Tufa ustası',
        playerName: topFooler.name,
        playerAvatar: topFooler.avatar,
        desc: `${topFooler.stats.fooledOthers} kez arkadaşlarını tufaya düşürdü`,
      });
    }

    const topDetective = [...players].sort((a, b) => b.stats.correctGuesses - a.stats.correctGuesses)[0];
    if (topDetective && topDetective.stats.correctGuesses > 0) {
      awards.push({
        icon: 'search',
        title: 'Grup dedektifi',
        playerName: topDetective.name,
        playerAvatar: topDetective.avatar,
        desc: `${topDetective.stats.correctGuesses} kez gerçek cevabı bildi`,
      });
    }

    const topVictim = [...players].sort((a, b) => b.stats.gotFooled - a.stats.gotFooled)[0];
    if (topVictim && topVictim.stats.gotFooled > 0) {
      awards.push({
        icon: 'alert',
        title: 'Tufa mıknatısı',
        playerName: topVictim.name,
        playerAvatar: topVictim.avatar,
        desc: `${topVictim.stats.gotFooled} kez arkadaşlarının yalanını seçti`,
      });
    }

    return awards;
  }
}

module.exports = {
  GameEngine,
  POINTS_CORRECT_GUESS,
  POINTS_FOOL_PLAYER,
  POINTS_TARGET_KNOWN,
  MIN_PLAYERS,
  MAX_PLAYERS,
  AVATARS,
};
