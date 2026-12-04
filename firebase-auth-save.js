// ==================== Firebase Authentication & Cloud Save System ====================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBI2xrFbPXJxYOjL-f7Usz7FQaN2PecVyg",
    authDomain: "poke-rng.firebaseapp.com",
    projectId: "poke-rng",
    storageBucket: "poke-rng.firebasestorage.app",
    messagingSenderId: "426521792365",
    appId: "1:426521792365:web:8bf5b2ecf5ccbe76bb1464",
    measurementId: "G-CH5BD50L8W"
};

const app = initializeApp(firebaseConfig);
try {
    getAnalytics(app);
} catch (_) {
    // Analytics may be blocked by browser privacy extensions or local settings
}

const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// --- DOM References ---
const authGuestControls = document.getElementById("auth-guest-controls");
const authUserControls = document.getElementById("auth-user-controls");
const topLoginBtn = document.getElementById("top-login-btn");
const topSignupBtn = document.getElementById("top-signup-btn");
const authUserNameEl = document.getElementById("auth-user-name");
const authUserChipEl = document.getElementById("auth-user-chip");
const cloudSyncDot = document.getElementById("cloud-sync-dot");
const cloudSaveStatusEl = document.getElementById("cloud-save-status");
const topCloudSaveBtn = document.getElementById("top-cloud-save-btn");
const topCloudSaveBtnText = document.getElementById("top-cloud-save-btn-text");
const topCloudLoadBtn = document.getElementById("top-cloud-load-btn");
const topLogoutBtn = document.getElementById("top-logout-btn");

const settingsCloudSubtitle = document.getElementById("settings-cloud-subtitle");
const settingsCloudMeta = document.getElementById("settings-cloud-meta");
const settingsCloudAccount = document.getElementById("settings-cloud-account");
const settingsCloudTime = document.getElementById("settings-cloud-time");
const settingsCloudGuestActions = document.getElementById("settings-cloud-guest-actions");
const settingsCloudUserActions = document.getElementById("settings-cloud-user-actions");
const settingsLoginBtn = document.getElementById("settings-login-btn");
const settingsSignupBtn = document.getElementById("settings-signup-btn");
const settingsCloudSaveBtn = document.getElementById("settings-cloud-save-btn");
const settingsCloudLoadBtn = document.getElementById("settings-cloud-load-btn");
const settingsLogoutBtn = document.getElementById("settings-logout-btn");

const authModal = document.getElementById("auth-modal");
const closeAuthModalBtn = document.getElementById("close-auth-modal");
const authModalTitle = document.getElementById("auth-modal-title");
const authModalSubtitle = document.getElementById("auth-modal-subtitle");
const authTabLogin = document.getElementById("auth-tab-login");
const authTabSignup = document.getElementById("auth-tab-signup");
const authGoogleBtn = document.getElementById("auth-google-btn");
const authGoogleBtnText = document.getElementById("auth-google-btn-text");
const authForm = document.getElementById("auth-form");
const authNicknameField = document.getElementById("auth-nickname-field");
const authNicknameInput = document.getElementById("auth-nickname-input");
const authEmailInput = document.getElementById("auth-email-input");
const authPasswordInput = document.getElementById("auth-password-input");
const authPasswordConfirmField = document.getElementById("auth-password-confirm-field");
const authPasswordConfirmInput = document.getElementById("auth-password-confirm-input");
const authStatusMsg = document.getElementById("auth-status-msg");
const authSubmitBtn = document.getElementById("auth-submit-btn");

const conflictModal = document.getElementById("cloud-conflict-modal");
const closeConflictModalBtn = document.getElementById("close-conflict-modal");
const conflictCloudStats = document.getElementById("conflict-cloud-stats");
const conflictLocalStats = document.getElementById("conflict-local-stats");
const conflictUseCloudBtn = document.getElementById("conflict-use-cloud-btn");
const conflictUseLocalBtn = document.getElementById("conflict-use-local-btn");

const cloudToast = document.getElementById("cloud-toast");

// --- State ---
let authMode = "login";
let currentUser = null;
let cloudSyncReady = false;
let hasUnsavedChanges = false;
let autoSaveTimer = null;
let lastSavedTimestamp = 0;
let lastSuccessfulSaveAt = 0;
let lastSavedStateFingerprint = null;
let isSyncBusy = false;
let isAuthBusy = false;
let pendingExplicitLoginAction = false;
let pendingCloudData = null;
let toastTimer = null;

