const path = require('path');
const os = require('os');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { GameEngine, AVATARS } = require('./gameEngine');

const PORT = Number(process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

const engine = new GameEngine();
const roomTimers = new Map(); // code -> { phaseTimer, botTimers: [] }

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: engine.rooms.size });
});

app.get('/api/meta', (_req, res) => {
  res.json({
    avatars: AVATARS,
    lanAddresses: getLanAddresses(),
    port: PORT,
  });
});

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  return addresses;
}

function clearRoomTimers(code) {
  const entry = roomTimers.get(code);
  if (!entry) return;
  if (entry.phaseTimer) clearTimeout(entry.phaseTimer);
  for (const t of entry.botTimers) clearTimeout(t);
  roomTimers.delete(code);
}

function getOrCreateTimerBucket(code) {
  let entry = roomTimers.get(code);
  if (!entry) {
    entry = { phaseTimer: null, botTimers: [] };
    roomTimers.set(code, entry);
  }
  return entry;
}

function broadcastRoomState(room) {
  if (!room) return;
  for (const player of room.players) {
    if (!player.isBot && player.socketId) {
      const state = engine.getClientState(room, player.id);
      io.to(player.socketId).emit('room:state', state);
    }
  }
}

function emitToastToRoom(room, message, type = 'info') {
  for (const player of room.players) {
    if (!player.isBot && player.socketId) {
      io.to(player.socketId).emit('room:toast', { message, type });
    }
  }
}

function schedulePhaseTimer(room) {
  clearRoomTimers(room.code);
  if (!room.phaseEndsAt) return;

  const delay = Math.max(250, room.phaseEndsAt - Date.now());
  const bucket = getOrCreateTimerBucket(room.code);

  bucket.phaseTimer = setTimeout(() => {
    const currentRoom = engine.getRoom(room.code);
    if (!currentRoom) return;

    if (currentRoom.phase === 'writing') {
      const res = engine.beginVotingPhase(currentRoom.code, { fromTimer: true });
      if (res.needsGrace) {
        emitToastToRoom(
          currentRoom,
          `${currentRoom.round.targetName} için +15 saniye ek süre verildi!`,
          'warn'
        );
        broadcastRoomState(currentRoom);
        schedulePhaseTimer(currentRoom);
        return;
      }
      if (res.skipped) {
        emitToastToRoom(
          currentRoom,
          `${currentRoom.round.targetName} cevap yazamadığı için sonraki soruya geçildi.`,
          'warn'
        );
        const next = engine.startNextRound(currentRoom.code);
        broadcastRoomState(next.room);
        if (!next.finished) {
          schedulePhaseTimer(next.room);
          scheduleBotsForWriting(next.room);
        }
        return;
      }
      broadcastRoomState(currentRoom);
      schedulePhaseTimer(currentRoom);
      scheduleBotsForVoting(currentRoom);
    } else if (currentRoom.phase === 'voting') {
      engine.beginRevealPhase(currentRoom.code);
      clearRoomTimers(currentRoom.code);
      broadcastRoomState(currentRoom);
    }
  }, delay);
}

function scheduleBotsForWriting(room) {
  if (!room || room.phase !== 'writing') return;
  const bucket = getOrCreateTimerBucket(room.code);

  const bots = room.players.filter((p) => p.isBot);
  bots.forEach((bot, idx) => {
    const delay = 1400 + idx * 900 + Math.floor(Math.random() * 1200);
    const t = setTimeout(() => {
      submitBotAnswer(room.code, bot.id);
    }, delay);
    bucket.botTimers.push(t);
  });
}

function submitBotAnswer(code, botId) {
  const room = engine.getRoom(code);
  if (!room || room.phase !== 'writing') return;

  for (let attempt = 0; attempt < 6; attempt++) {
    const answer = engine.pickBotAnswer(room, botId);
    const res = engine.submitAnswer(code, botId, answer);
    if (res.ok) {
      handlePostAnswerSubmission(res);
      return;
    }
    if (res.code === 'ALREADY_SUBMITTED' || res.code === 'WRONG_PHASE') return;
  }
}

function handleAllVoted(room) {
  if (!room || room.phase !== 'voting' || !room.round) return;
  const target = room.players.find((p) => p.id === room.round.targetId);

  if (target && !target.isBot && target.connected) {
    // Let the target player comfortably read all options and open results when ready (15s auto-fallback)
    room.phaseEndsAt = Date.now() + 15000;
    schedulePhaseTimer(room);
    broadcastRoomState(room);
    return;
  }

  // Brief pause so voters see their locked choice before reveal
  clearRoomTimers(room.code);
  broadcastRoomState(room);
  const bucket = getOrCreateTimerBucket(room.code);
  bucket.phaseTimer = setTimeout(() => {
    const currentRoom = engine.getRoom(room.code);
    if (!currentRoom || currentRoom.phase !== 'voting') return;
    engine.beginRevealPhase(currentRoom.code);
    clearRoomTimers(currentRoom.code);
    broadcastRoomState(currentRoom);
  }, 1200);
}

