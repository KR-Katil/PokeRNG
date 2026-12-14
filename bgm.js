// ==================== BGM System ====================
// Manages background music: loading, looping, fading, and volume control.

let bgmAudio = null;           // Current HTMLAudioElement
let bgmCurrentId = null;       // Currently playing arena id
let bgmVolume = 0.5;           // 0.0 ~ 1.0
let sfxVolume = 0.8;           // 0.0 ~ 1.0  (reserved for future SFX)
let bgmFadeTimer = null;
let dynamaxAudio = null;
let dynamaxSegmentStart = 0;
let dynamaxSegmentEnd = null;
let dynamaxLoopSegment = false;
let dynamaxHoldAtEnd = false;
let dynamaxPlayToTrackEnd = false;
let pendingArenaBgm = null;

const BGM_FADE_DURATION = 800; // ms
const BGM_FADE_STEPS = 20;

function setBgmVolume(vol) {
    bgmVolume = Math.max(0, Math.min(1, vol));
    if (bgmAudio) bgmAudio.volume = bgmVolume;
    if (dynamaxAudio) dynamaxAudio.volume = bgmVolume;
    localStorage.setItem('bgmVolume', bgmVolume);
    // Sync slider if visible
    const slider = document.getElementById('bgm-volume-slider');
    if (slider) slider.value = Math.round(bgmVolume * 100);
    const valEl = document.getElementById('bgm-volume-value');
    if (valEl) valEl.textContent = Math.round(bgmVolume * 100) + '%';
}

function setSfxVolume(vol) {
    sfxVolume = Math.max(0, Math.min(1, vol));
    localStorage.setItem('sfxVolume', sfxVolume);
    const slider = document.getElementById('sfx-volume-slider');
    if (slider) slider.value = Math.round(sfxVolume * 100);
    const valEl = document.getElementById('sfx-volume-value');
    if (valEl) valEl.textContent = Math.round(sfxVolume * 100) + '%';
}

function _fadeBgm(audio, fromVol, toVol, duration, onComplete) {
    if (bgmFadeTimer) clearInterval(bgmFadeTimer);
    const steps = BGM_FADE_STEPS;
    const stepMs = duration / steps;
    const delta = (toVol - fromVol) / steps;
    let step = 0;
    bgmFadeTimer = setInterval(() => {
        step++;
        const newVol = Math.max(0, Math.min(1, fromVol + delta * step));
        audio.volume = newVol;
        if (step >= steps) {
            clearInterval(bgmFadeTimer);
            bgmFadeTimer = null;
            audio.volume = toVol;
            if (onComplete) onComplete();
        }
    }, stepMs);
}

function playBgm(arenaId, bgmFile) {
    if (dynamaxAudio && !dynamaxAudio.paused) {
        bgmCurrentId = arenaId;
        pendingArenaBgm = { arenaId, bgmFile };
        return;
    }
    // Don't restart the same track
    if (bgmCurrentId === arenaId && bgmAudio && !bgmAudio.paused) return;

    const src = `asset/bgm/${bgmFile}.mp3`;

    if (bgmAudio && !bgmAudio.paused) {
        // Fade out the current track, then switch
        const oldAudio = bgmAudio;
        bgmCurrentId = arenaId;
        _fadeBgm(oldAudio, oldAudio.volume, 0, BGM_FADE_DURATION, () => {
            oldAudio.pause();
            oldAudio.src = '';
            _startNewBgm(src);
        });
    } else {
        bgmCurrentId = arenaId;
        _startNewBgm(src);
    }
}