// --- Helpers ---
function playActionSfx(name) {
    if (typeof window.playSfx === "function") {
        window.playSfx(name);
    }
}

function showToast(message, isError = false) {
    if (!cloudToast) return;
    cloudToast.textContent = message;
    cloudToast.classList.toggle("error", isError);
    cloudToast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        cloudToast.classList.remove("show");
    }, 3200);
}

function formatSavedTime(tsMs) {
    if (!tsMs) return "기록 없음";
    try {
        return new Date(tsMs).toLocaleString("ko-KR", {
            month: "numeric",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
    } catch (_) {
        return new Date(tsMs).toLocaleTimeString();
    }
}

function getUserDisplayLabel(user) {
    if (!user) return "트레이너";
    if (user.displayName && user.displayName.trim()) return user.displayName.trim();
    if (user.email) return user.email.split("@")[0];
    return "트레이너";
}

function setSyncIndicator(state, tooltip) {
    if (cloudSyncDot) {
        cloudSyncDot.classList.remove("syncing", "error");
        if (state === "syncing") cloudSyncDot.classList.add("syncing");
        else if (state === "error") cloudSyncDot.classList.add("error");
    }
    if (authUserChipEl && tooltip) {
        authUserChipEl.title = tooltip;
    }
    if (cloudSaveStatusEl) {
        const statusText = state === "syncing"
            ? (tooltip?.includes("불러오기") || tooltip?.includes("확인 중") ? "불러오는 중…" : "저장 중…")
            : state === "error"
                ? tooltip?.includes("선택 대기")
                    ? "데이터 선택 필요"
                    : tooltip?.includes("불러오기")
                        ? "불러오기 실패"
                        : "저장 오류"
                : tooltip?.startsWith("저장 완료") || tooltip?.startsWith("동기화 완료")
                    ? "저장 완료"
                    : tooltip?.startsWith("불러오기 완료")
                        ? "불러오기 완료"
                        : tooltip?.includes("데이터 없음")
                            ? "저장 데이터 없음"
                            : tooltip?.includes("선택 대기")
                                ? "데이터 선택 필요"
                                : "저장 대기";
        cloudSaveStatusEl.textContent = statusText;
        cloudSaveStatusEl.classList.toggle("error", state === "error");
        cloudSaveStatusEl.classList.toggle("syncing", state === "syncing");
        if (topCloudSaveBtnText) {
            topCloudSaveBtnText.textContent = state === "syncing"
                ? (statusText.startsWith("불러오기") ? "📥 불러오는 중" : "💾 저장 중")
                : state === "error"
                    ? "⚠ 저장 실패"
                    : statusText === "저장 완료"
                        ? "✅ 저장 완료"
                        : statusText === "불러오기 완료"
                            ? "✅ 저장 완료"
                            : "💾 지금 저장";
        }
    }
}

const AUTO_SAVE_INTERVAL_MS = 90 * 1000;
const AUTO_SAVE_DEBOUNCE_MS = 5000;

function getSaveFingerprint(payload = null) {
    if (typeof window.exportGameSaveData !== "function") return null;
    const data = payload || window.exportGameSaveData();
    const { clientSavedAt, ...gameState } = data;
    return JSON.stringify(gameState);
}

function setSyncButtonsDisabled(disabled) {
    [topCloudSaveBtn, topCloudLoadBtn, topLogoutBtn, settingsCloudSaveBtn, settingsCloudLoadBtn, settingsLogoutBtn]
        .forEach(btn => {
            if (btn) btn.disabled = disabled;
        });
}

function updateAuthUI() {
    const loggedIn = !!currentUser;

    if (authGuestControls) authGuestControls.hidden = loggedIn;
    if (authUserControls) authUserControls.hidden = !loggedIn;
    if (settingsCloudGuestActions) settingsCloudGuestActions.hidden = loggedIn;
    if (settingsCloudUserActions) settingsCloudUserActions.hidden = !loggedIn;
    if (settingsCloudMeta) settingsCloudMeta.hidden = !loggedIn;

    if (loggedIn) {
        const label = getUserDisplayLabel(currentUser);
        if (authUserNameEl) authUserNameEl.textContent = label;
        if (settingsCloudAccount) {
            settingsCloudAccount.textContent = currentUser.email ? `${label} (${currentUser.email})` : label;
        }
        if (settingsCloudSubtitle) {
            settingsCloudSubtitle.textContent = "클라우드 자동 저장이 활성화되어 있습니다.";
        }
        if (settingsCloudTime) {
            settingsCloudTime.textContent = `마지막 저장: ${formatSavedTime(lastSavedTimestamp)}`;
        }
    } else {
        if (settingsCloudSubtitle) {
            settingsCloudSubtitle.textContent = "로그인하면 진행 데이터가 클라우드에 안전하게 저장됩니다.";
        }
    }
}

function setAuthStatus(message, isError = false) {
    if (!authStatusMsg) return;
    authStatusMsg.textContent = message;
    authStatusMsg.classList.toggle("error", isError);
}

function setAuthFormBusy(busy) {
    isAuthBusy = busy;
    [authGoogleBtn, authSubmitBtn, authTabLogin, authTabSignup].forEach(el => {
        if (el) el.disabled = busy;
    });
}

function setAuthMode(mode) {
    authMode = mode === "signup" ? "signup" : "login";
    const isSignup = authMode === "signup";

    if (authTabLogin) {
        authTabLogin.classList.toggle("active", !isSignup);
        authTabLogin.setAttribute("aria-selected", String(!isSignup));
    }
    if (authTabSignup) {
        authTabSignup.classList.toggle("active", isSignup);
        authTabSignup.setAttribute("aria-selected", String(isSignup));
    }
    if (authModalTitle) authModalTitle.textContent = isSignup ? "트레이너 회원가입" : "트레이너 로그인";
    if (authModalSubtitle) {
        authModalSubtitle.textContent = isSignup
            ? "새 계정을 만들고 데이터를 클라우드에 보관하세요"
            : "Pokémon RNG 클라우드 저장소에 접속합니다";
    }
    if (authGoogleBtnText) {
        authGoogleBtnText.textContent = isSignup ? "Google 계정으로 회원가입" : "Google 계정으로 로그인";
    }
    if (authSubmitBtn) {
        authSubmitBtn.textContent = isSignup ? "회원가입 완료" : "로그인";
    }
    if (authNicknameField) authNicknameField.hidden = !isSignup;
    if (authPasswordConfirmField) authPasswordConfirmField.hidden = !isSignup;
    if (authPasswordConfirmInput) authPasswordConfirmInput.required = isSignup;
    if (authPasswordInput) authPasswordInput.autocomplete = isSignup ? "new-password" : "current-password";
    setAuthStatus("");
}

function openAuthModal(mode = "login") {
    setAuthMode(mode);
    if (authForm) authForm.reset();
    setAuthMode(mode);
    if (authModal) authModal.classList.add("active");
    if (authEmailInput) {
        setTimeout(() => authEmailInput.focus(), 40);
    }
}

function closeAuthModal() {
    if (authModal) authModal.classList.remove("active");
    setAuthStatus("");
}

function translateAuthError(error) {
    const code = error?.code || "";
    switch (code) {
        case "auth/invalid-email":
            return "이메일 형식이 올바르지 않습니다.";
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "이메일 또는 비밀번호가 일치하지 않습니다.";
        case "auth/email-already-in-use":
            return "이미 가입된 이메일입니다. 로그인 탭을 이용해 주세요.";
        case "auth/weak-password":
            return "비밀번호는 최소 6자 이상이어야 합니다.";
        case "auth/operation-not-allowed":
            return "Firebase 콘솔 > Authentication > 로그인 방법에서 이메일/비밀번호 인증을 활성화하거나 Google 로그인을 이용해 주세요.";
        case "auth/unauthorized-domain":
            return "현재 도메인이 Firebase 승인된 도메인에 등록되어 있지 않습니다.";
        case "auth/popup-closed-by-user":
            return "로그인 팝업이 닫혔습니다. 다시 시도해 주세요.";
        case "auth/popup-blocked":
            return "브라우저에서 팝업이 차단되었습니다. 팝업 차단을 해제해 주세요.";
        case "auth/network-request-failed":
            return "네트워크 연결에 실패했습니다. 인터넷 상태를 확인해 주세요.";
        case "auth/too-many-requests":
            return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
        default:
            return error?.message ? `인증 오류: ${error.message}` : "인증 처리 중 오류가 발생했습니다.";
    }
}

function translateFirestoreError(error) {
    const code = error?.code || "";
    switch (code) {
        case "permission-denied":
            return "Firestore 보안 규칙 권한이 없습니다. 본인 UID 읽기/쓰기 규칙을 확인해 주세요.";
        case "unavailable":
            return "네트워크 오프라인 상태이거나 서버에 연결할 수 없습니다.";
        case "resource-exhausted":
            return "저장 할당량 또는 문서 크기 제한을 초과했습니다.";
        default:
            return error?.message ? `저장소 오류: ${error.message}` : "클라우드 통신 중 오류가 발생했습니다.";
    }
}

function formatSummaryHtml(data) {
    if (!data) return "데이터 없음";
    const rolls = Number(data.totalRolls || 0).toLocaleString();
    const coins = Math.floor(Number(data.pokeCoins || 0)).toLocaleString();
    const invCount = Array.isArray(data.inventory) ? data.inventory.length.toLocaleString() : "0";
    const dexCount = Array.isArray(data.pokedexDiscovered) ? data.pokedexDiscovered.length.toLocaleString() : "0";
    const savedAt = data.clientSavedAt ? formatSavedTime(data.clientSavedAt) : "확인 불가";
    return `
        <div>총 뽑기: <strong>${rolls}회</strong></div>
        <div>보유 코인: <strong>${coins}</strong></div>
        <div>보관 포켓몬: <strong>${invCount}마리</strong></div>
        <div>도감 발견: <strong>${dexCount}종</strong></div>
        <div>기록 시각: <strong>${savedAt}</strong></div>
    `;
}

function openConflictModal(cloudData) {
    pendingCloudData = cloudData;
    const localData = typeof window.exportGameSaveData === "function" ? window.exportGameSaveData() : null;
    if (conflictCloudStats) conflictCloudStats.innerHTML = formatSummaryHtml(cloudData);
    if (conflictLocalStats) conflictLocalStats.innerHTML = formatSummaryHtml(localData);
    if (conflictModal) conflictModal.classList.add("active");
}

function closeConflictModal() {
    if (conflictModal) conflictModal.classList.remove("active");
}

// --- Firestore Save & Load ---
async function saveToCloud(showSuccessToast = true, customMessage = null) {
    if (!currentUser || !cloudSyncReady) return false;
    if (typeof window.exportGameSaveData !== "function") return false;
    if (isSyncBusy) return false;

    const payload = window.exportGameSaveData();
    const savedFingerprint = getSaveFingerprint(payload);
    const estimatedBytes = new Blob([JSON.stringify(payload)]).size;
    if (estimatedBytes > 1000000) {
        setSyncIndicator("error", "저장 크기 초과");
        showToast("저장 데이터 크기가 Firestore 1MB 제한에 도달했습니다. 일부 포켓몬을 정리해 주세요.", true);
        return false;
    }

    isSyncBusy = true;
    if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
    }
    setSyncButtonsDisabled(true);
    setSyncIndicator("syncing", "클라우드에 저장 중...");

    try {
        const userDocRef = doc(db, "users", currentUser.uid);
        await setDoc(userDocRef, {
            ...payload,
            email: currentUser.email || null,
            displayName: getUserDisplayLabel(currentUser),
            updatedAt: serverTimestamp()
        });

        lastSavedTimestamp = payload.clientSavedAt || Date.now();
        lastSuccessfulSaveAt = Date.now();
        lastSavedStateFingerprint = savedFingerprint;
        hasUnsavedChanges = getSaveFingerprint() !== savedFingerprint;
        setSyncIndicator("ok", `저장 완료 (${formatSavedTime(lastSavedTimestamp)})`);
        updateAuthUI();

        if (showSuccessToast) {
            playActionSfx("buy");
            showToast(customMessage || "💾 클라우드에 저장되었습니다!");
        }
        if (hasUnsavedChanges) scheduleAutoSave(false);
        return true;
    } catch (error) {
        console.error("Cloud save failed:", error);
        setSyncIndicator("error", "저장 실패");
        showToast(translateFirestoreError(error), true);
        return false;
    } finally {
        isSyncBusy = false;
        setSyncButtonsDisabled(false);
        if (hasUnsavedChanges && currentUser && cloudSyncReady && !autoSaveTimer) {
            scheduleAutoSave(false);
        }
    }
}

async function loadFromCloud(showSuccessToast = true) {
    if (!currentUser) return false;
    if (typeof window.importGameSaveData !== "function") return false;
    if (isSyncBusy) return false;

    isSyncBusy = true;
    setSyncButtonsDisabled(true);
    setSyncIndicator("syncing", "클라우드에서 불러오는 중...");

    try {
        const userDocRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
            showToast("클라우드에 저장된 데이터가 아직 없습니다.", true);
            setSyncIndicator("ok", "클라우드 데이터 없음");
            return false;
        }

        const cloudData = snap.data();
        window.importGameSaveData(cloudData);
        cloudSyncReady = true;
        hasUnsavedChanges = false;
        lastSavedTimestamp = cloudData.clientSavedAt || Date.now();
        lastSuccessfulSaveAt = Date.now();
        lastSavedStateFingerprint = getSaveFingerprint();
        setSyncIndicator("ok", `불러오기 완료 (${formatSavedTime(lastSavedTimestamp)})`);
        updateAuthUI();

        if (showSuccessToast) {
            playActionSfx("menu_open");
            showToast("📥 클라우드 저장 데이터를 불러왔습니다!");
        }
        return true;
    } catch (error) {
        console.error("Cloud load failed:", error);
        setSyncIndicator("error", "불러오기 실패");
        showToast(translateFirestoreError(error), true);
        return false;
    } finally {
        isSyncBusy = false;
        setSyncButtonsDisabled(false);
    }
}