function scheduleBotsForVoting(room) {
  if (!room || room.phase !== 'voting' || !room.round) return;
  const bucket = getOrCreateTimerBucket(room.code);

  const botVoters = room.players.filter((p) => p.isBot && p.id !== room.round.targetId);
  botVoters.forEach((bot, idx) => {
    const delay = 3200 + idx * 1800 + Math.floor(Math.random() * 1200);
    const t = setTimeout(() => {
      const currentRoom = engine.getRoom(room.code);
      if (!currentRoom || currentRoom.phase !== 'voting') return;
      const optionId = engine.pickBotVote(currentRoom, bot.id);
      if (!optionId) return;
      const res = engine.submitVote(currentRoom.code, bot.id, optionId);
      if (res.ok) {
        if (res.allVoted) {
          handleAllVoted(currentRoom);
        } else {
          broadcastRoomState(currentRoom);
        }
      }
    }, delay);
    bucket.botTimers.push(t);
  });
}

function handlePostAnswerSubmission(res) {
  const { room, affectedPlayerIds, timerExtended, allReady } = res;

  if (affectedPlayerIds && affectedPlayerIds.length > 0) {
    for (const pid of affectedPlayerIds) {
      const affected = room.players.find((p) => p.id === pid);
      if (!affected) continue;
      if (affected.isBot) {
        const bucket = getOrCreateTimerBucket(room.code);
        const t = setTimeout(() => submitBotAnswer(room.code, affected.id), 1000);
        bucket.botTimers.push(t);
      } else if (affected.socketId) {
        io.to(affected.socketId).emit('round:answerRejected', {
          code: 'RETRO_MATCHES_REAL',
          message: room.round.collidedPlayers.get(pid),
        });
      }
    }
  }

  if (timerExtended) {
    schedulePhaseTimer(room);
  }

  if (allReady) {
    const voteRes = engine.beginVotingPhase(room.code);
    if (voteRes.ok) {
      broadcastRoomState(room);
      schedulePhaseTimer(room);
      scheduleBotsForVoting(room);
      return;
    }
  }

  broadcastRoomState(room);
}