function playDynamaxBgmFrom(startSeconds, loopSegment = false, segmentLength = 16, holdAtEnd = false, playToTrackEnd = false) {
    if (bgmFadeTimer) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
    }
    if (bgmAudio && !bgmAudio.paused) {
        bgmAudio.pause();
        bgmAudio.volume = bgmVolume;
    }
    if (!dynamaxAudio) {
        dynamaxAudio = new Audio('asset/bgm/battle_galar_gym.mp3');
        dynamaxAudio.volume = bgmVolume;
        dynamaxAudio.addEventListener('loadedmetadata', () => {
            dynamaxAudio.currentTime = dynamaxSegmentStart;
            dynamaxAudio.play().catch(() => {});
        });
        dynamaxAudio.addEventListener('timeupdate', () => {
            if (dynamaxSegmentEnd == null || dynamaxAudio.currentTime < dynamaxSegmentEnd) return;
            if (dynamaxLoopSegment && dynamaxAudio.duration > dynamaxSegmentStart) {
                dynamaxAudio.currentTime = dynamaxSegmentStart;
            } else if (dynamaxHoldAtEnd) {
                dynamaxAudio.pause();
                dynamaxSegmentEnd = null;
            } else {
                stopDynamaxBgm();
            }
        });
        dynamaxAudio.addEventListener('ended', () => {
            if (dynamaxLoopSegment && dynamaxAudio.duration > dynamaxSegmentStart) {
                dynamaxAudio.currentTime = dynamaxSegmentStart;
                dynamaxAudio.play().catch(() => {});
            } else if (dynamaxHoldAtEnd) {
                dynamaxAudio.pause();
                dynamaxSegmentEnd = null;
            } else {
                stopDynamaxBgm();
            }
        });
    }
    dynamaxSegmentStart = Math.max(0, Number(startSeconds) || 0);
    dynamaxLoopSegment = !!loopSegment;
    dynamaxHoldAtEnd = !!holdAtEnd;
    dynamaxPlayToTrackEnd = !!playToTrackEnd;
    dynamaxSegmentEnd = (loopSegment || playToTrackEnd) ? dynamaxAudio.duration : dynamaxSegmentStart + (Number(segmentLength) || 16);
    dynamaxAudio.currentTime = dynamaxSegmentStart;
    dynamaxAudio.volume = bgmVolume;
    dynamaxAudio.play().catch(() => {
        document.addEventListener('click', () => dynamaxAudio && dynamaxAudio.play().catch(() => {}), { once: true });
    });
}

function stopDynamaxBgm() {
    if (dynamaxAudio) {
        dynamaxAudio.pause();
        dynamaxAudio.currentTime = 0;
    }
    dynamaxSegmentEnd = null;
    dynamaxLoopSegment = false;
    dynamaxHoldAtEnd = false;
    dynamaxPlayToTrackEnd = false;
    if (pendingArenaBgm) {
        const next = pendingArenaBgm;
        pendingArenaBgm = null;
        bgmCurrentId = null;
        playBgm(next.arenaId, next.bgmFile);
    } else if (bgmAudio) {
        bgmAudio.play().catch(() => {});
    }
}

function _startNewBgm(src) {
    bgmAudio = new Audio(src);
    bgmAudio.loop = true;
    bgmAudio.volume = 0;
    bgmAudio.play().catch(() => {
        // Autoplay may be blocked; will retry on user interaction
        document.addEventListener('click', _retryBgm, { once: true });
        document.addEventListener('keydown', _retryBgm, { once: true });
    });
    _fadeBgm(bgmAudio, 0, bgmVolume, BGM_FADE_DURATION, null);
}

function _retryBgm() {
    if (bgmAudio && bgmAudio.paused) {
        bgmAudio.play().catch(() => {});
        _fadeBgm(bgmAudio, 0, bgmVolume, BGM_FADE_DURATION, null);
    }
}

// Called from arena update
function updateBgmForArena(arena) {
    if (!arena.bgm) return;
    playBgm(arena.id, arena.bgm);
}

// Load saved volumes from localStorage
(function initVolumes() {
    const savedBgm = parseFloat(localStorage.getItem('bgmVolume'));
    const savedSfx = parseFloat(localStorage.getItem('sfxVolume'));
    if (!isNaN(savedBgm)) bgmVolume = savedBgm;
    if (!isNaN(savedSfx)) sfxVolume = savedSfx;
})();

// ==================== SFX System ====================
const SFX_FILES = {
    buy: 'asset/sound/buy.wav',
    menu_open: 'asset/sound/menu_open.wav',
    select: 'asset/sound/select.wav',
    pb_move: 'asset/sound/pb_move.wav',
    pb_rel: 'asset/sound/pb_rel.wav'
};

const _sfxCache = {};

function playSfx(name) {
    if (typeof sfxVolume === 'undefined' || sfxVolume <= 0) return;
    const path = SFX_FILES[name];
    if (!path) return;
    try {
        if (!_sfxCache[name]) {
            _sfxCache[name] = new Audio(path);
        }
        const audio = _sfxCache[name].cloneNode();
        audio.volume = sfxVolume;
        audio.play().catch(() => {});
    } catch (e) {
        // Audio playback fallback
    }
}