function scheduleAutoSave(immediate = false) {
    if (!currentUser || !cloudSyncReady) return;
    hasUnsavedChanges = true;
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    const debounceDelay = immediate ? 1000 : AUTO_SAVE_DEBOUNCE_MS;
    const nextAllowedSaveAt = lastSuccessfulSaveAt
        ? lastSuccessfulSaveAt + AUTO_SAVE_INTERVAL_MS
        : Date.now() + debounceDelay;
    const delay = Math.max(debounceDelay, nextAllowedSaveAt - Date.now());
    autoSaveTimer = setTimeout(() => {
        autoSaveTimer = null;
        if (currentUser && cloudSyncReady && hasUnsavedChanges) {
            saveToCloud(false);
        }
    }, delay);
}

window.onGameStateChanged = scheduleAutoSave;

// Periodically compare the complete save payload, including passive income and timers.
setInterval(() => {
    if (!currentUser || !cloudSyncReady || isSyncBusy) return;
    if (typeof window.exportGameSaveData !== "function") return;
    if (getSaveFingerprint() !== lastSavedStateFingerprint) {
        hasUnsavedChanges = true;
        scheduleAutoSave(false);
    }
}, AUTO_SAVE_INTERVAL_MS);

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && currentUser && cloudSyncReady && !isSyncBusy) {
        if (getSaveFingerprint() !== lastSavedStateFingerprint) {
            hasUnsavedChanges = true;
            saveToCloud(false);
        }
    }
});