io.on('connection', (socket) => {
  socket.data.roomCode = null;
  socket.data.playerId = null;

  socket.on('room:create', (payload = {}, cb = () => {}) => {
    const res = engine.createRoom({
      hostName: payload.name,
      hostAvatar: payload.avatar,
      socketId: socket.id,
    });
    if (!res.ok) return cb(res);

    socket.data.roomCode = res.room.code;
    socket.data.playerId = res.player.id;
    socket.join(res.room.code);

    const state = engine.getClientState(res.room, res.player.id);
    cb({ ok: true, code: res.room.code, playerId: res.player.id, state });
    broadcastRoomState(res.room);
  });

  socket.on('room:join', (payload = {}, cb = () => {}) => {
    const res = engine.joinRoom({
      code: payload.code,
      name: payload.name,
      avatar: payload.avatar,
      socketId: socket.id,
      playerId: payload.playerId,
    });
    if (!res.ok) return cb(res);

    socket.data.roomCode = res.room.code;
    socket.data.playerId = res.player.id;
    socket.join(res.room.code);

    const state = engine.getClientState(res.room, res.player.id);
    cb({
      ok: true,
      code: res.room.code,
      playerId: res.player.id,
      reconnected: res.reconnected,
      state,
    });
    broadcastRoomState(res.room);
  });

  socket.on('room:addBot', (_payload, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const res = engine.addBot(roomCode, playerId);
    if (!res.ok) return cb(res);
    cb({ ok: true });
    broadcastRoomState(res.room);
  });

  socket.on('room:kick', (payload = {}, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const targetId = payload.targetPlayerId;
    const roomBefore = engine.getRoom(roomCode);
    const targetBefore = roomBefore?.players.find((p) => p.id === targetId);

    const res = engine.removePlayer(roomCode, playerId, targetId);
    if (!res.ok) return cb(res);

    if (targetBefore && targetBefore.socketId && targetId !== playerId) {
      io.to(targetBefore.socketId).emit('room:kicked', {
        message: 'Oda kurucusu seni odadan çıkardı.',
      });
    }
    if (res.roomDeleted) {
      clearRoomTimers(roomCode);
    } else {
      broadcastRoomState(res.room);
    }
    cb({ ok: true });
  });

  socket.on('room:settings', (payload = {}, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const res = engine.updateSettings(roomCode, playerId, payload);
    if (!res.ok) return cb(res);
    cb({ ok: true });
    broadcastRoomState(res.room);
  });

  socket.on('game:start', (_payload, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const res = engine.startGame(roomCode, playerId);
    if (!res.ok) return cb(res);
    cb({ ok: true });
    broadcastRoomState(res.room);
    schedulePhaseTimer(res.room);
    scheduleBotsForWriting(res.room);
  });

  socket.on('round:submitAnswer', (payload = {}, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const res = engine.submitAnswer(roomCode, playerId, payload.text);
    if (!res.ok) {
      return cb(res);
    }
    cb({ ok: true });
    handlePostAnswerSubmission(res);
  });

  socket.on('round:vote', (payload = {}, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const res = engine.submitVote(roomCode, playerId, payload.optionId);
    if (!res.ok) return cb(res);
    cb({ ok: true });

    if (res.allVoted) {
      handleAllVoted(res.room);
    } else {
      broadcastRoomState(res.room);
    }
  });

  socket.on('round:revealNow', (_payload, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const room = engine.getRoom(roomCode);
    if (!room || room.phase !== 'voting' || !room.round) {
      return cb({ ok: false, message: 'Şu an oylama aşamasında değiliz.' });
    }
    if (!room.round.allVoted) {
      return cb({ ok: false, message: 'Henüz tüm oyuncular oy vermedi.' });
    }
    if (playerId !== room.round.targetId && playerId !== room.hostId) {
      return cb({ ok: false, message: 'Sonuçları sadece hedef oyuncu veya kurucu açabilir.' });
    }
    engine.beginRevealPhase(roomCode);
    clearRoomTimers(roomCode);
    cb({ ok: true });
    broadcastRoomState(room);
  });

  socket.on('round:next', (_payload, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const room = engine.getRoom(roomCode);
    if (!room) return cb({ ok: false, message: 'Oda bulunamadı.' });
    if (room.hostId !== playerId) return cb({ ok: false, message: 'Sadece oda kurucusu ilerletebilir.' });

    if (room.phase === 'reveal') {
      if (room.roundNumber >= room.settings.totalRounds) {
        const fin = engine.startNextRound(roomCode);
        if (!fin.ok) return cb(fin);
        cb({ ok: true });
        broadcastRoomState(fin.room);
        return;
      }
      const sb = engine.beginScoreboardPhase(roomCode);
      if (!sb.ok) return cb(sb);
      cb({ ok: true });
      broadcastRoomState(sb.room);
      return;
    }

    if (room.phase === 'scoreboard') {
      const next = engine.startNextRound(roomCode);
      if (!next.ok) return cb(next);
      cb({ ok: true });
      broadcastRoomState(next.room);
      if (!next.finished) {
        schedulePhaseTimer(next.room);
        scheduleBotsForWriting(next.room);
      }
      return;
    }

    return cb({ ok: false, message: 'Şu an sonraki aşamaya geçilemez.' });
  });

  socket.on('game:playAgain', (_payload, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    const res = engine.returnToLobby(roomCode, playerId);
    if (!res.ok) return cb(res);
    clearRoomTimers(roomCode);
    cb({ ok: true });
    broadcastRoomState(res.room);
  });

  socket.on('room:leave', (_payload, cb = () => {}) => {
    const { roomCode, playerId } = socket.data;
    if (roomCode && playerId) {
      const res = engine.removePlayer(roomCode, playerId, playerId);
      socket.leave(roomCode);
      socket.data.roomCode = null;
      socket.data.playerId = null;
      if (res.roomDeleted) {
        clearRoomTimers(roomCode);
      } else if (res.room) {
        broadcastRoomState(res.room);
      }
    }
    cb({ ok: true });
  });

  socket.on('disconnect', () => {
    const info = engine.markDisconnected(socket.id);
    if (info && info.room) {
      // If everyone disconnected and no bots left, clean up after 5 min (or leave room open for reconnect)
      broadcastRoomState(info.room);
    }
  });
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    const lans = getLanAddresses();
    console.log(`\n🎭 TUFA sunucusu hazır!`);
    console.log(`   Yerel:  http://localhost:${PORT}`);
    if (lans.length > 0) {
      console.log(`   Ağ/Tel: http://${lans[0]}:${PORT}`);
    }
    console.log('');
  });
}

module.exports = { app, server, io, engine };