// --- Auth Actions ---
async function handleGoogleAuth() {
    if (window.location.protocol === "file:") {
        setAuthStatus("file:// 로 직접 연 경우 Google 로그인이 차단됩니다. 로컬 서버(http://localhost)에서 실행해 주세요.", true);
        return;
    }
    setAuthFormBusy(true);
    setAuthStatus("Google 계정 인증 창을 여는 중...");
    pendingExplicitLoginAction = true;

    try {
        await signInWithPopup(auth, googleProvider);
        closeAuthModal();
    } catch (error) {
        pendingExplicitLoginAction = false;
        setAuthStatus(translateAuthError(error), true);
    } finally {
        setAuthFormBusy(false);
    }
}

async function handleEmailAuthSubmit(e) {
    e.preventDefault();
    if (window.location.protocol === "file:") {
        setAuthStatus("file:// 로 직접 연 경우 Firebase 인증이 차단됩니다. 로컬 서버(http://localhost)에서 실행해 주세요.", true);
        return;
    }

    const email = authEmailInput ? authEmailInput.value.trim() : "";
    const password = authPasswordInput ? authPasswordInput.value : "";
    const confirmPassword = authPasswordConfirmInput ? authPasswordConfirmInput.value : "";
    const nickname = authNicknameInput ? authNicknameInput.value.trim() : "";

    if (!email || !password) {
        setAuthStatus("이메일과 비밀번호를 입력해 주세요.", true);
        return;
    }

    if (authMode === "signup") {
        if (password.length < 6) {
            setAuthStatus("비밀번호는 6자 이상이어야 합니다.", true);
            return;
        }
        if (password !== confirmPassword) {
            setAuthStatus("비밀번호 확인이 일치하지 않습니다.", true);
            return;
        }
    }

    setAuthFormBusy(true);
    setAuthStatus(authMode === "signup" ? "회원가입 진행 중..." : "로그인 진행 중...");
    pendingExplicitLoginAction = true;

    try {
        if (authMode === "signup") {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            if (nickname) {
                await updateProfile(cred.user, { displayName: nickname });
                updateAuthUI();
            }
        } else {
            await signInWithEmailAndPassword(auth, email, password);
        }
        closeAuthModal();
    } catch (error) {
        pendingExplicitLoginAction = false;
        setAuthStatus(translateAuthError(error), true);
    } finally {
        setAuthFormBusy(false);
    }
}

async function handleLogout() {
    if (!currentUser || isSyncBusy) return;
    if (pendingCloudData) {
        showToast("현재 진행과 클라우드 데이터 중 하나를 먼저 선택해 주세요.", true);
        return;
    }
    setSyncButtonsDisabled(true);
    try {
        if (cloudSyncReady) {
            const saved = await saveToCloud(false);
            if (!saved) {
                showToast("저장에 실패해 로그아웃을 취소했습니다. 연결을 확인한 뒤 다시 시도해 주세요.", true);
                return;
            }
        }
        if (autoSaveTimer) {
            clearTimeout(autoSaveTimer);
            autoSaveTimer = null;
        }
        cloudSyncReady = false;
        hasUnsavedChanges = false;
        lastSavedTimestamp = 0;
        lastSuccessfulSaveAt = 0;
        lastSavedStateFingerprint = null;
        pendingCloudData = null;
        await signOut(auth);
        if (typeof window.resetGameStateToDefault === "function") {
            window.resetGameStateToDefault();
        }
        playActionSfx("menu_open");
        showToast("로그아웃되었습니다. 데이터는 클라우드에 안전하게 보관됩니다.");
    } catch (error) {
        showToast(translateAuthError(error), true);
    } finally {
        setSyncButtonsDisabled(false);
    }
}

// --- Auth State Observer ---
onAuthStateChanged(auth, async (user) => {
    currentUser = user;

    if (!user) {
        cloudSyncReady = false;
        hasUnsavedChanges = false;
        pendingExplicitLoginAction = false;
        pendingCloudData = null;
        updateAuthUI();
        return;
    }

    updateAuthUI();
    setSyncIndicator("syncing", "클라우드 데이터 확인 중...");
    setSyncButtonsDisabled(true);

    try {
        const userDocRef = doc(db, "users", user.uid);
        const snap = await getDoc(userDocRef);

        if (snap.exists()) {
            const cloudData = snap.data();
            const hasLocalProgress = typeof window.hasLocalGameProgress === "function" && window.hasLocalGameProgress();

            if (pendingExplicitLoginAction && hasLocalProgress) {
                // Local session has progress AND cloud save exists -> ask user before overwriting either
                cloudSyncReady = false;
                pendingExplicitLoginAction = false;
                setSyncIndicator("error", "저장 데이터 선택 대기 중");
                setSyncButtonsDisabled(false);
                openConflictModal(cloudData);
                return;
            }

            if (typeof window.importGameSaveData === "function") {
                window.importGameSaveData(cloudData);
            }
            cloudSyncReady = true;
            hasUnsavedChanges = false;
            lastSavedTimestamp = cloudData.clientSavedAt || Date.now();
            lastSuccessfulSaveAt = Date.now();
            lastSavedStateFingerprint = getSaveFingerprint();
            setSyncIndicator("ok", `동기화 완료 (${formatSavedTime(lastSavedTimestamp)})`);
            updateAuthUI();
            showToast(`☁️ ${getUserDisplayLabel(user)}님의 저장 데이터를 불러왔습니다!`);
        } else {
            // First-time user -> initialize cloud save with current state
            cloudSyncReady = true;
            pendingExplicitLoginAction = false;
            setSyncButtonsDisabled(false);
            await saveToCloud(true, `🎉 환영합니다, ${getUserDisplayLabel(user)}님! 클라우드 저장소가 생성되었습니다.`);
        }
    } catch (error) {
        console.error("Initial cloud sync error:", error);
        pendingExplicitLoginAction = false;
        cloudSyncReady = false;
        setSyncIndicator("error", "클라우드 연결 오류");
        showToast(translateFirestoreError(error), true);
    } finally {
        pendingExplicitLoginAction = false;
        setSyncButtonsDisabled(false);
    }
});

// --- Event Listeners ---
if (topLoginBtn) {
    topLoginBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        playActionSfx("menu_open");
        openAuthModal("login");
    });
}
if (topSignupBtn) {
    topSignupBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        playActionSfx("menu_open");
        openAuthModal("signup");
    });
}
if (settingsLoginBtn) {
    settingsLoginBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        playActionSfx("menu_open");
        openAuthModal("login");
    });
}
if (settingsSignupBtn) {
    settingsSignupBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        playActionSfx("menu_open");
        openAuthModal("signup");
    });
}

if (closeAuthModalBtn) closeAuthModalBtn.addEventListener("click", closeAuthModal);
if (authTabLogin) authTabLogin.addEventListener("click", () => setAuthMode("login"));
if (authTabSignup) authTabSignup.addEventListener("click", () => setAuthMode("signup"));
if (authGoogleBtn) {
    authGoogleBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        handleGoogleAuth();
    });
}
if (authForm) authForm.addEventListener("submit", handleEmailAuthSubmit);

if (topCloudSaveBtn) {
    topCloudSaveBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        if (!cloudSyncReady && pendingCloudData) {
            openConflictModal(pendingCloudData);
            return;
        }
        saveToCloud(true);
    });
}
if (settingsCloudSaveBtn) {
    settingsCloudSaveBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        if (!cloudSyncReady && pendingCloudData) {
            openConflictModal(pendingCloudData);
            return;
        }
        saveToCloud(true);
    });
}
if (topCloudLoadBtn) {
    topCloudLoadBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        loadFromCloud(true);
    });
}
if (settingsCloudLoadBtn) {
    settingsCloudLoadBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        loadFromCloud(true);
    });
}

if (topLogoutBtn) {
    topLogoutBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        handleLogout();
    });
}
if (settingsLogoutBtn) {
    settingsLogoutBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        handleLogout();
    });
}

if (closeConflictModalBtn) closeConflictModalBtn.addEventListener("click", closeConflictModal);
if (conflictUseCloudBtn) {
    conflictUseCloudBtn.addEventListener("click", (e) => {
        e._sfxPlayed = true;
        if (pendingCloudData && typeof window.importGameSaveData === "function") {
            window.importGameSaveData(pendingCloudData);
            cloudSyncReady = true;
            hasUnsavedChanges = false;
            lastSavedTimestamp = pendingCloudData.clientSavedAt || Date.now();
            lastSuccessfulSaveAt = Date.now();
            lastSavedStateFingerprint = getSaveFingerprint();
            pendingCloudData = null;
            setSyncIndicator("ok", `불러오기 완료 (${formatSavedTime(lastSavedTimestamp)})`);
            updateAuthUI();
            closeConflictModal();
            playActionSfx("menu_open");
            showToast("☁️ 클라우드 저장 데이터를 불러왔습니다!");
        }
    });
}
if (conflictUseLocalBtn) {
    conflictUseLocalBtn.addEventListener("click", async (e) => {
        e._sfxPlayed = true;
        cloudSyncReady = true;
        pendingCloudData = null;
        closeConflictModal();
        await saveToCloud(true, "⬆️ 현재 진행 데이터를 클라우드에 저장했습니다!");
    });
}

updateAuthUI();
